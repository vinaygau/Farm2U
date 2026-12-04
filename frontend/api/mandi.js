const API_BASE = 'https://api.dharun.dev/v1/mandi';
const LIMIT = 1000;

const CITIES = {
  Bengaluru: {
    state: 'Karnataka',
    districts: ['Bengaluru', 'Bengaluru Urban', 'Bangalore', 'Bangalore Urban'],
    aliases: ['bengaluru', 'bangalore'],
  },
  Delhi: { state: 'Delhi', districts: [], aliases: ['delhi'] },
  Hyderabad: {
    state: 'Telangana',
    districts: ['Hyderabad', 'Rangareddy', 'Ranga Reddy', 'Medchal Malkajgiri'],
    aliases: ['hyderabad', 'rangareddy', 'ranga reddy', 'medchal'],
  },
  Ahmedabad: {
    state: 'Gujarat',
    districts: ['Ahmedabad', 'Ahmadabad'],
    aliases: ['ahmedabad', 'ahmadabad'],
  },
};

const STATES_AND_UTS = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur',
  'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal', 'Andaman and Nicobar Islands',
  'Chandigarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir', 'Ladakh',
  'Lakshadweep', 'Puducherry',
];

const cacheHeaders = {
  'Cache-Control': 'public, s-maxage=10800, stale-while-revalidate=86400, stale-if-error=86400',
  'CDN-Cache-Control': 'public, s-maxage=10800, stale-while-revalidate=86400',
};

function rowsFrom(payload) {
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.data?.records)) return payload.data.records;
  if (Array.isArray(payload?.records)) return payload.records;
  return [];
}

async function upstream(params) {
  const url = new URL(API_BASE);
  url.searchParams.set('limit', String(LIMIT));
  for (const [key, value] of Object.entries(params)) {
    if (value) url.searchParams.set(key, value);
  }

  let lastError;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(8500) });
      const body = await response.json().catch(() => ({}));
      if (response.ok) return { rows: rowsFrom(body), meta: body.meta ?? null };
      lastError = new Error(body?.error?.message || `Mandi source returned ${response.status}`);
      if (response.status < 500 && response.status !== 429) break;
      const retryAfter = Number(response.headers.get('retry-after'));
      if (attempt === 0 && retryAfter > 0 && retryAfter <= 2) await new Promise(resolve => setTimeout(resolve, retryAfter * 1000));
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error('Mandi source is unavailable');
}

function recordKey(row) {
  return ['state', 'State', 'district', 'District', 'market', 'Market', 'commodity', 'Commodity', 'variety', 'Variety', 'grade', 'Grade', 'arrival_date', 'arrivalDate', 'date', 'report_date', 'modal_price', 'modalPrice']
    .map(field => row?.[field] ?? '').join('|');
}

