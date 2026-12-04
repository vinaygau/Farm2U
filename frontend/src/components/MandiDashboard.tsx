import { useEffect, useMemo, useState } from 'react';
import { RefreshCw, Search, TrendingDown, TrendingUp } from 'lucide-react';
import './MandiDashboard.css';

export interface MandiRecord {
  state: string;
  district: string;
  market: string;
  commodity: string;
  variety: string;
  grade: string;
  reportDate: string;
  minQuintal: number | null;
  maxQuintal: number | null;
  modalQuintal: number | null;
}

interface CommodityOption { commodity?: string; name?: string; }
interface MandiResponse { data?: unknown; fetchedAt?: string; coverage?: { complete?: boolean; partitioned?: boolean; truncated?: boolean; saturatedStates?: string[]; }; error?: string; }
interface Props { onBulkQuote: (record: MandiRecord) => void; onDataChange?: (records: MandiRecord[]) => void; }

const states = ['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry'];
const pick = (row: Record<string, unknown>, keys: string[]) => keys.map(key => row[key]).find(value => value !== undefined && value !== null && value !== '');
const asText = (value: unknown) => value == null ? '' : String(value).trim();
const asNumber = (value: unknown) => { if (value == null || String(value).trim() === '') return null; const parsed = Number(String(value).replace(/,/g, '')); return Number.isFinite(parsed) ? parsed : null; };
const dateLabel = (date: string) => date ? new Date(`${date.slice(0, 10)}T00:00:00`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : 'Date not supplied';
const key = (value: string) => value.trim().toLocaleLowerCase();

export function normalizeMandiRecord(input: unknown): MandiRecord | null {
  if (!input || typeof input !== 'object') return null;
  const row = input as Record<string, unknown>;
  const commodity = asText(pick(row, ['commodity', 'Commodity', 'crop', 'Crop']));
  const modalQuintal = asNumber(pick(row, ['modal_price', 'modalPrice', 'Modal Price', 'modal', 'price']));
  if (!commodity || modalQuintal === null) return null;
  return {
    state: asText(pick(row, ['state', 'State', 'state_name'])),
    district: asText(pick(row, ['district', 'District', 'district_name'])),
    market: asText(pick(row, ['market', 'Market', 'market_name', 'mandi'])),
    commodity,
    variety: asText(pick(row, ['variety', 'Variety'])) || 'Not specified',
    grade: asText(pick(row, ['grade', 'Grade'])) || 'Not specified',
    reportDate: asText(pick(row, ['arrival_date', 'arrivalDate', 'date', 'report_date', 'reportDate'])).slice(0, 10),
    minQuintal: asNumber(pick(row, ['min_price', 'minPrice', 'Min Price', 'minimum_price'])),
    maxQuintal: asNumber(pick(row, ['max_price', 'maxPrice', 'Max Price', 'maximum_price'])),
    modalQuintal,
  };
}

async function requestMandi(params: Record<string, string>, signal?: AbortSignal): Promise<MandiResponse> {
  const search = new URLSearchParams(params);
  const response = await fetch(`/api/mandi?${search}`, { signal });
  const body = await response.json() as MandiResponse;
  if (!response.ok) throw new Error(body.error || 'Unable to load mandi data right now.');
  return body;
}

function dateISO(daysAgo: number) {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export default function MandiDashboard({ onBulkQuote, onDataChange }: Props) {
  const [records, setRecords] = useState<MandiRecord[]>([]);
  const [commodityOptions, setCommodityOptions] = useState<string[]>([]);
  const [selectedState, setSelectedState] = useState('');
  const [district, setDistrict] = useState('');
  const [market, setMarket] = useState('');
  const [commodity, setCommodity] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'commodity' | 'price' | 'state'>('commodity');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [fetchedAt, setFetchedAt] = useState('');
  const [coverage, setCoverage] = useState<MandiResponse['coverage']>();
  const [history, setHistory] = useState<{ date: string; price: number }[]>([]);
  const [marketMoves, setMarketMoves] = useState<{ name: string; change: number }[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const loadRecords = async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      const [priceData, commoditiesData] = await Promise.all([
        requestMandi(selectedState ? { state: selectedState } : {}),
        requestMandi({ mode: 'commodities', ...(selectedState ? { state: selectedState } : {}) }).catch(() => null),
      ]);
      const rawRows = Array.isArray(priceData.data) ? priceData.data : [];
      const normalized = rawRows.map(normalizeMandiRecord).filter((row): row is MandiRecord => row !== null);
      setRecords(normalized);
      onDataChange?.(normalized);
      setCoverage(priceData.coverage);
      setFetchedAt(priceData.fetchedAt || '');
      const options = (Array.isArray(commoditiesData?.data) ? commoditiesData.data : []) as CommodityOption[];
      const names = options.map(item => asText(item.commodity || item.name)).filter(Boolean);
      setCommodityOptions([...new Set([...names, ...normalized.map(row => row.commodity)])].sort((a, b) => a.localeCompare(b)));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load mandi prices.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { void loadRecords(); }, [selectedState]);
  useEffect(() => { setPage(1); setDistrict(''); setMarket(''); setHistory([]); }, [selectedState, commodity]);

  const districts = useMemo(() => [...new Set(records.filter(row => !commodity || key(row.commodity) === key(commodity)).map(row => row.district).filter(Boolean))].sort(), [records, commodity]);
  const markets = useMemo(() => [...new Set(records.filter(row => (!district || key(row.district) === key(district)) && (!commodity || key(row.commodity) === key(commodity))).map(row => row.market).filter(Boolean))].sort(), [records, district, commodity]);
  const filtered = useMemo(() => {
    const term = key(search);
    const list = records.filter(row => (!district || key(row.district) === key(district)) && (!market || key(row.market) === key(market)) && (!commodity || key(row.commodity) === key(commodity)) && (!term || [row.commodity, row.state, row.district, row.market, row.variety].some(value => key(value).includes(term))));
    return list.sort((a, b) => sort === 'price' ? (a.modalQuintal ?? 0) - (b.modalQuintal ?? 0) : sort === 'state' ? a.state.localeCompare(b.state) : a.commodity.localeCompare(b.commodity));
  }, [records, district, market, commodity, search, sort]);
  const pageSize = 30;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);
  const marketCount = new Set(filtered.map(row => `${key(row.state)}|${key(row.district)}|${key(row.market)}`)).size;
  const averageKg = filtered.length ? filtered.reduce((sum, row) => sum + (row.modalQuintal ?? 0), 0) / filtered.length / 100 : null;
  const reportDate = [...new Set(filtered.map(row => row.reportDate).filter(Boolean))].sort().at(-1) || '';
  const dates = [...new Set(filtered.map(row => row.reportDate).filter(Boolean))];

  const loadHistory = async () => {
    if (!commodity || !selectedState) return;
    setHistoryLoading(true);
    setError('');
    try {
      const datesToFetch = Array.from({ length: 30 }, (_, index) => dateISO(index));
      const collected: { date: string; price: number }[] = [];
      const byMarket = new Map<string, { name: string; series: { date: string; price: number }[] }>();
      for (let offset = 0; offset < datesToFetch.length; offset += 5) {
        const batch = datesToFetch.slice(offset, offset + 5);
        const results = await Promise.all(batch.map(async date => {
          const response = await requestMandi({ date, commodity, ...(selectedState ? { state: selectedState } : {}) });
          const rows = (Array.isArray(response.data) ? response.data : []).map(normalizeMandiRecord).filter((row): row is MandiRecord => row !== null);
          const relevant = rows.filter(row => (!district || key(row.district) === key(district)) && (!market || key(row.market) === key(market)));
          if (!relevant.length) return null;
          const grouped = new Map<string, MandiRecord[]>();
          relevant.forEach(row => {
            const id = `${key(row.district)}|${key(row.market)}`;
            grouped.set(id, [...(grouped.get(id) ?? []), row]);
          });
          grouped.forEach((marketRows, id) => {
            const price = marketRows.reduce((sum, row) => sum + (row.modalQuintal ?? 0), 0) / marketRows.length / 100;
            const name = [marketRows[0].market, marketRows[0].district].filter(Boolean).join(', ') || 'Unnamed market';
            const entry = byMarket.get(id) ?? { name, series: [] };
            entry.series.push({ date, price });
            byMarket.set(id, entry);
          });
          return { date, price: relevant.reduce((sum, row) => sum + (row.modalQuintal ?? 0), 0) / relevant.length / 100 };
        }));
        collected.push(...results.filter((item): item is { date: string; price: number } => item !== null));
      }
      setHistory(collected.sort((a, b) => a.date.localeCompare(b.date)));
      setMarketMoves([...byMarket.values()].flatMap(({ name, series }) => {
        const ordered = series.sort((a, b) => a.date.localeCompare(b.date));
        const first = ordered[0]; const last = ordered.at(-1);
        if (!last || ordered.length < 2 || first.price === 0) return [];
        return [{ name, change: ((last.price - first.price) / first.price) * 100 }];
      }).sort((a, b) => b.change - a.change));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load historical reports.');
    } finally {
      setHistoryLoading(false);
    }
  };

  const trendChange = history.length > 1 ? ((history.at(-1)!.price - history[0].price) / history[0].price) * 100 : null;
  const chartPoints = history.length > 1 ? history.map((item, index) => {
    const values = history.map(entry => entry.price);
    const low = Math.min(...values); const high = Math.max(...values); const span = high - low || 1;
    return `${(index / (history.length - 1)) * 100},${94 - ((item.price - low) / span) * 80}`;
  }).join(' ') : '';

  return <main className="mandi-dashboard">
    <section className="mandi-hero"><div className="mandi-hero-inner">
      <div className="live-badge"><span className="live-dot" /> AGMARKNET MARKET REPORTS</div>
      <h1 className="mandi-title">Farm Fresh Mandi Index</h1>
      <p className="mandi-subtitle">Daily wholesale prices from reported agricultural markets across India. Each price is tied to its market and reporting date.</p>
      <div className="hero-stats">
        <div className="hero-stat-card"><div className="stat-label-hero">Markets reporting</div><div className="stat-value-hero">{loading ? '—' : marketCount.toLocaleString('en-IN')}</div></div>
        <div className="hero-stat-card"><div className="stat-label-hero">Commodities</div><div className="stat-value-hero">{loading ? '—' : new Set(filtered.map(row => row.commodity)).size.toLocaleString('en-IN')}</div></div>
        <div className="hero-stat-card"><div className="stat-label-hero">Avg. modal price</div><div className="stat-value-hero">{averageKg === null ? '—' : `₹${averageKg.toFixed(2)}/kg`}</div></div>
      </div>
    </div></section>
    <section className="mandi-filters" aria-label="Mandi price filters">
      <label>State / UT<select value={selectedState} onChange={event => setSelectedState(event.target.value)}><option value="">All India</option>{states.map(item => <option key={item}>{item}</option>)}</select></label>
      <label>District<select value={district} onChange={event => setDistrict(event.target.value)}><option value="">All districts</option>{districts.map(item => <option key={item}>{item}</option>)}</select></label>
      <label>Market<select value={market} onChange={event => setMarket(event.target.value)}><option value="">All markets</option>{markets.map(item => <option key={item}>{item}</option>)}</select></label>
      <label>Commodity<select value={commodity} onChange={event => setCommodity(event.target.value)}><option value="">All commodities</option>{commodityOptions.map(item => <option key={item}>{item}</option>)}</select></label>
      <label className="mandi-search"><span>Search</span><div><Search size={16}/><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Commodity, market, district…"/></div></label>
      <button className="mandi-refresh" onClick={() => void loadRecords(true)} disabled={refreshing}><RefreshCw size={16} className={refreshing ? 'mandi-spin' : ''}/> Refresh</button>
    </section>
    <section className="mandi-content">
      {error && <div className="mandi-alert" role="alert">{error}<button onClick={() => void loadRecords(true)}>Try again</button></div>}
      {coverage?.truncated && <div className="mandi-alert">The source limit was reached for {coverage.saturatedStates?.join(', ')}. Results may be incomplete for those locations.</div>}
      {coverage?.partitioned && <div className="mandi-note">The all-India request reached 1,000 rows, so results were expanded with state and UT requests.</div>}
      <div className="mandi-table-heading"><div><h2>{selectedState || 'All India'} wholesale prices</h2><p>{filtered.length.toLocaleString('en-IN')} matching market reports · Latest report: {dateLabel(reportDate)}</p></div><div className="mandi-sort"><label>Sort<select value={sort} onChange={event => setSort(event.target.value as typeof sort)}><option value="commodity">Commodity A–Z</option><option value="state">State A–Z</option><option value="price">Modal price</option></select></label><span>{fetchedAt ? `Retrieved ${new Date(fetchedAt).toLocaleString('en-IN')}` : 'Retrieval time unavailable'}</span></div></div>
      {loading ? <div className="mandi-empty">Loading Agmarknet reports…</div> : !pageRows.length ? <div className="mandi-empty">No mandi reports match these filters. This means the source has no matching report in the retrieved data, not a zero price.</div> : <>
        <div className="mandi-record-grid">{pageRows.map((row, index) => <article className="mandi-record" key={`${row.state}-${row.market}-${row.commodity}-${row.reportDate}-${index}`}>
          <div className="mandi-record-title"><div><strong>{row.commodity}</strong><span>{[row.market, row.district, row.state].filter(Boolean).join(' · ') || 'Market location not supplied'}</span></div><span className="mandi-record-date">{dateLabel(row.reportDate)}</span></div>
          <div className="mandi-record-meta"><span>Variety: {row.variety}</span><span>Grade: {row.grade}</span></div>
          <div className="mandi-price-grid"><div><small>Min / quintal</small><b>{row.minQuintal === null ? '—' : `₹${row.minQuintal.toLocaleString('en-IN')}`}</b></div><div><small>Max / quintal</small><b>{row.maxQuintal === null ? '—' : `₹${row.maxQuintal.toLocaleString('en-IN')}`}</b></div><div><small>Modal / quintal</small><b>{row.modalQuintal === null ? '—' : `₹${row.modalQuintal.toLocaleString('en-IN')}`}</b></div><div className="mandi-price-kg"><small>Modal / kg</small><b>{row.modalQuintal === null ? '—' : `₹${(row.modalQuintal / 100).toFixed(2)}`}</b></div></div>
          <button className="mandi-quote" onClick={() => onBulkQuote(row)}>Request bulk quote</button>
        </article>)}</div>
        <div className="mandi-pagination"><span>Page {page} of {pageCount}</span><div><button disabled={page <= 1} onClick={() => setPage(value => Math.max(1, value - 1))}>Previous</button><button disabled={page >= pageCount} onClick={() => setPage(value => Math.min(pageCount, value + 1))}>Next</button></div></div>
      </>}
      <section className="mandi-analysis"><div className="mandi-analysis-heading"><div><h2>Price comparison and trend</h2><p>Only reported prices for the selected commodity are compared. State figures average the available markets shown below.</p></div>{commodity && selectedState && <button onClick={() => void loadHistory()} disabled={historyLoading}>{historyLoading ? 'Loading reports…' : 'Load 30-day trend'}</button>}</div>
        {commodity ? <>
          <div className="mandi-comparison">{[...new Set(records.filter(row => key(row.commodity) === key(commodity)).map(row => row.state).filter(Boolean))].sort().map(state => {
            const rows = records.filter(row => key(row.commodity) === key(commodity) && key(row.state) === key(state) && row.modalQuintal !== null);
            if (!rows.length) return null;
            const mean = rows.reduce((sum, row) => sum + (row.modalQuintal ?? 0), 0) / rows.length / 100;
            const latest = [...rows.map(row => row.reportDate)].sort().at(-1) || '';
            return <div key={state}><strong>{state}</strong><b>₹{mean.toFixed(2)}/kg</b><span>{rows.length} reporting market{rows.length === 1 ? '' : 's'} · {dateLabel(latest)}</span><small>{rows.slice(0, 3).map(row => row.market).filter(Boolean).join(', ') || 'Market name unavailable'}</small></div>;
          })}</div>
          <div className="mandi-move-cards"><div><small>Biggest reported rise · {selectedState || 'selected state'}</small><b>{marketMoves.length && marketMoves[0].change > 0 ? `${marketMoves[0].name} · +${marketMoves[0].change.toFixed(1)}%` : '—'}</b></div><div><small>Biggest reported drop · {selectedState || 'selected state'}</small><b>{marketMoves.length && marketMoves.at(-1)!.change < 0 ? `${marketMoves.at(-1)!.name} · ${marketMoves.at(-1)!.change.toFixed(1)}%` : '—'}</b></div></div>
          <div className="mandi-history-card"><h3>{commodity} daily modal price {selectedState ? `· ${selectedState}` : '· choose a state to load trend'}</h3>{history.length > 1 ? <><div className="mandi-trend-summary">{trendChange !== null && (trendChange >= 0 ? <TrendingUp size={17}/> : <TrendingDown size={17}/>)} {trendChange === null ? '' : `${trendChange >= 0 ? '+' : ''}${trendChange.toFixed(1)}%`} across {history.length} reported dates</div><svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`${commodity} historical modal price per kilogram`}><polyline points={chartPoints} fill="none" stroke="#169b62" strokeWidth="2.5" vectorEffect="non-scaling-stroke"/></svg><div className="mandi-history-labels"><span>{dateLabel(history[0].date)} · ₹{history[0].price.toFixed(2)}/kg</span><span>{dateLabel(history.at(-1)!.date)} · ₹{history.at(-1)!.price.toFixed(2)}/kg</span></div></> : <p>{historyLoading ? 'Fetching available daily reports…' : history.length === 1 ? `One historical date is available: ${dateLabel(history[0].date)}. More reports may appear as source records are available.` : selectedState ? 'Load the 30-day trend to fetch the dates the source reports. Missing dates will not be filled.' : 'Select a state and commodity to load historical reports.'}</p>}</div>
        </> : <div className="mandi-empty">Select a commodity to compare its reporting states and load historical prices.</div>}
        <p className="mandi-data-note">Source: Agmarknet data published through data.gov.in. The source reports ₹ per quintal. ₹/kg is calculated by dividing by 100. {dates.length} distinct reporting date{dates.length === 1 ? '' : 's'} in these results.</p>
      </section>
    </section>
  </main>;
}

