const API_BASE = 'https://api.dharun.dev/v1/mandi';
const LIMIT = 1000;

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