async function cityRows(cityName, filters) {
  const city = CITIES[cityName];
  if (city.districts.length === 0) {
    const result = await upstream({ ...filters, state: city.state });
    return result.rows.map(row => ({ ...row, city: cityName }));
  }

  const districtResults = await Promise.allSettled(city.districts.map(district => upstream({ ...filters, state: city.state, district })));
  const rows = districtResults.flatMap(result => result.status === 'fulfilled' ? result.value.rows : []);
  if (rows.length) {
    const unique = new Map(rows.map((row, index) => [recordKey(row) || `row-${index}`, row]));
    return [...unique.values()].map(row => ({ ...row, city: cityName }));
  }

  // If an upstream district label differs from the known aliases, inspect that
  // state's latest records and retain only records explicitly tied to this city.
  const stateRows = await upstream({ ...filters, state: city.state });
  const aliases = city.aliases.map(alias => alias.toLowerCase());
  return stateRows.rows
    .filter(row => {
      const district = String(row?.district ?? row?.District ?? '').toLowerCase();
      const market = String(row?.market ?? row?.Market ?? row?.market_name ?? '').toLowerCase();
      return aliases.some(alias => district.includes(alias) || market.includes(alias));
    })
    .map(row => ({ ...row, city: cityName }));
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  Object.entries(cacheHeaders).forEach(([name, value]) => res.setHeader(name, value));
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const query = req.query ?? {};
  const mode = String(query.mode || 'prices');
  try {
    if (mode === 'commodities') {
      const url = new URL('https://api.dharun.dev/v1/mandi/commodities');
      if (query.state) url.searchParams.set('state', String(query.state));
      const response = await fetch(url, { signal: AbortSignal.timeout(8500) });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload?.error?.message || 'Could not load mandi commodities');
      return res.status(200).json({ data: rowsFrom(payload), meta: payload.meta ?? null, fetchedAt: new Date().toISOString() });
    }

    const filters = {};
    for (const key of ['state', 'district', 'market', 'commodity', 'date']) {
      if (query[key]) filters[key] = String(query[key]).slice(0, 100);
    }

    if (query.city) {
      const requestedCity = String(query.city);
      const cityNames = requestedCity.toLowerCase() === 'all'
        ? Object.keys(CITIES)
        : Object.keys(CITIES).filter(name => name.toLowerCase() === requestedCity.toLowerCase());
      if (!cityNames.length) return res.status(400).json({ error: 'Choose Bengaluru, Delhi, Hyderabad, Ahmedabad, or all.' });

      const results = await Promise.allSettled(cityNames.map(city => cityRows(city, filters)));
      const failedCities = results.flatMap((result, index) => result.status === 'rejected' ? [cityNames[index]] : []);
      const unique = new Map();
      results.forEach(result => {
        if (result.status !== 'fulfilled') return;
        result.value.forEach((row, index) => unique.set(`${row.city}|${recordKey(row)}` || `${row.city}|${index}`, row));
      });
      const rows = [...unique.values()];
      if (!rows.length && failedCities.length) throw new Error(`Could not load reports for ${failedCities.join(', ')}.`);
      return res.status(200).json({
        data: rows,
        fetchedAt: new Date().toISOString(),
        coverage: { complete: failedCities.length === 0, truncated: false, failedCities },
      });
    }

    // Required all-India request: begin without a state filter. If capped, partition by
    // the complete state/UT list so records are not silently limited to the first 1,000.
    const first = await upstream(filters);
    let rows = first.rows;
    let partitioned = false;
    const saturatedStates = [];
    if (!filters.state && !filters.district && !filters.market && rows.length >= LIMIT) {
      partitioned = true;
      const partitions = await Promise.all(STATES_AND_UTS.map(async state => {
        try {
          const result = await upstream({ state });
          if (result.rows.length >= LIMIT) saturatedStates.push(state);
          return result.rows;
        } catch {
          saturatedStates.push(state);
          return [];
        }
      }));
      const unique = new Map();
      [...rows, ...partitions.flat()].forEach((row, index) => {
        const key = ['state', 'State', 'district', 'District', 'market', 'Market', 'commodity', 'Commodity', 'variety', 'Variety', 'grade', 'Grade', 'arrival_date', 'arrivalDate', 'date', 'report_date', 'modal_price', 'modalPrice']
          .map(field => row?.[field] ?? '').join('|') || `row-${index}`;
        unique.set(key, row);
      });
      rows = [...unique.values()];
    }
    if (filters.state && rows.length >= LIMIT) saturatedStates.push(filters.state);

    return res.status(200).json({
      data: rows,
      meta: first.meta,
      fetchedAt: new Date().toISOString(),
      coverage: {
        complete: saturatedStates.length === 0,
        partitioned,
        truncated: saturatedStates.length > 0,
        saturatedStates,
        sourceLimit: LIMIT,
      },
    });
  } catch (error) {
    return res.status(502).json({
      error: 'Mandi prices are temporarily unavailable.',
      detail: error instanceof Error ? error.message : 'Unknown source error',
      retryable: true,
    });
  }
}
