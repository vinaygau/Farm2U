import React, {
  useState, useCallback, useMemo, useRef,
  useEffect, createContext, useContext, memo,
} from 'react';
import { supabase } from '../supabaseClient';
import FarmerInbox from './chat/FarmerInbox';
import { CropManagerPage } from './seller/CropManagerPage';
import { MyProductsPage } from './seller/MyProductsPage';
import { CategoriesPage } from './seller/CategoriesPage';
import { InventoryPage } from './seller/InventoryPage';
import { EarningsPage } from './seller/EarningsPage';
import { PaymentsPage } from './seller/PaymentsPage';
import { PayoutsPage } from './seller/PayoutsPage';
import { AnalyticsPage } from './seller/AnalyticsPage';
import { ReportsPage } from './seller/ReportsPage';
import { 
  DollarSign, Sprout, Star, AlertTriangle, 
  Building2, Truck, FileText, Building, Leaf, MapPin, 
  RefreshCw, CheckCircle2, Droplets, Thermometer, FlaskConical, Power, 
  Send, Check, Printer, Bell, MessageSquare, HelpCircle, Search,
  Calendar, Sun, CloudRain, ShoppingBag, Wallet, User, Bot,
  Sparkles, PlusCircle, Package, BarChart3, BarChart2,
  Mic, TrendingUp, TrendingDown, Activity, FileSpreadsheet,
  Settings, IndianRupee
} from 'lucide-react';

// ─── TYPES ───────────────────────────────────────────────────────
export interface FarmCrop {
  id: number; name: string; category: string; farmer: string;
  location: string; price: number; unit: string; rating: number;
  reviews: number; img: string; badge: string; organic: boolean;
}
interface Order { id: string; customer: string; items: string; total: number; date: string; status: 'New'|'Accepted'|'Delivered'|'Cancelled'; shippingPartner: string; }
interface InventoryItem { id: number; name: string; stock: number; minLimit: number; harvestDate: string; expiryDate: string; freshness: string; capacity: number; }
interface Review { id: number; customer: string; rating: number; text: string; reply: string; date: string; }
interface WholesaleBid { id: number; buyer: string; item: string; qty: number; bidPrice: number; marketPrice: number; status: string; }

interface FarmerDashboardProps {
  user: { name: string; email: string; role?: 'customer'|'farmer' } | null;
  onRequireAuth: () => void;
  onAddProduce: (crop: FarmCrop) => void;
  mandiPrices: Record<string, Record<string, number>>;
  mandiHistory: Record<string, Record<string, number[]>>;
  baseMandiPrices: Record<string, Record<string, number>>;
  vegMeta: Record<string, { name: string; emoji: string; unit: string }>;
  getMandiChange: (city: string, veg: string) => number;
  renderSparkline: (data: number[], change: number) => React.ReactNode;
  onUpdateUserRole: (role: 'customer'|'farmer') => void;
  onGoToShop: () => void;
  crops?: FarmCrop[];
  setCrops?: React.Dispatch<React.SetStateAction<FarmCrop[]>>;
  inventory?: InventoryItem[];
  setInventory?: React.Dispatch<React.SetStateAction<InventoryItem[]>>;
  orders?: Order[];
  setOrders?: React.Dispatch<React.SetStateAction<Order[]>>;
  onLogout?: () => void;
}

// ─── COLORS ───────────────────────────────────────────────────────
const C = {
  primary:   '#16A34A',
  primary2:  '#22C55E',
  dark:      '#14532D',
  bg:        '#F8FAFC',
  surface:   '#FFFFFF',
  border:    '#E2E8F0',
  text:      '#0F172A',
  muted:     '#475569',
  red:       '#EF4444',
  amber:     '#F59E0B',
  blue:      '#3B82F6',
  green:     '#16A34A',
  purple:    '#7E3AF2',
};

// ─── SHARED STYLES ────────────────────────────────────────────────
const card = { background: C.surface, border: `1px solid ${C.border}`, borderRadius: '16px', padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.03), 0 10px 20px rgba(0,0,0,0.02)' } as React.CSSProperties;
const btn = (bg: string, fg = '#fff') => ({ background: bg, color: fg, border: 'none', borderRadius: '12px', padding: '10px 18px', fontWeight: 700, fontSize: 13, cursor: 'pointer', transition: 'all 0.15s ease' } as React.CSSProperties);
const inp = { width: '100%', padding: '10px 14px', borderRadius: '12px', border: `1px solid ${C.border}`, fontSize: 13, background: C.surface, color: C.text, outline: 'none', boxSizing: 'border-box' } as React.CSSProperties;
const label = { fontSize: 11, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.06em' } as React.CSSProperties;

// ─── CONTEXT ───────────────────────────────────────────────────────
const DashCtx = createContext<{ active: string; go: (s: string) => void }>({ active: 'overview', go: () => {} });
const useDash = () => useContext(DashCtx);

// ─── SVG AREA CHART ──────────────────────────────────────────────
const AreaChart = memo(({ data, color = C.primary, height = 120 }: { data: number[]; color?: string; height?: number }) => {
  const W = 500;
  if (!data.length) return null;
  const mn = Math.min(...data), mx = Math.max(...data), rng = mx - mn || 1;
  const pts = data.map((v, i) => ({ x: (i / (data.length - 1)) * W, y: height - 18 - ((v - mn) / rng) * (height - 36) }));
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const area = `${line} L${W},${height} L0,${height} Z`;
  return (
    <svg viewBox={`0 0 ${W} ${height}`} style={{ width: '100%', height }} preserveAspectRatio="none">
      <defs>
        <linearGradient id="ag1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.25" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[0.25, 0.5, 0.75].map(f => <line key={f} x1={0} y1={height * f} x2={W} y2={height * f} stroke="#E4EDE8" strokeWidth="1" strokeDasharray="5,5" />)}
      <path d={area} fill="url(#ag1)" />
      <path d={line} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      {pts.map((p, i) => <circle key={i} cx={p.x} cy={p.y} r={i === pts.length - 1 ? 5 : 3} fill="white" stroke={color} strokeWidth="2.5" />)}
    </svg>
  );
});

// ─── PROGRESS BAR ────────────────────────────────────────────────
const ProgressBar = memo(({ pct, color = C.primary }: { pct: number; color?: string }) => (
  <div style={{ background: '#ECECEC', borderRadius: 99, height: 8, overflow: 'hidden' }}>
    <div style={{ width: `${Math.min(100, pct)}%`, background: color, height: '100%', borderRadius: 99, transition: 'width 0.7s ease' }} />
  </div>
));

// ─── STATUS PILL ─────────────────────────────────────────────────
const Pill = memo(({ text, color = 'green' }: { text: string; color?: 'green'|'amber'|'blue'|'rose'|'purple' }) => {
  const map = { green: ['#DCFCE7','#166534'], amber: ['#FEF9C3','#854D0E'], blue: ['#DBEAFE','#1E40AF'], rose: ['#FFE4E6','#9F1239'], purple: ['#F3E8FF','#581C87'] };
  const [bg, fg] = map[color] ?? map.green;
  return <span style={{ background: bg, color: fg, fontSize: 10, fontWeight: 900, padding: '3px 10px', borderRadius: 99, textTransform: 'uppercase', letterSpacing: '0.08em', whiteSpace: 'nowrap' }}>{text}</span>;
});


// ─── INVOICE MODAL ───────────────────────────────────────────────
const InvoiceModal = memo(({ order, name, onClose }: { order: Order; name: string; onClose: () => void }) => {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onClose(); };
    document.addEventListener('mousedown', h); return () => document.removeEventListener('mousedown', h);
  }, [onClose]);
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, background: 'rgba(28,28,28,0.45)', backdropFilter: 'blur(8px)' }}>
      <div ref={ref} style={{ background: '#fff', borderRadius: 24, padding: 32, maxWidth: 440, width: '100%', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, paddingBottom: 20, borderBottom: `1px solid ${C.border}` }}>
          <div><div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}><FileText size={20} /><strong style={{ fontSize: 18, fontWeight: 900, color: C.text }}>Farm2U Invoice</strong></div><p style={{ fontSize: 12, color: C.muted }}>Order {order.id} · {order.date}</p></div>
          <button onClick={onClose} style={{ width: 36, height: 36, borderRadius: '50%', border: 'none', background: '#F1F5F9', color: '#64748B', cursor: 'pointer', fontWeight: 700, fontSize: 14 }}>✕</button>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {[['Seller', name], ['Buyer', order.customer], ['Items', order.items], ['Courier', order.shippingPartner]].map(([k, v]) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 16 }}>
              <span style={{ fontSize: 13, color: C.muted }}>{k}</span>
              <strong style={{ fontSize: 13, color: C.text, textAlign: 'right' }}>{v}</strong>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, borderTop: `1px solid ${C.border}`, marginTop: 4 }}>
            <span style={{ fontWeight: 900, fontSize: 15, color: C.text }}>Grand Total</span>
            <span style={{ fontWeight: 900, fontSize: 28, color: C.primary }}>₹{order.total}</span>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
          <button onClick={() => window.print()} style={{ flex: 1, ...btn(C.primary), padding: '13px 20px', borderRadius: 14, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}><Printer size={16} /> Print Invoice</button>
          <button onClick={onClose} style={{ flex: 1, ...btn('#F1F5F9', '#475569'), padding: '13px 20px', borderRadius: 14 }}>Dismiss</button>
        </div>
      </div>
    </div>
  );
});

// ─── SECTION HEADER ──────────────────────────────────────────────
const SH = ({ title, desc }: { title: string; desc: string }) => (
  <div style={{ marginBottom: 28 }}>
    <h2 style={{ fontWeight: 900, fontSize: 22, color: C.text, margin: '0 0 6px' }}>{title}</h2>
    <p style={{ fontSize: 14, color: C.muted, fontWeight: 500 }}>{desc}</p>
  </div>
);

// ─── INPUT FIELD ─────────────────────────────────────────────────
const Field = ({ label: lbl, value, onChange, placeholder, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) => (
  <div>
    <label style={{ ...label, display: 'block', marginBottom: 8 }}>{lbl}</label>
    <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
      style={inp} onFocus={e => { (e.target as HTMLInputElement).style.borderColor = C.primary; (e.target as HTMLInputElement).style.boxShadow = `0 0 0 3px ${C.primary}18`; }}
      onBlur={e => { (e.target as HTMLInputElement).style.borderColor = C.border; (e.target as HTMLInputElement).style.boxShadow = 'none'; }} />
  </div>
);

// ─── TAB PANELS ──────────────────────────────────────────────────
const Panels = memo(({
  user, crops: _crops, inventory: _inventory, orders, reviews, bids,
  mandiPrices, mandiHistory, vegMeta, getMandiChange, renderSparkline,
  wizardLoc: _wizardLoc, onAddProduce: _onAddProduce, setCrops: _setCrops, setInventory: _setInventory, setOrders, setBids, setReviews,
}: {
  user: FarmerDashboardProps['user']; crops: FarmCrop[]; inventory: InventoryItem[];
  orders: Order[]; reviews: Review[]; bids: WholesaleBid[];
  mandiPrices: FarmerDashboardProps['mandiPrices']; mandiHistory: FarmerDashboardProps['mandiHistory'];
  vegMeta: FarmerDashboardProps['vegMeta']; getMandiChange: FarmerDashboardProps['getMandiChange'];
  renderSparkline: FarmerDashboardProps['renderSparkline']; wizardLoc: string;
  onAddProduce: (c: FarmCrop) => void;
  setCrops: React.Dispatch<React.SetStateAction<FarmCrop[]>>;
  setInventory: React.Dispatch<React.SetStateAction<InventoryItem[]>>;
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  setBids: React.Dispatch<React.SetStateAction<WholesaleBid[]>>;
  setReviews: React.Dispatch<React.SetStateAction<Review[]>>;
}) => {
  const { active, go } = useDash();

  // Map sidebar unique IDs → content panel IDs
  // Items with their own panel just map to themselves; aliases map to the shared panel.
  const PANEL_MAP: Record<string, string> = {
    returns: 'orders',                                  // → Orders panel
    transactions: 'earnings',                           // → Earnings panel
    'ai-assistant': 'cropguard',                        // → Crop Guard panel
  };
  const panel = PANEL_MAP[active] || active;            // resolve to content panel

  const [invoice, setInvoice] = useState<Order | null>(null);
  const [counters, setCounters] = useState<Record<number, string>>({});
  const [replies, setReplies] = useState<Record<number, string>>({});
  const [msgIn, setMsgIn] = useState(''); const [chatTab, setChatTab] = useState<'customer'|'business'|'support'>('customer');
  const [chats, setChats] = useState<Record<string, { sender: string; text: string; time: string }[]>>({
    customer: [{ sender: 'customer', text: 'Hello! Are the onions freshly harvested today?', time: '10:30 AM' }, { sender: 'farmer', text: 'Yes! Straight from the field this morning.', time: '10:32 AM' }],
    business: [{ sender: 'buyer', text: 'We need 500kg tomatoes by Friday. Can you supply?', time: 'Yesterday' }],
    support: [{ sender: 'support', text: 'Welcome to Farm2U Seller Help! How can we assist?', time: '12 Jul' }],
  });
  const [ticketSub, setTicketSub] = useState('');
  const [tickets, setTickets] = useState([{ id: '#T-4910', subject: 'Payment delay for order F2U-8104', status: 'Open' }]);
  const earnings = useMemo(() => [4200, 6800, 5100, 9400, 7200, 11400, 8900], []);

  // IoT & AI diagnostics simulated state hooks
  const [moisture, setMoisture] = useState(38);
  const [sprinklerOn, setSprinklerOn] = useState(false);
  const [leafStatus, setLeafStatus] = useState<'healthy'|'blight'|'rust'|null>(null);
  const [scanning, setScanning] = useState(false);
  const [fundingCampaigns, setFundingCampaigns] = useState([
    { id: 1, title: 'Solar Drip Irrigation Pump', goal: 50000, funded: 38500, status: 'Open', backers: 24 },
    { id: 2, title: 'Organic Composting Shed', goal: 20000, funded: 20000, status: 'Funded', backers: 16 },
  ]);
  const [fundTitle, setFundTitle] = useState('');
  const [fundGoal, setFundGoal] = useState('');

  // Simulated sprinkler moisture rise interval
  useEffect(() => {
    let t: any;
    if (sprinklerOn) {
      t = setInterval(() => {
        setMoisture(m => m < 65 ? m + 3 : 65);
      }, 800);
    } else {
      t = setInterval(() => {
        setMoisture(m => m > 38 ? m - 1 : 38);
      }, 1500);
    }
    return () => clearInterval(t);
  }, [sprinklerOn]);



  const grid2: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 20 };
  const th: React.CSSProperties = { padding: '12px 20px', textAlign: 'left', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: C.muted, borderBottom: `1px solid ${C.border}`, background: '#F9FAFB' };
  const td: React.CSSProperties = { padding: '14px 20px', fontSize: 13, borderBottom: `1px solid #F3F4F6`, verticalAlign: 'middle' };

  // ── OVERVIEW (MATCHING ATTACHED SCREENSHOT 1:1) ─────────────────
  if (panel === 'overview') return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20, fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* ── ROW 1: WELCOME BANNER & TODAY'S WEATHER ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16 }}>
        
        {/* Welcome Card with farm illustration */}
        <div style={{ background: 'linear-gradient(135deg, #DC2626 0%, #B91C1C 100%)', borderRadius: 18, padding: '28px 28px 20px', border: '1px solid #B91C1C', position: 'relative', overflow: 'hidden', minHeight: 140, color: '#fff' }}>
          {/* Farm landscape illustration */}
          <svg viewBox="0 0 400 160" style={{ position: 'absolute', right: 0, bottom: 0, width: 260, height: 130, opacity: 0.9 }} fill="none">
            {/* Sky gradient */}
            <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#FED7AA" stopOpacity="0.4"/><stop offset="100%" stopColor="transparent"/></linearGradient></defs>
            <rect x="200" y="0" width="200" height="80" fill="url(#sky)" rx="12"/>
            {/* Sun */}
            <circle cx="340" cy="30" r="16" fill="#FBBF24" opacity="0.85"/>
            {/* Clouds */}
            <ellipse cx="300" cy="25" rx="18" ry="8" fill="white" opacity="0.6"/>
            <ellipse cx="310" cy="22" rx="12" ry="6" fill="white" opacity="0.5"/>
            {/* Hills */}
            <path d="M180 160 Q220 80 280 110 Q320 70 360 100 L400 160Z" fill="#F59E0B" opacity="0.35"/>
            <path d="M220 160 Q260 100 310 120 Q350 90 400 130 L400 160Z" fill="#EF4444" opacity="0.4"/>
            {/* Fields / stripes */}
            <path d="M200 140 Q250 125 300 135 Q350 130 400 145 L400 160 L200 160Z" fill="#991B1B" opacity="0.5"/>
            {/* Tractor body */}
            <rect x="270" y="118" width="36" height="18" rx="4" fill="#FEF3C7" opacity="0.95"/>
            <rect x="260" y="112" width="20" height="14" rx="3" fill="#FEF3C7" opacity="0.85"/>
            {/* Tractor chimney */}
            <rect x="264" y="104" width="4" height="10" rx="1" fill="#1F2937" opacity="0.8"/>
            {/* Tractor wheels */}
            <circle cx="278" cy="140" r="9" fill="#111827" opacity="0.9"/>
            <circle cx="278" cy="140" r="4" fill="#F3F4F6" opacity="0.8"/>
            <circle cx="300" cy="140" r="6" fill="#111827" opacity="0.9"/>
            <circle cx="300" cy="140" r="3" fill="#F3F4F6" opacity="0.8"/>
            {/* Trees */}
            <rect x="340" y="100" width="5" height="20" rx="2" fill="#78350F" opacity="0.7"/>
            <ellipse cx="342" cy="95" rx="12" ry="14" fill="#D97706" opacity="0.6"/>
            <rect x="370" y="108" width="4" height="16" rx="2" fill="#78350F" opacity="0.7"/>
            <ellipse cx="372" cy="103" rx="10" ry="11" fill="#B45309" opacity="0.5"/>
          </svg>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <h2 style={{ margin: '0 0 6px', fontSize: 22, fontWeight: 900, color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: 8 }}>
              Good Morning, {user?.name?.split(' ')[0] || 'Demo Grower'}!
            </h2>
            <p style={{ margin: '0 0 18px', fontSize: 13, color: '#FEE2E2', fontWeight: 500, maxWidth: 340 }}>
              Here's what's happening on your farm today.
            </p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, fontSize: 11, fontWeight: 700, color: '#FFFFFF' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.22)', padding: '5px 12px', borderRadius: 8, backdropFilter: 'blur(4px)' }}>
                <Calendar size={13} color="#fff" /> 21 May 2025, Wednesday
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.22)', padding: '5px 12px', borderRadius: 8, backdropFilter: 'blur(4px)' }}>
                <MapPin size={13} color="#fff" /> Local area, Karnataka
              </span>
            </div>
          </div>
        </div>

        {/* Today's Weather Card */}
        <div style={{ background: '#FFFFFF', borderRadius: 18, padding: '16px 18px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: '#64748B' }}>Today's Weather</span>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#0F172A' }}>Bangalore, KA</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 34, fontWeight: 900, color: '#0F172A', lineHeight: 1 }}>28°C</span>
              <Sun size={26} color="#D97706" />
            </div>
            <div style={{ textAlign: 'right', fontSize: 10, color: '#64748B', lineHeight: 1.8 }}>
              <div>Humidity <strong style={{ color: '#0F172A' }}>72%</strong></div>
              <div>Wind <strong style={{ color: '#0F172A' }}>16 km/h</strong></div>
              <div>Rain Chance <strong style={{ color: '#0F172A' }}>40%</strong></div>
            </div>
          </div>
          <div style={{ background: '#FFF1F2', borderRadius: 8, padding: '6px 10px', fontSize: 10, fontWeight: 700, color: '#991B1B', marginTop: 8, border: '1px solid #FECACA', display: 'flex', alignItems: 'center', gap: 6 }}>
            <CloudRain size={14} color="#DC2626" /> Light rain expected in the <span style={{ color: '#DC2626' }}>evening</span>
          </div>
        </div>

      </div>

      {/* ── ROW 2: 5 KPI METRIC CARDS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14 }}>
        {[
          { icon: <IndianRupee size={16} />, iconBg: '#FFF1F2', iconColor: '#DC2626', label: "Today's Earnings", value: '₹ 8,450', sub: '▲ 18.6% vs yesterday', subColor: '#DC2626' },
          { icon: <ShoppingBag size={16} />, iconBg: '#FFF1F2', iconColor: '#DC2626', label: 'Total Orders', value: '12', sub: '3 pending to pack', subColor: '#64748B' },
          { icon: <Sprout size={16} />, iconBg: '#FFF1F2', iconColor: '#DC2626', label: 'Active Products', value: '24', sub: 'low in stock', subColor: '#D97706' },
          { icon: <Star size={16} fill="#DC2626" color="#DC2626" />, iconBg: '#FFF1F2', iconColor: '#DC2626', label: 'Farm Rating', value: '4.8', sub: 'from 243+ customers', subColor: '#64748B' },
          { icon: <Wallet size={16} />, iconBg: '#FFF1F2', iconColor: '#DC2626', label: 'Pending Payout', value: '₹ 12,600', sub: 'Expected on 25 May', subColor: '#64748B' },
        ].map(kpi => (
          <div key={kpi.label} style={{ background: '#FFFFFF', borderRadius: 16, padding: 16, border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
              <div style={{ width: 34, height: 34, borderRadius: '50%', background: kpi.iconBg, color: kpi.iconColor, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 15 }}>{kpi.icon}</div>
              <span style={{ fontSize: 10, fontWeight: 700, color: '#64748B' }}>{kpi.label}</span>
            </div>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#0F172A', marginBottom: 3, letterSpacing: '-0.02em' }}>{kpi.value}</div>
            <span style={{ fontSize: 10, fontWeight: 700, color: kpi.subColor }}>{kpi.sub}</span>
          </div>
        ))}
      </div>

      {/* ── ROW 3: SALES OVERVIEW + RECENT ORDERS + LOW STOCK ALERT ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.2fr 1fr', gap: 16 }}>
        
        {/* Sales Overview Chart with Y-axis labels */}
        <div style={{ background: '#FFFFFF', borderRadius: 18, padding: '16px 18px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: '#0F172A' }}>Sales Overview (This Week)</span>
            <select style={{ fontSize: 10, fontWeight: 700, background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 6, padding: '3px 6px', outline: 'none', color: '#475569' }}>
              <option>This Week ▾</option>
              <option>This Month</option>
            </select>
          </div>
          {/* Chart with Y-axis */}
          <div style={{ display: 'flex', gap: 4 }}>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: 8, color: '#94A3B8', fontWeight: 700, paddingBottom: 2, height: 150 }}>
              <span>₹20k</span><span>₹15k</span><span>₹10k</span><span>₹5k</span><span>₹0</span>
            </div>
            <div style={{ flex: 1 }}>
              <AreaChart data={earnings} color="#DC2626" height={150} />
            </div>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#94A3B8', marginTop: 6, fontWeight: 700, paddingLeft: 28 }}>
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
          </div>
        </div>

        {/* Recent Orders */}
        <div style={{ background: '#FFFFFF', borderRadius: 18, padding: '16px 18px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: '#0F172A' }}>Recent Orders</span>
            <button onClick={() => go('orders')} style={{ background: 'none', border: 'none', color: '#DC2626', fontWeight: 800, fontSize: 10, cursor: 'pointer' }}>View All</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {[
              { id: '#ORD-250521-0012', name: 'Priya Sharma · 5 items', status: 'New', sBg: '#FFF1F2', sFg: '#DC2626', amount: '₹1,250', time: 'Today, 10:30 AM' },
              { id: '#ORD-250521-0011', name: 'Fresh Basket · 8 items', status: 'Processing', sBg: '#FEF3C7', sFg: '#B45309', amount: '₹2,450', time: 'Today, 09:15 AM' },
              { id: '#ORD-250520-0010', name: 'VeggieMart · 6 items', status: 'Packed', sBg: '#DBEAFE', sFg: '#1D4ED8', amount: '₹1,890', time: 'Yesterday' },
              { id: '#ORD-250520-0009', name: 'Kiran Demo · 3 items', status: 'Shipped', sBg: '#F3E8FF', sFg: '#7E22CE', amount: '₹860', time: 'Yesterday' },
            ].map(o => (
              <div key={o.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid #F1F5F9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: '#FFF1F2', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11 }}>
                    <User size={13} color="#DC2626" />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 11, fontWeight: 800, color: '#0F172A' }}>{o.id}</span>
                      <span style={{ fontSize: 8, fontWeight: 800, background: o.sBg, color: o.sFg, padding: '1px 5px', borderRadius: 4 }}>{o.status}</span>
                    </div>
                    <div style={{ fontSize: 9, color: '#64748B', marginTop: 1 }}>{o.name}</div>
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 11, fontWeight: 900, color: '#0F172A' }}>{o.amount}</div>
                  <div style={{ fontSize: 8, color: '#94A3B8' }}>{o.time}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Low Stock Alert */}
        <div style={{ background: '#FFFFFF', borderRadius: 18, padding: '16px 18px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: '#0F172A' }}>Low Stock Alert</span>
            <button onClick={() => go('inventory')} style={{ background: 'none', border: 'none', color: '#DC2626', fontWeight: 800, fontSize: 10, cursor: 'pointer' }}>View All</button>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { name: 'Tomatoes', left: '8 kg left', pct: 16, barBg: '#DC2626' },
              { name: 'Brinjals', left: '12 kg left', pct: 20, barBg: '#F97316' },
              { name: 'Green Chillies', left: '5 kg left', pct: 10, barBg: '#DC2626' },
              { name: 'Cucumbers', left: '15 kg left', pct: 25, barBg: '#F97316' },
            ].map(i => (
              <div key={i.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: i.barBg }} /> {i.name}
                  </span>
                  <span style={{ fontSize: 9, color: '#64748B', fontWeight: 600 }}>{i.left}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <div style={{ flex: 1, height: 6, background: '#F1F5F9', borderRadius: 99, overflow: 'hidden' }}>
                    <div style={{ width: `${i.pct}%`, height: '100%', background: i.barBg, borderRadius: 99 }} />
                  </div>
                  <span style={{ fontSize: 9, fontWeight: 800, color: '#64748B', minWidth: 24 }}>{i.pct}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* ── ROW 4: TOP SELLING + MARKET TREND + AI ASSISTANT + QUICK ACTIONS ── */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.1fr 1.2fr 1.2fr', gap: 16 }}>
        
        {/* Top Selling Products */}
        <div style={{ background: '#FFFFFF', borderRadius: 18, padding: '16px 18px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: '#0F172A' }}>Top Selling Products</span>
            <span style={{ fontSize: 9, fontWeight: 700, color: '#64748B' }}>This Month ▾</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { rank: 1, name: 'Tomatoes', qty: '235 kg' },
              { rank: 2, name: 'Potatoes', qty: '180 kg' },
              { rank: 3, name: 'Onions', qty: '150 kg' },
            ].map(p => (
              <div key={p.rank} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '5px 0', borderBottom: '1px solid #F8FAFC' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 11, fontWeight: 900, color: '#94A3B8', width: 14 }}>{p.rank}</span>
                  <span style={{ fontSize: 11, fontWeight: 800, color: '#0F172A' }}>{p.name}</span>
                </div>
                <span style={{ fontSize: 11, fontWeight: 900, color: '#DC2626' }}>{p.qty}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Market Price Trend with mini sparklines */}
        <div style={{ background: '#FFFFFF', borderRadius: 18, padding: '16px 18px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: '#0F172A' }}>Market Price Trend</span>
            <span style={{ fontSize: 9, fontWeight: 700, color: '#64748B' }}>Local area Mandi ▾</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { name: 'Tomatoes', price: '₹ 24 /kg', change: '▲ 12%', isUp: true, sparkPts: '0,8 10,6 20,7 30,3 40,5 50,2 60,4', color: '#DC2626' },
              { name: 'Onions', price: '₹ 18 /kg', change: '▲ 5%', isUp: true, sparkPts: '0,6 10,7 20,5 30,4 40,6 50,3 60,5', color: '#DC2626' },
              { name: 'Potatoes', price: '₹ 16 /kg', change: '▼ 3%', isUp: false, sparkPts: '0,3 10,4 20,5 30,7 40,6 50,8 60,7', color: '#DC2626' },
            ].map(m => (
              <div key={m.name} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '4px 0', borderBottom: '1px solid #F8FAFC' }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#0F172A' }}>{m.name}</div>
                  <div style={{ fontSize: 10, color: '#64748B' }}>{m.price}</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  {/* Mini sparkline */}
                  <svg width="50" height="16" viewBox="0 0 60 10">
                    <polyline points={m.sparkPts} fill="none" stroke={m.color} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  <span style={{ fontSize: 9, fontWeight: 800, background: '#FFF1F2', color: '#DC2626', padding: '2px 5px', borderRadius: 4, whiteSpace: 'nowrap' }}>
                    {m.change}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Farm Assistant */}
        <div style={{ background: '#FFFFFF', borderRadius: 18, padding: '16px 18px', border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 6 }}>
                <Bot size={15} color="#DC2626" /> AI Farm Assistant
              </span>
              <button onClick={() => go('cropguard')} style={{ background: 'none', border: 'none', color: '#DC2626', fontSize: 10, fontWeight: 800, cursor: 'pointer' }}>Ask AI</button>
            </div>
            <p style={{ margin: 0, fontSize: 11, color: '#475569', lineHeight: 1.5, background: '#F8FAFC', padding: '10px 12px', borderRadius: 10, border: '1px solid #F1F5F9' }}>
              High demand for tomatoes in Local area this week. Consider increasing supply for better earnings.
            </p>
          </div>
          <button onClick={() => go('cropguard')} style={{ width: '100%', background: '#DC2626', color: '#fff', border: 'none', borderRadius: 8, padding: '9px 14px', fontWeight: 800, fontSize: 11, cursor: 'pointer', marginTop: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, boxShadow: '0 2px 8px rgba(220,38,38,0.25)' }}>
            <Sparkles size={14} color="#fff" /> Ask Anything
          </button>
        </div>

        {/* Quick Actions (6 buttons in 3x2 grid) */}
        <div style={{ background: '#FFFFFF', borderRadius: 18, padding: '16px 18px', border: '1px solid #E2E8F0', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}>
          <span style={{ fontSize: 11, fontWeight: 800, color: '#0F172A', display: 'block', marginBottom: 12 }}>Quick Actions</span>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            {[
              { label: 'Add Product', icon: <PlusCircle size={18} color="#DC2626" />, action: () => go('crops') },
              { label: 'Manage Orders', icon: <ShoppingBag size={18} color="#DC2626" />, action: () => go('orders') },
              { label: 'View Earnings', icon: <TrendingUp size={18} color="#DC2626" />, action: () => go('earnings') },
              { label: 'Inventory', icon: <Package size={18} color="#DC2626" />, action: () => go('inventory') },
              { label: 'Market Prices', icon: <BarChart3 size={18} color="#DC2626" />, action: () => go('mandi') },
              { label: 'Reports', icon: <FileSpreadsheet size={18} color="#DC2626" />, action: () => go('reports') },
            ].map(qa => (
              <button
                key={qa.label}
                onClick={qa.action}
                style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 10, padding: '10px 4px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.15s', outline: 'none', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 4 }}
                onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = '#FFF1F2'; (e.currentTarget as HTMLButtonElement).style.borderColor = '#DC2626'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = '#F8FAFC'; (e.currentTarget as HTMLButtonElement).style.borderColor = '#E2E8F0'; }}
              >
                <div>{qa.icon}</div>
                <div style={{ fontSize: 9, fontWeight: 800, color: '#0F172A' }}>{qa.label}</div>
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* Floating Voice Mic Assistant Button */}
      <button
        onClick={() => go('cropguard')}
        style={{
          position: 'fixed',
          bottom: 24,
          right: 28,
          width: 48,
          height: 48,
          borderRadius: '50%',
          background: '#DC2626',
          color: '#FFFFFF',
          border: 'none',
          boxShadow: '0 6px 20px rgba(220,38,38,0.4)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 20,
          zIndex: 999,
          transition: 'transform 0.2s ease',
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1.1)'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'scale(1)'; }}
        title="Voice AI Assistant"
      >
        <Mic size={20} color="#FFFFFF" />
      </button>

    </div>
  );

  // ── CROP MANAGER ──────────────────────────────────────────────
  if (panel === 'crops') return <CropManagerPage />;

  // ── MY PRODUCTS ───────────────────────────────────────────────
  if (panel === 'myproducts') return <MyProductsPage />;

  // ── CATEGORIES ────────────────────────────────────────────────
  if (panel === 'categories') return <CategoriesPage />;

  // ── ORDERS ────────────────────────────────────────────────────
  if (panel === 'orders') return (
    <div>
      <SH title="Orders Ledger" desc="Accept dispatches, track shipments, and generate invoices." />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {orders.map(o => {
          const sMap = { New: 'amber', Accepted: 'blue', Delivered: 'green', Cancelled: 'rose' } as const;
          return (
            <div key={o.id} style={{ ...card, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <strong style={{ fontSize: 14, fontWeight: 900, color: C.text }}>{o.id}</strong>
                  <Pill text={o.status} color={sMap[o.status] ?? 'green'} />
                </div>
                <p style={{ margin: '0 0 4px', fontSize: 13, color: C.text }}>{o.items}</p>
                <p style={{ margin: 0, fontSize: 11, color: C.muted }}>{o.customer} · {o.shippingPartner} · {o.date}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <strong style={{ fontSize: 22, fontWeight: 900, color: C.text }}>₹{o.total}</strong>
                <button onClick={() => setInvoice(o)} style={{ ...btn('#FFF0F1', C.primary), border: '1px solid #FFD6D8', borderRadius: 10, padding: '8px 14px', fontSize: 12 }}>Invoice</button>
                {o.status === 'New' && <>
                  <button onClick={() => setOrders(p => p.map(x => x.id === o.id ? { ...x, status: 'Accepted' } : x))} style={{ ...btn(C.primary), borderRadius: 10, padding: '8px 16px', fontSize: 12 }}>Accept</button>
                  <button onClick={() => setOrders(p => p.map(x => x.id === o.id ? { ...x, status: 'Cancelled' } : x))} style={{ ...btn('#F1F5F9', '#475569'), borderRadius: 10, padding: '8px 16px', fontSize: 12 }}>Reject</button>
                </>}
              </div>
            </div>
          );
        })}
      </div>
      {invoice && <InvoiceModal order={invoice} name={user?.name ?? 'Farmer'} onClose={() => setInvoice(null)} />}
    </div>
  );

  // ── EARNINGS ──────────────────────────────────────────────────
  if (panel === 'earnings') return <EarningsPage />;

  // ── PAYMENTS ──────────────────────────────────────────────────
  if (panel === 'payments') return <PaymentsPage />;

  // ── PAYOUTS ───────────────────────────────────────────────────
  if (panel === 'payouts') return <PayoutsPage />;

  // ── MANDI ─────────────────────────────────────────────────────
  if (panel === 'mandi') return (
    <div>
      <SH title="Mandi Price Index" desc="Live market prices with 30-day sparkline trend indicators." />
      <div style={{ ...card, padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '14px 20px', background: '#F9FAFB', borderBottom: `1px solid ${C.border}` }}>
          <p style={{ ...label, margin: 0 }}>Local area Regional Market · Live Prices</p>
        </div>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>{['Produce', 'Market Price', '30-Day Trend', 'Change'].map(h => <th key={h} style={th}>{h}</th>)}</tr></thead>
          <tbody>
            {Object.keys(mandiPrices['Local area'] ?? {}).slice(0, 7).map(veg => {
              const price = mandiPrices['Local area'][veg]; const ch = getMandiChange('Local area', veg);
              return <tr key={veg} style={{ transition: 'background 0.15s' }} onMouseEnter={e => (e.currentTarget as HTMLTableRowElement).style.background = '#F9FAFB'} onMouseLeave={e => (e.currentTarget as HTMLTableRowElement).style.background = ''}>
                <td style={td}><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><span style={{ fontSize: 22 }}>{vegMeta[veg]?.emoji}</span><strong style={{ fontWeight: 700, color: C.text }}>{vegMeta[veg]?.name}</strong></div></td>
                <td style={{ ...td, fontWeight: 900, color: C.text }}>₹{price?.toFixed(0)}/{vegMeta[veg]?.unit}</td>
                <td style={td}>{renderSparkline(mandiHistory['Local area'][veg] ?? [], ch)}</td>
                <td style={td}><span style={{ fontWeight: 800, fontSize: 13, color: ch >= 0 ? C.primary : C.red }}>{ch >= 0 ? '▲' : '▼'} {Math.abs(ch).toFixed(1)}%</span></td>
              </tr>;
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  // ── WHOLESALE BIDS ────────────────────────────────────────────
  if (panel === 'bids') return (
    <div>
      <SH title="Wholesale Bids" desc="Negotiate direct contract bids from commercial buyers." />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {bids.map(bid => (
          <div key={bid.id} style={{ ...card, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <strong style={{ fontSize: 15, fontWeight: 900, color: C.text }}>{bid.buyer}</strong>
                <Pill text={bid.status} color={bid.status === 'Pending' ? 'amber' : 'blue'} />
              </div>
              <p style={{ margin: '0 0 4px', fontSize: 13, color: C.text }}>{bid.item} · <strong>{bid.qty} kg</strong></p>
              <p style={{ margin: 0, fontSize: 11, color: C.muted }}>Offered: <strong style={{ color: C.amber }}>₹{bid.bidPrice}/kg</strong> · Market rate: ₹{bid.marketPrice}/kg</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {bid.status !== 'Counter Offered' ? (
                <>
                  <input type="number" placeholder="Counter ₹/kg" value={counters[bid.id] ?? ''} onChange={e => setCounters(p => ({ ...p, [bid.id]: e.target.value }))} style={{ ...inp, width: 130 }} />
                  <button onClick={() => { const v = counters[bid.id]; if (!v) return; setBids(p => p.map(b => b.id === bid.id ? { ...b, bidPrice: parseFloat(v), status: 'Counter Offered' } : b)); alert('Counter offer sent!'); }} style={{ ...btn(C.primary), borderRadius: 12, padding: '10px 18px' }}>Submit</button>
                </>
              ) : <Pill text={`Offered: ₹${bid.bidPrice}/kg`} color="green" />}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ── INVENTORY ─────────────────────────────────────────────────
  if (panel === 'inventory') return <InventoryPage />;

  // ── REVIEWS ───────────────────────────────────────────────────
  if (panel === 'reviews') return (
    <div>
      <SH title="Customer Reviews" desc="Respond to buyer feedback and manage your reputation." />
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {reviews.map(rev => (
          <div key={rev.id} style={card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 42, height: 42, borderRadius: '50%', background: `linear-gradient(135deg, ${C.primary}, ${C.primary2})`, color: '#fff', fontWeight: 900, fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{rev.customer[0]}</div>
                <div><p style={{ margin: 0, fontWeight: 900, fontSize: 14, color: C.text }}>{rev.customer}</p><p style={{ margin: '2px 0 0', fontSize: 11, color: C.muted }}>{rev.date}</p></div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} fill={i < rev.rating ? '#FBBF24' : 'none'} color={i < rev.rating ? '#FBBF24' : '#E5E7EB'} />)}</div>
            </div>
            <p style={{ margin: '0 0 16px', fontSize: 13, color: '#374151', fontStyle: 'italic', lineHeight: 1.6 }}>"{rev.text}"</p>
            {rev.reply ? (
              <div style={{ background: '#F0FDF4', borderLeft: `4px solid ${C.primary}`, borderRadius: '0 12px 12px 0', padding: '12px 16px' }}>
                <p style={{ ...label, marginBottom: 4, color: C.primary }}>Your Reply</p>
                <p style={{ margin: 0, fontSize: 13, color: C.text }}>"{rev.reply}"</p>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: 10 }}>
                <input type="text" placeholder="Write a thoughtful reply..." value={replies[rev.id] ?? ''} onChange={e => setReplies(p => ({ ...p, [rev.id]: e.target.value }))} style={{ ...inp, flex: 1 }} />
                <button onClick={() => { const t = replies[rev.id]; if (!t) return; setReviews(p => p.map(r => r.id === rev.id ? { ...r, reply: t } : r)); setReplies(p => ({ ...p, [rev.id]: '' })); }} style={{ ...btn(C.primary), borderRadius: 12, padding: '10px 18px', whiteSpace: 'nowrap' }}>Reply</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  // ── MESSAGES ──────────────────────────────────────────────────
  if (panel === 'messages') return (
    <div>
      <SH title="Inbox Messages" desc="Chat with customers, buyers, and support." />
      <div style={{ ...card, padding: 0, overflow: 'hidden', display: 'flex', height: 460 }}>
        <div style={{ width: 160, flexShrink: 0, borderRight: `1px solid ${C.border}`, background: '#F9FAFB', padding: 12, display: 'flex', flexDirection: 'column', gap: 4 }}>
          {(['customer', 'business', 'support'] as const).map(ch => (
            <button key={ch} onClick={() => setChatTab(ch)} style={{ ...btn(chatTab === ch ? C.primary : 'transparent', chatTab === ch ? '#fff' : C.muted), padding: '11px 12px', borderRadius: 10, textAlign: 'left', border: 'none' }}>
              {ch === 'customer' ? 'Customers' : ch === 'business' ? 'Wholesale' : 'Support'}
            </button>
          ))}
        </div>
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ flex: 1, overflowY: 'auto', padding: 20, display: 'flex', flexDirection: 'column', gap: 12 }}>
            {chats[chatTab]?.map((m, i) => {
              const self = m.sender === 'farmer';
              return (
                <div key={i} style={{ display: 'flex', justifyContent: self ? 'flex-end' : 'flex-start' }}>
                  <div style={{ maxWidth: '70%', padding: '10px 16px', borderRadius: self ? '18px 18px 4px 18px' : '18px 18px 18px 4px', background: self ? C.primary : '#F1F5F9', color: self ? '#fff' : C.text, fontSize: 13, lineHeight: 1.5 }}>
                    <p style={{ margin: 0 }}>{m.text}</p>
                    <span style={{ fontSize: 10, color: self ? 'rgba(255,255,255,0.6)' : C.muted, display: 'block', marginTop: 4, textAlign: self ? 'right' : 'left' }}>{m.time}</span>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ padding: '14px 16px', borderTop: `1px solid ${C.border}`, display: 'flex', gap: 10 }}>
            <input type="text" value={msgIn} onChange={e => setMsgIn(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && msgIn.trim()) { setChats(p => ({ ...p, [chatTab]: [...p[chatTab], { sender: 'farmer', text: msgIn, time: 'Just now' }] })); setMsgIn(''); } }} placeholder="Type and press Enter…" style={{ ...inp }} />
            <button onClick={() => { if (!msgIn.trim()) return; setChats(p => ({ ...p, [chatTab]: [...p[chatTab], { sender: 'farmer', text: msgIn, time: 'Just now' }] })); setMsgIn(''); }} style={{ ...btn(C.primary), borderRadius: 12, padding: '10px 18px', whiteSpace: 'nowrap' }}>Send</button>
          </div>
        </div>
      </div>
    </div>
  );

  // ── DELIVERY ──────────────────────────────────────────────────
  if (panel === 'delivery') return (
    <div>
      <SH title="Delivery Hub" desc="Manage logistics partners and shipping rates." />
      <div style={grid2}>
        {[{ name: 'Shadowfax Express', avg: '20 min avg pickup', icon: <Truck size={24} color={C.primary} /> }, { name: 'Delhivery Regional', avg: '45 min avg pickup', icon: <Truck size={24} color={C.blue} /> }].map(c => (
          <div key={c.name} style={{ ...card, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}><div>{c.icon}</div><div><p style={{ margin: 0, fontWeight: 900, fontSize: 15, color: C.text }}>{c.name}</p><p style={{ margin: '4px 0 0', fontSize: 12, color: C.muted }}>{c.avg}</p></div></div>
            <Pill text="Active" color="green" />
          </div>
        ))}
        <div style={card}><p style={{ ...label, marginBottom: 14 }}>Flat Shipping Rate</p><div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span style={{ fontSize: 14, color: C.muted, fontWeight: 500 }}>Regional delivery</span><span style={{ fontSize: 28, fontWeight: 900, color: C.primary }}>₹30</span></div></div>
      </div>
    </div>
  );

  // ── ANALYTICS ─────────────────────────────────────────────────
  if (panel === 'analytics') return <AnalyticsPage />;

  // ── REPORTS ───────────────────────────────────────────────────
  if (panel === 'reports') return <ReportsPage />;

  // ── DOCUMENTS ─────────────────────────────────────────────────
  if (panel === 'docs') return (
    <div>
      <SH title="Verification Documents" desc="Track compliance documents and verification progress." />
      <div style={{ ...card, marginBottom: 16 }}><div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}><strong style={{ fontSize: 15, fontWeight: 900, color: C.text }}>Overall Verification</strong><span style={{ fontWeight: 800, color: C.primary }}>90%</span></div><ProgressBar pct={90} /></div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {[{ n: 'PAN Card Registration', s: 'Verified', i: <FileText size={18} /> }, { n: 'FSSAI Food License', s: 'Verified', i: <Building size={18} /> }, { n: 'Organic NPOP Certificate', s: 'In Review', i: <Leaf size={18} /> }, { n: 'Farm Land Ownership Proof', s: 'Pending', i: <MapPin size={18} /> }].map(d => (
          <div key={d.n} style={{ ...card, display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><div>{d.i}</div><span style={{ fontSize: 14, fontWeight: 600, color: C.text }}>{d.n}</span></div>
            <Pill text={d.s} color={d.s === 'Verified' ? 'green' : d.s === 'In Review' ? 'amber' : 'rose'} />
          </div>
        ))}
      </div>
    </div>
  );

  // ── SETTINGS ──────────────────────────────────────────────────
  if (panel === 'settings') return (
    <div>
      <SH title="Profile Settings" desc="Update farm details, bank account, and payout preferences." />
      <div style={{ ...card, maxWidth: 580 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {[{ l: 'Farm Name', v: 'Green Valley Organic Farms' }, { l: 'Location', v: 'Local area, Maharashtra' }, { l: 'IFSC Code', v: 'SBIN0010342' }, { l: 'UPI ID', v: 'farmer@upi' }].map(f => (
            <div key={f.l}><label style={{ ...label, display: 'block', marginBottom: 8 }}>{f.l}</label><input type="text" defaultValue={f.v} style={inp} /></div>
          ))}
          <div style={{ gridColumn: 'span 2' }}><label style={{ ...label, display: 'block', marginBottom: 8 }}>Bank Account Number</label><input type="password" disabled defaultValue="" style={{ ...inp, background: '#F9FAFB' }} /></div>
        </div>
        <button onClick={() => alert('Profile saved!')} style={{ ...btn(C.primary), marginTop: 24, padding: '13px 28px', borderRadius: 14, fontWeight: 800 }}>Save Changes →</button>
      </div>
    </div>
  );

  // ── SUPPORT ───────────────────────────────────────────────────
  if (panel === 'support') return (
    <div>
      <SH title="Priority Support" desc="Raise tickets and get help within 2 hours." />
      <div style={{ ...card, maxWidth: 620 }}>
        <p style={{ ...label, marginBottom: 14 }}>Open a Ticket</p>
        <div style={{ display: 'flex', gap: 10, marginBottom: 28 }}>
          <input type="text" value={ticketSub} onChange={e => setTicketSub(e.target.value)} placeholder="Describe your issue briefly..." style={{ ...inp, flex: 1 }} />
          <button onClick={() => { if (!ticketSub.trim()) return; setTickets(p => [...p, { id: '#T-' + Math.floor(1000 + Math.random() * 9000), subject: ticketSub, status: 'Open' }]); setTicketSub(''); alert('Ticket raised!'); }} style={{ ...btn(C.primary), borderRadius: 12, padding: '10px 18px', whiteSpace: 'nowrap' }}>Raise Ticket</button>
        </div>
        <p style={{ ...label, marginBottom: 14 }}>Your Tickets</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {tickets.map(tk => (
            <div key={tk.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 18px', background: '#F9FAFB', border: `1px solid ${C.border}`, borderRadius: 14 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}><strong style={{ fontSize: 13, fontWeight: 900, color: C.text }}>{tk.id}</strong><span style={{ fontSize: 13, color: C.muted }}>{tk.subject}</span></div>
              <Pill text={tk.status} color="green" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ── CROP GUARD (AI DIAGNOSTICS) ────────────────────────────────
  if (panel === 'cropguard') return (
    <div>
      <SH title="AI Crop Guard" desc="Simulate scanning crop leaves using AI computer vision to diagnose diseases." />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        
        {/* Left Side: Mock Leaf Templates Scanner */}
        <div style={card}>
          <p style={{ ...label, marginBottom: 12 }}>Select a leaf template to scan</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { id: 'healthy', name: 'Healthy Tomato Leaf (Control)', status: 'Control' },
              { id: 'blight', name: 'Tomato Early Blight Spot', status: 'Warning' },
              { id: 'rust', name: 'Onion Foliage Rust Spot', status: 'Warning' },
            ].map(l => (
              <button
                key={l.id}
                onClick={() => {
                  setScanning(true);
                  setLeafStatus(null);
                  setTimeout(() => {
                    setScanning(false);
                    setLeafStatus(l.id as any);
                  }, 1200);
                }}
                style={{ ...btn('#F8FAFC', 'var(--gray-800)'), border: '1px solid var(--gray-200)', textAlign: 'left', padding: '14px 18px', borderRadius: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              >
                <span>{l.name}</span>
                <span style={{ fontSize: 10, background: l.status === 'Control' ? '#D1FAE5' : '#FEE2E2', color: l.status === 'Control' ? 'var(--primary)' : '#EF4444', padding: '2px 6px', borderRadius: 6, fontWeight: 800 }}>{l.status}</span>
              </button>
            ))}
          </div>

          {/* Scanner animation preview */}
          {scanning && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, marginTop: 24, padding: 20, background: 'var(--gray-50)', borderRadius: 16 }}>
              <RefreshCw size={24} className="animate-spin" color={C.primary} />
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--gray-600)' }}>Analyzing leaf cellular structures...</span>
            </div>
          )}
        </div>

        {/* Right Side: Scan Results Dashboard */}
        <div style={card}>
          <p style={{ ...label, marginBottom: 12 }}>Diagnostic Analysis Report</p>
          {leafStatus === 'healthy' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ background: '#D1FAE5', color: 'var(--primary)', padding: '12px 16px', borderRadius: 12, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={16} /> Healthy Specimen Detected
              </div>
              <p style={{ fontSize: 13, color: 'var(--gray-600)', margin: 0, lineHeight: 1.5 }}>Analysis shows optimal chlorophyll density (84%) and water retention. No fungal, viral, or bacterial spores detected. Continue normal crop management cycles.</p>
            </div>
          )}
          {leafStatus === 'blight' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ background: '#FEE2E2', color: '#EF4444', padding: '12px 16px', borderRadius: 12, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertTriangle size={16} /> Early Fungal Blight (Alternaria solani)
              </div>
              <div>
                <p style={{ ...label, margin: '0 0 6px' }}>Severity Index</p>
                <ProgressBar pct={68} color="#EF4444" />
              </div>
              <div>
                <p style={{ ...label, margin: '0 0 4px' }}>Agronomy Recommendation</p>
                <p style={{ fontSize: 13, color: 'var(--gray-600)', margin: 0, lineHeight: 1.5 }}>
                  1. Spray organic Copper Oxychloride at sunrise.<br />
                  2. Prune and burn lower foliage below 12 inches to prevent splash dispersal.<br />
                  3. Transition irrigation to ground drip instead of overhead sprinklers.
                </p>
              </div>
            </div>
          )}
          {leafStatus === 'rust' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ background: '#FEF3C7', color: '#D97706', padding: '12px 16px', borderRadius: 12, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8 }}>
                <AlertTriangle size={16} /> Foliage Rust Puccinia (Allii)
              </div>
              <div>
                <p style={{ ...label, margin: '0 0 6px' }}>Severity Index</p>
                <ProgressBar pct={45} color="#D97706" />
              </div>
              <div>
                <p style={{ ...label, margin: '0 0 4px' }}>Agronomy Recommendation</p>
                <p style={{ fontSize: 13, color: 'var(--gray-600)', margin: 0, lineHeight: 1.5 }}>
                  1. Apply 0.5% neem oil solution directly to leaf spots twice weekly.<br />
                  2. Ensure soil has proper potassium drainage.<br />
                  3. Eradicate weed hosts from surrounding buffer zones.
                </p>
              </div>
            </div>
          )}
          {!leafStatus && !scanning && (
            <div style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gray-400)', fontSize: 13 }}>
              Select a leaf template on the left to initiate AI diagnostic scanning.
            </div>
          )}
        </div>

      </div>
    </div>
  );

  // ── IOT TELEMETRY CONSOLE ──────────────────────────────────────
  if (panel === 'telemetry') return (
    <div>
      <SH title="IoT Telemetry Console" desc="Monitor live agricultural sensors and control irrigation actuators." />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24, marginBottom: 28 }}>
        
        {/* Sensor 1: Soil Moisture */}
        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Droplets size={22} color={C.primary} />
            <span style={{ fontSize: 10, background: moisture < 45 ? '#FEE2E2' : '#D1FAE5', color: moisture < 45 ? '#EF4444' : 'var(--primary)', padding: '2px 6px', borderRadius: 6, fontWeight: 800 }}>
              {moisture < 45 ? 'DRY ALERT' : 'OPTIMAL'}
            </span>
          </div>
          <p style={{ ...label, marginBottom: 4 }}>Soil Moisture</p>
          <strong style={{ fontSize: 32, fontWeight: 900, color: C.text }}>{moisture}%</strong>
          <p style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>Target range: 45% - 60%</p>
        </div>

        {/* Sensor 2: Temperature */}
        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <Thermometer size={22} color={C.blue} />
            <span style={{ fontSize: 10, background: '#D1FAE5', color: 'var(--primary)', padding: '2px 6px', borderRadius: 6, fontWeight: 800 }}>NORMAL</span>
          </div>
          <p style={{ ...label, marginBottom: 4 }}>Ambient Temperature</p>
          <strong style={{ fontSize: 32, fontWeight: 900, color: C.text }}>29.4°C</strong>
          <p style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>Local area Station Sensor Node</p>
        </div>

        {/* Sensor 3: pH Balance */}
        <div style={card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <FlaskConical size={22} color={C.amber} />
            <span style={{ fontSize: 10, background: '#D1FAE5', color: 'var(--primary)', padding: '2px 6px', borderRadius: 6, fontWeight: 800 }}>STABLE</span>
          </div>
          <p style={{ ...label, marginBottom: 4 }}>Soil acidity level</p>
          <strong style={{ fontSize: 32, fontWeight: 900, color: C.text }}>6.4 pH</strong>
          <p style={{ fontSize: 11, color: C.muted, marginTop: 4 }}>Slightly acidic (perfect for onions)</p>
        </div>
      </div>

      {/* Actuator control board */}
      <div style={{ ...card, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: sprinklerOn ? '#FFF0F1' : C.surface, border: sprinklerOn ? '1px solid #FFD6D8' : `1px solid ${C.border}` }}>
        <div>
          <h4 style={{ margin: 0, fontSize: 15, fontWeight: 900, color: C.text }}>Soleno Valve Actuator #B1 (Drip Irrigation)</h4>
          <p style={{ margin: '4px 0 0', fontSize: 12, color: C.muted }}>Trigger automated field water valves in Local area Plot A.</p>
        </div>
        <button
          onClick={() => setSprinklerOn(!sprinklerOn)}
          style={{ ...btn(sprinklerOn ? 'var(--primary)' : 'var(--gray-800)'), padding: '12px 28px', borderRadius: 14, display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <Power size={14} /> {sprinklerOn ? 'Turn Off Valves' : 'Open Water Valves'}
        </button>
      </div>
    </div>
  );

  // ── P2P MICRO-FUNDING CAMPAIGNS ────────────────────────────────
  if (panel === 'funding') return (
    <div>
      <SH title="P2P Micro-Funding Ledger" desc="Request direct funding campaigns from consumers or manage contributions." />
      
      {/* Create New Funding Request Form */}
      <div style={{ ...card, marginBottom: 28, background: 'var(--gray-50)' }}>
        <p style={{ ...label, marginBottom: 14 }}>Create New P2P Funding Campaign</p>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 14, alignItems: 'flex-end' }}>
          <Field label="Equipment / Capital Project Name" value={fundTitle} onChange={setFundTitle} placeholder="e.g. Solar Water Pump Installation" />
          <Field label="Required Goal (₹)" value={fundGoal} onChange={setFundGoal} placeholder="₹ Amount" type="number" />
          <button
            onClick={() => {
              if (!fundTitle || !fundGoal) return alert('Fill in all fields!');
              setFundingCampaigns(p => [
                ...p,
                { id: Date.now(), title: fundTitle, goal: parseFloat(fundGoal), funded: 0, status: 'Open', backers: 0 }
              ]);
              setFundTitle('');
              setFundGoal('');
              alert('P2P Funding Campaign launched successfully on the consumer portal!');
            }}
            style={{ ...btn(C.primary), borderRadius: 12, padding: '12px 0', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
          >
            <Send size={14} /> Launch Campaign
          </button>
        </div>
      </div>

      {/* Campaigns list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {fundingCampaigns.map(c => {
          const pct = Math.min(100, Math.round((c.funded / c.goal) * 100));
          return (
            <div key={c.id} style={{ ...card, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ flex: 1, marginRight: 24 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                  <strong style={{ fontSize: 14, fontWeight: 900, color: C.text }}>{c.title}</strong>
                  <span style={{ fontSize: 9, background: c.status === 'Funded' ? '#D1FAE5' : '#FEF3C7', color: c.status === 'Funded' ? 'var(--primary)' : '#D97706', padding: '2px 6px', borderRadius: 6, fontWeight: 800 }}>{c.status}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: C.muted, marginBottom: 6 }}>
                  <span>₹{c.funded.toLocaleString()} funded of ₹{c.goal.toLocaleString()}</span>
                  <span>{pct}% complete</span>
                </div>
                <ProgressBar pct={pct} color={c.status === 'Funded' ? 'var(--primary)' : '#D97706'} />
              </div>
              <div style={{ textAlign: 'right', flexShrink: 0 }}>
                <p style={{ margin: 0, fontSize: 16, fontWeight: 900, color: C.text }}>{c.backers} Backers</p>
                <p style={{ ...label, margin: '2px 0 0' }}>Community Funded</p>
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );

  if (panel === 'messages') return (
    <div>
      <SH title="Farmer Inbox" desc="Communicate in real-time with customer leads looking for produce recommendations and orders." />
      <FarmerInbox farmerName={user?.name || "Farmer"} />
    </div>
  );

  return null;
});

// ─── BECOME A FARMER LANDING ─────────────────────────────────────
const BecomeFarmer = memo(({ user, onRequireAuth, onUpdateUserRole, onGoToShop, setWizardLoc, setWizardFarmName, farmName }: {
  user: FarmerDashboardProps['user']; onRequireAuth: () => void; onUpdateUserRole: (r: 'customer'|'farmer') => void;
  onGoToShop: () => void; setWizardLoc: (s: string) => void; setWizardFarmName: (s: string) => void; farmName: string;
}) => {
  const [reg, setReg] = useState(false);
  const [step, setStep] = useState(1);
  const [farmerNameInput, setFarmerNameInput] = useState(user?.name || '');
  const [loc, setLoc] = useState(''); 
  const [addressInput, setAddressInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [categoryInput, setCategoryInput] = useState('Organic Vegetables & Fruits');
  const [pan, setPan] = useState(''); 
  const [aadhaar, setAadhaar] = useState('');
  const [fssai, setFssai] = useState(''); 
  const [bankAc, setBankAc] = useState(''); 
  const [ifsc, setIfsc] = useState(''); 
  const [upi, setUpi] = useState('');

  const complete = useCallback(() => {
    if (!farmName || !loc) return alert('Farm Name and Location required.');
    if (!phoneInput) return alert('Phone Number is required.');
    if (!aadhaar || !pan) return alert('Aadhaar and PAN required for verification.');
    if (!bankAc || !ifsc) return alert('Bank details required for payouts.');
    
    const farmerData = {
      farmName,
      farmerName: farmerNameInput || user?.name || 'Farmer',
      location: loc,
      address: addressInput,
      phone: phoneInput,
      category: categoryInput,
      aadhaar,
      pan,
      fssai,
      bankAc,
      ifsc,
      upi
    };
    localStorage.setItem(`f2u_farmer_profile_${user?.email || 'guest'}`, JSON.stringify(farmerData));
    setWizardFarmName(farmName); 
    setWizardLoc(loc); 
    onUpdateUserRole('farmer');
  }, [farmName, loc, phoneInput, aadhaar, pan, bankAc, ifsc, setWizardFarmName, setWizardLoc, onUpdateUserRole, farmerNameInput, user, addressInput, categoryInput, fssai, upi]);

  if (reg) return (
    <div style={{ minHeight: '100vh', background: '#F6FAF7', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div style={{ background: '#fff', borderRadius: 28, padding: 44, maxWidth: 520, width: '100%', boxShadow: '0 8px 40px rgba(0,0,0,0.10)', border: `1px solid ${C.border}` }}>
        <div style={{ textAlign: 'center', marginBottom: 32, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: 56, height: 56, borderRadius: 20, background: '#DCFCE7', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
            <Truck size={30} color={C.primary} />
          </div>
          <h2 style={{ margin: '0 0 6px', fontWeight: 900, fontSize: 22, color: C.text }}>Partner Grower Registration</h2>
          <p style={{ margin: 0, fontSize: 13, color: C.muted }}>Create your farm profile to launch your direct seller hub.</p>
        </div>
        {/* Step indicator */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 32 }}>
          {['Farm Profile', 'ID Docs', 'Bank Setup'].map((s, i) => (
            <React.Fragment key={s}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                <div style={{ width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 900, background: step >= i + 1 ? C.primary : '#F1F5F9', color: step >= i + 1 ? '#fff' : '#94A3B8', transition: 'all 0.3s' }}>{step > i + 1 ? <Check size={14} /> : i + 1}</div>
                <span style={{ fontSize: 12, fontWeight: 700, color: step >= i + 1 ? C.text : '#94A3B8' }}>{s}</span>
              </div>
              {i < 2 && <div style={{ flex: 1, height: 2, margin: '0 10px', background: step > i + 1 ? C.primary : '#E2E8F0', transition: 'background 0.3s' }} />}
            </React.Fragment>
          ))}
        </div>
        {step === 1 && <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h3 style={{ margin: '0 0 4px', fontWeight: 900, fontSize: 16, color: C.text }}>Step 1: Farm & Personal Details</h3>
          <Field label="Farmer Full Name" value={farmerNameInput} onChange={setFarmerNameInput} placeholder="e.g. Ramesh Demo" />
          <Field label="Farm Name" value={farmName} onChange={setWizardFarmName} placeholder="e.g. Green Valley Organic Farms" />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Field label="City / Region" value={loc} onChange={setLoc} placeholder="e.g. Local area" />
            <Field label="Phone Number" value={phoneInput} onChange={setPhoneInput} placeholder="" />
          </div>
          <Field label="Full Farm Address" value={addressInput} onChange={setAddressInput} placeholder="Plot No. 42, Village Khed, Local area District" />
          <div>
            <label style={{ ...label, display: 'block', marginBottom: 6 }}>Produce Category</label>
            <select value={categoryInput} onChange={e => setCategoryInput(e.target.value)} style={{ ...inp, cursor: 'pointer' }}>
              <option value="Organic Vegetables & Fruits">Organic Vegetables & Fruits</option>
              <option value="Dairy & Fresh Milk">Dairy & Fresh Milk</option>
              <option value="Eggs & Poultry">Eggs & Poultry</option>
              <option value="Spices & Exotic Herbs">Spices & Exotic Herbs</option>
              <option value="Grains & Pulses">Grains & Pulses</option>
            </select>
          </div>
          <button onClick={() => {
            if (!farmName || !loc || !phoneInput) return alert('Please enter Farm Name, Location, and Phone Number.');
            setStep(2);
          }} style={{ ...btn(C.primary), width: '100%', padding: '14px 20px', borderRadius: 14, marginTop: 6, fontWeight: 800 }}>Continue to ID Documents →</button>
        </div>}
        {step === 2 && <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h3 style={{ margin: '0 0 4px', fontWeight: 900, fontSize: 16, color: C.text }}>Step 2: ID & Verification</h3>
          <Field label="Aadhaar Number (12 digits)" value={aadhaar} onChange={setAadhaar} placeholder="XXXX XXXX XXXX" />
          <Field label="PAN Card" value={pan} onChange={setPan} placeholder="ABCDE1234F" />
          <Field label="FSSAI License (Optional)" value={fssai} onChange={setFssai} placeholder="14-digit FSSAI number" />
          <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
            <button onClick={() => setStep(1)} style={{ flex: 1, ...btn('#F1F5F9', '#475569'), padding: '13px 20px', borderRadius: 14 }}>← Back</button>
            <button onClick={() => {
              if (!aadhaar || !pan) return alert('Aadhaar and PAN required for verification.');
              setStep(3);
            }} style={{ flex: 1, ...btn(C.primary), padding: '13px 20px', borderRadius: 14, fontWeight: 800 }}>Next: Bank Setup →</button>
          </div>
        </div>}
        {step === 3 && <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <h3 style={{ margin: '0 0 4px', fontWeight: 900, fontSize: 16, color: C.text }}>Step 3: Payouts & Settlement</h3>
          <Field label="Bank Account Number" value={bankAc} onChange={setBankAc} placeholder="Enter account number" />
          <Field label="IFSC Code" value={ifsc} onChange={setIfsc} placeholder="e.g. SBIN0010342" />
          <Field label="UPI ID (for fast daily payouts)" value={upi} onChange={setUpi} placeholder="yourname@upi" />
          <div style={{ display: 'flex', gap: 10, marginTop: 6 }}>
            <button onClick={() => setStep(2)} style={{ flex: 1, ...btn('#F1F5F9', '#475569'), padding: '13px 20px', borderRadius: 14 }}>← Back</button>
            <button onClick={complete} style={{ flex: 1, ...btn(C.primary), padding: '13px 20px', borderRadius: 14, fontWeight: 800 }}>Complete Registration</button>
          </div>
        </div>}
      </div>
    </div>
  );

  // Landing page
  return (
    <div style={{ background: '#F6FAF7', minHeight: '100vh' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '80px 32px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>
        <div>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#DCFCE7', border: '1px solid #BBF7D0', borderRadius: 99, padding: '6px 16px', marginBottom: 28 }}>
            <Sprout size={14} color={C.primary} />
            <span style={{ fontSize: 11, fontWeight: 800, color: C.primary, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Farm2U Grower Network</span>
          </div>
          <h1 style={{ margin: '0 0 20px', fontSize: 64, fontWeight: 900, color: C.dark, lineHeight: 1.0, letterSpacing: '-0.02em' }}>Sell Direct.<br /><span style={{ color: C.primary }}>Earn More.</span></h1>
          <p style={{ margin: '0 0 36px', fontSize: 17, color: C.muted, lineHeight: 1.7, fontWeight: 500, maxWidth: 460 }}>Join <strong style={{ color: C.text }}>12,500+</strong> verified growers who bypass middlemen, negotiate wholesale contracts, and receive instant daily payouts.</p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, marginBottom: 44 }}>
            {[{ i: <DollarSign size={20} color={C.primary} />, t: 'Zero Commission Pricing', d: 'Set your own prices using live mandi data. Keep 100% of your margins.' }, { i: <Truck size={20} color={C.primary} />, t: 'Integrated Logistics', d: 'Ship via Shadowfax and Delhivery with one-click label printing.' }, { i: <Building2 size={20} color={C.primary} />, t: 'Wholesale Contracts', d: 'Receive direct bid requests from hotels, restaurants, and retail chains.' }].map(b => (
              <div key={b.t} style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
                <div style={{ width: 48, height: 48, borderRadius: 16, background: '#DCFCE7', border: '1px solid #BBF7D0', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{b.i}</div>
                <div><p style={{ margin: '0 0 4px', fontWeight: 900, fontSize: 15, color: C.text }}>{b.t}</p><p style={{ margin: 0, fontSize: 13, color: C.muted, lineHeight: 1.6 }}>{b.d}</p></div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button onClick={() => { if (!user) { onRequireAuth(); } else { setReg(true); } }} style={{ ...btn(C.primary), padding: '15px 32px', borderRadius: 16, fontSize: 15, fontWeight: 800, boxShadow: `0 6px 24px ${C.primary}40` }}>Register as a Partner →</button>
            <button onClick={onRequireAuth} style={{ ...btn('#fff', C.primary), padding: '15px 28px', borderRadius: 16, fontSize: 15, border: `2px solid ${C.border}` }}>Farmer Login</button>
            <button onClick={onGoToShop} style={{ background: 'none', border: 'none', fontSize: 14, color: C.muted, cursor: 'pointer', fontWeight: 600, padding: '0 8px' }}>← Back to Shop</button>
          </div>
        </div>

        {/* Mockup dashboard card */}
        <div style={{ position: 'relative' }}>
          <div style={{ position: 'absolute', inset: -16, borderRadius: 32, background: C.primary, opacity: 0.08, filter: 'blur(40px)' }} />
          <div style={{ position: 'relative', ...card, borderRadius: 28, padding: 36, boxShadow: '0 20px 60px rgba(0,0,0,0.12)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
              <div><p style={{ ...label, marginBottom: 6 }}>Active Revenue</p><p style={{ margin: 0, fontSize: 42, fontWeight: 900, color: C.primary }}>₹84,200</p></div>
              <Pill text="+14.8%" color="green" />
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, height: 90, marginBottom: 20 }}>
              {[35, 60, 48, 85, 62, 100, 78].map((h, i) => (
                <div key={i} style={{ flex: 1, borderRadius: '8px 8px 0 0', height: `${h}%`, background: i === 5 ? C.primary : '#DCFCE7', transition: 'background 0.2s' }} />
              ))}
            </div>
            <p style={{ ...label, textAlign: 'center', marginBottom: 24 }}>Weekly Sales Volume</p>
            <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 22, display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', textAlign: 'center', gap: 12 }}>
              {[['245', 'Orders'], ['4.9', 'Rating'], ['12.5k', 'Visitors']].map(([v, l]) => (
                <div key={l}><p style={{ margin: '0 0 4px', fontWeight: 900, fontSize: 17, color: C.text }}>{v}</p><p style={{ ...label, margin: 0 }}>{l}</p></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

// ─── MAIN EXPORT ─────────────────────────────────────────────────
export default function FarmerDashboard({
  user, onRequireAuth, onAddProduce, mandiPrices, mandiHistory,
  vegMeta, getMandiChange, renderSparkline, onUpdateUserRole, onGoToShop,
  crops: propCrops, setCrops: propSetCrops,
  inventory: propInventory, setInventory: propSetInventory,
  orders: propOrders, setOrders: propSetOrders, onLogout
}: FarmerDashboardProps) {
  const [active, setActive] = useState('overview');
  const go = setActive;
  const [farmName, setFarmName] = useState('');
  const [wizardLoc, setWizardLoc] = useState('');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      return localStorage.getItem('f2u_farmer_sidebar_collapsed') === 'true';
    } catch {
      return false;
    }
  });
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  useEffect(() => {
    const handleResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const isMobile = windowWidth < 768;
  const isTablet = windowWidth >= 768 && windowWidth < 1024;
  const isCollapsed = isMobile ? sidebarCollapsed : (isTablet ? true : sidebarCollapsed);

  const toggleSidebar = () => {
    setSidebarCollapsed(prev => {
      const next = !prev;
      try {
        localStorage.setItem('f2u_farmer_sidebar_collapsed', next ? 'true' : 'false');
      } catch {}
      return next;
    });
  };
  const [hasFarmerProfile, setHasFarmerProfile] = useState<boolean>(() => {
    if (!user) return false;
    try {
      const saved = localStorage.getItem(`f2u_farmer_profile_${user.email}`);
      if (saved) return true;
    } catch {}
    return user.role === 'farmer';
  });

  useEffect(() => {
    if (!user) {
      setHasFarmerProfile(false);
      return;
    }

    // 1. Check local storage
    try {
      const saved = localStorage.getItem(`f2u_farmer_profile_${user.email}`);
      if (saved) {
        setHasFarmerProfile(true);
        if (user.role !== 'farmer') {
          onUpdateUserRole('farmer');
        }
        const parsed = JSON.parse(saved);
        if (parsed.farmName && !farmName) {
          setFarmName(parsed.farmName);
        }
        return;
      }
    } catch {}

    // 2. Check user role directly
    if (user.role === 'farmer') {
      setHasFarmerProfile(true);
      const nameMap: Record<string, string> = {
        "Demo Grower": "Demo Red Earth Farm",
        "Demo Grower": "Demo Happy Hens Farm",
        "Demo Grower": "Orchard Farm",
        "Demo Grower": "Demo Sunshine Farms",
        "Demo Grower": "Dairy Farm",
        "Demo Grower": "Mango Orchard"
      };
      const foundFarmName = nameMap[user.name];
      if (foundFarmName && !farmName) {
        setFarmName(foundFarmName);
      }
      return;
    }

    // 3. Query Supabase
    const checkRemoteFarmer = async () => {
      const supabaseClient = supabase;
      if (!supabaseClient) return;
      try {
        const { data: sessionData } = await supabaseClient.auth.getSession();
        if (sessionData?.session?.user) {
          const { data: remoteFarmer } = await supabaseClient
            .from('farmers')
            .select('id, farm_name')
            .eq('user_id', sessionData.session.user.id)
            .maybeSingle();

          if (remoteFarmer) {
            setHasFarmerProfile(true);
            onUpdateUserRole('farmer');
            if (remoteFarmer.farm_name) {
              setFarmName(remoteFarmer.farm_name);
            }
            localStorage.setItem(`f2u_farmer_profile_${user.email}`, JSON.stringify({
              farmName: remoteFarmer.farm_name || 'My Farm',
              farmerName: user.name
            }));
          }
        }
      } catch (e) {
        console.error('Remote check farmer profile failed:', e);
      }
    };
    checkRemoteFarmer();
  }, [user, farmName, onUpdateUserRole]);

  const [internalCrops, setInternalCrops] = useState<FarmCrop[]>([
    { id: 1, name: 'Fresh Red Onions', category: 'Vegetables', farmer: user?.name ?? 'Farmer', location: 'Local area', price: 45, unit: 'kg', rating: 4.8, reviews: 234, img: './images/onions.jpg', badge: 'FRESH TODAY', organic: false },
    { id: 4, name: 'Cherry Tomatoes', category: 'Vegetables', farmer: user?.name ?? 'Farmer', location: 'Local area', price: 58, unit: '500g', rating: 4.7, reviews: 104, img: './images/tomatoes.jpg', badge: 'FRESH TODAY', organic: false },
    { id: 5, name: 'Premium Strawberries', category: 'Fruits', farmer: user?.name ?? 'Farmer', location: 'Local area', price: 120, unit: '250g', rating: 4.9, reviews: 88, img: './images/strawberries.jpg', badge: 'POPULAR', organic: true },
  ]);
  const [internalInventory, setInternalInventory] = useState<InventoryItem[]>([
    { id: 1, name: 'Fresh Red Onions', stock: 120, minLimit: 30, harvestDate: '2026-07-12', expiryDate: '2026-08-10', freshness: '85%', capacity: 80 },
    { id: 4, name: 'Cherry Tomatoes', stock: 12, minLimit: 20, harvestDate: '2026-07-14', expiryDate: '2026-07-28', freshness: '45%', capacity: 15 },
    { id: 5, name: 'Premium Strawberries', stock: 85, minLimit: 15, harvestDate: '2026-07-15', expiryDate: '2026-07-22', freshness: '95%', capacity: 65 },
  ]);
  const [internalOrders, setInternalOrders] = useState<Order[]>([
    { id: 'F2U-9402', customer: 'Demo Customer', items: 'Fresh Red Onions (5 kg)', total: 225, date: 'Today, 10:15 AM', status: 'New', shippingPartner: 'Delhivery' },
    { id: 'F2U-9381', customer: 'Demo Customer', items: 'Cherry Tomatoes (2 kg), Onions (10 kg)', total: 566, date: 'Yesterday', status: 'Accepted', shippingPartner: 'Shadowfax' },
    { id: 'F2U-9204', customer: 'Demo Customer', items: 'Premium Strawberries (2 units)', total: 240, date: '14 Jul 2026', status: 'Delivered', shippingPartner: 'Delhivery' },
  ]);

  const crops = propCrops || internalCrops;
  const setCrops = propSetCrops || setInternalCrops;
  const inventory = propInventory || internalInventory;
  const setInventory = propSetInventory || setInternalInventory;
  const orders = propOrders || internalOrders;
  const setOrders = propSetOrders || setInternalOrders;
  const [reviews, setReviews] = useState<Review[]>([
    { id: 1, customer: 'Rohan Gupta', rating: 5, text: 'Excellent quality onions, very firm and fresh. Delivered super quickly!', reply: '', date: 'Today' },
    { id: 2, customer: 'Simran K.', rating: 4, text: 'Tomatoes were sweet, but a few had mild bruises. Overall good experience.', reply: '', date: '2 days ago' },
  ]);
  const [bids, setBids] = useState<WholesaleBid[]>([
    { id: 101, buyer: 'Zomato Hyperpure', item: 'Fresh Red Onions', qty: 300, bidPrice: 42, marketPrice: 45, status: 'Pending' },
    { id: 102, buyer: 'BigBasket Wholesale', item: 'Cherry Tomatoes', qty: 600, bidPrice: 53, marketPrice: 58, status: 'Negotiating' },
  ]);

  const isFarmer = user?.role === 'farmer' && hasFarmerProfile;
  const ctx = useMemo(() => ({ active, go: setActive }), [active]);

  if (!isFarmer) return (
    <div style={{ background: '#0B192C', minHeight: '100vh', color: '#fff' }}>
      {/* ── SELLER CENTRAL HEADER (UNAUTHENTICATED / REGISTRATION) ── */}
      <header style={{ background: '#081220', borderBottom: '1px solid #1E293B', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 40, height: 40, borderRadius: 12, background: 'linear-gradient(135deg, #10B981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(16,185,129,0.3)' }}>
            <Sprout size={24} color="#fff" />
          </div>
          <div>
            <div style={{ fontWeight: 900, fontSize: 19, color: '#fff', letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 10 }}>
              Farm2U Seller Central <span style={{ fontSize: 10, fontWeight: 800, background: '#10B98122', color: '#34D399', border: '1px solid #10B98144', borderRadius: 20, padding: '3px 10px' }}>PARTNER PORTAL</span>
            </div>
            <div style={{ fontSize: 11, color: '#94A3B8', fontFamily: 'monospace' }}>https://seller.farmfreshdirect.com/registration</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#CBD5E1' }}>Account: {user.name}</span>
              <button onClick={() => onRequireAuth()} style={{ ...btn('rgba(255,255,255,0.1)', '#fff'), border: '1px solid rgba(255,255,255,0.2)', padding: '8px 14px', fontSize: 12 }}>Switch Account</button>
            </div>
          ) : (
            <button onClick={onRequireAuth} style={{ ...btn('#10B981', '#fff'), padding: '10px 22px', borderRadius: 12, fontWeight: 800 }}>Farmer Sign In / Register</button>
          )}
          <button onClick={onGoToShop} style={{ background: 'transparent', color: '#94A3B8', border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 6 }}>
            ← Back to Customer Shop
          </button>
        </div>
      </header>

      <BecomeFarmer user={user} onRequireAuth={onRequireAuth} onUpdateUserRole={onUpdateUserRole}
        onGoToShop={onGoToShop} setWizardLoc={setWizardLoc} setWizardFarmName={setFarmName} farmName={farmName} />
    </div>
  );

  return (
    <DashCtx.Provider value={ctx}>
      <div style={{ background: '#F8FAFC', minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
        
        {/* ── TOP NAVIGATION HEADER ── */}
        <header style={{ background: '#FFFFFF', borderBottom: '1px solid #E2E8F0', padding: '12px 28px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 3px rgba(0,0,0,0.03)', height: 72, boxSizing: 'border-box' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button 
              onClick={toggleSidebar} 
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#475569', padding: 4, display: 'flex', alignItems: 'center' }}
            >
              ☰
            </button>
            <div style={{ fontWeight: 800, fontSize: 18, color: '#16A34A', letterSpacing: '-0.02em' }}>
              {user?.name || 'Vinay Gautam'}
            </div>
          </div>

          {/* Search bar */}
          <div style={{ position: 'relative', width: 420, display: isMobile ? 'none' : 'block' }}>
            <input
              type="text"
              placeholder="Search crops, orders, inventory, customers..."
              style={{ width: '100%', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 14, padding: '10px 14px 10px 38px', color: '#0F172A', fontSize: 13, outline: 'none', transition: 'border 0.2s', height: 42, boxSizing: 'border-box' }}
              onFocus={e => e.currentTarget.style.borderColor = '#16A34A'}
              onBlur={e => e.currentTarget.style.borderColor = '#E2E8F0'}
            />
            <span style={{ position: 'absolute', left: 12, top: 12, color: '#94A3B8', display: 'flex', alignItems: 'center' }}><Search size={16} /></span>
            <span style={{ position: 'absolute', right: 12, top: 10, color: '#94A3B8', fontSize: 10, background: '#FFFFFF', border: '1px solid #CBD5E1', borderRadius: 6, padding: '2px 6px', fontWeight: 700 }}>Ctrl + /</span>
          </div>

          {/* Header Action Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            {/* + Add Crop / Product CTA */}
            <button 
              onClick={() => go('crops')} 
              style={{ background: '#16A34A', color: '#fff', border: 'none', borderRadius: 12, padding: '0 18px', height: 42, fontWeight: 800, fontSize: 12, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 2px 8px rgba(22,163,74,0.15)', transition: 'transform 0.15s ease' }}
              className="hover-lift"
            >
              + Add Crop / Product
            </button>

            {/* Notification Bell */}
            <div style={{ position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={() => go('orders')}>
              <Bell size={18} color="#475569" />
              <span style={{ position: 'absolute', top: -6, right: -8, background: '#EF4444', color: '#fff', fontSize: 9, fontWeight: 900, borderRadius: 99, padding: '1px 5px' }}>12</span>
            </div>

            {/* Messages Icon */}
            <div style={{ position: 'relative', cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={() => go('messages')}>
              <MessageSquare size={18} color="#475569" />
            </div>

            {/* Help Question Icon */}
            <div style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }} onClick={() => go('support')}>
              <HelpCircle size={18} color="#475569" />
            </div>

            {/* Settings Dropdown Wrapper */}
            <div style={{ position: 'relative' }}>
              <button 
                onClick={() => setSettingsOpen(!settingsOpen)} 
                style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 4, transition: 'transform 0.2s' }}
                title="Settings Menu"
              >
                <Settings size={18} color="#475569" />
              </button>

              {settingsOpen && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  right: 0,
                  marginTop: 10,
                  width: 190,
                  background: '#FFFFFF',
                  borderRadius: 14,
                  border: '1px solid #E2E8F0',
                  boxShadow: '0 8px 30px rgba(0,0,0,0.08)',
                  padding: '6px 0',
                  zIndex: 9999,
                  display: 'flex',
                  flexDirection: 'column'
                }}>
                  {[
                    { label: 'Profile', action: () => go('settings') },
                    { label: 'Farm Profile', action: () => go('settings') },
                    { label: 'Account Settings', action: () => go('settings') },
                    { label: 'Notifications', action: () => go('settings') },
                    { label: 'Change Password', action: () => go('settings') },
                  ].map(opt => (
                    <button
                      key={opt.label}
                      onClick={() => { opt.action(); setSettingsOpen(false); }}
                      style={{ background: 'none', border: 'none', textAlign: 'left', padding: '10px 16px', fontSize: 12, fontWeight: 700, color: '#334155', cursor: 'pointer', transition: 'background 0.15s' }}
                      onMouseEnter={e => (e.currentTarget.style.background = '#F0FDF4')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                    >
                      {opt.label}
                    </button>
                  ))}
                  <div style={{ height: 1, background: '#E2E8F0', margin: '4px 0' }} />
                  <button
                    onClick={() => { onGoToShop(); setSettingsOpen(false); }}
                    style={{ background: 'none', border: 'none', textAlign: 'left', padding: '10px 16px', fontSize: 12, fontWeight: 800, color: '#16A34A', cursor: 'pointer', transition: 'background 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#F0FDF4')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                  >
                    Exit to Shop
                  </button>
                  <button
                    onClick={() => { onLogout ? onLogout() : onRequireAuth(); setSettingsOpen(false); }}
                    style={{ background: 'none', border: 'none', textAlign: 'left', padding: '10px 16px', fontSize: 12, fontWeight: 800, color: '#EF4444', cursor: 'pointer', transition: 'background 0.15s' }}
                    onMouseEnter={e => (e.currentTarget.style.background = '#FEF2F2')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div style={{ display: 'flex', minHeight: 'calc(100vh - 72px)' }}>

          {/* ── COLLAPSIBLE SIDEBAR ── */}
          {!isMobile && (
            <aside style={{
              width: isCollapsed ? 72 : 260,
              flexShrink: 0,
              background: '#FFFFFF',
              borderRight: '1px solid #E2E8F0',
              transition: 'width 250ms ease',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              position: 'relative',
              zIndex: 50,
            }}>
              <div style={{ padding: isCollapsed ? '12px 8px' : '12px 14px', display: 'flex', flexDirection: 'column', gap: 6, overflowY: 'auto', flex: 1 }}>
                {[
                  { header: 'DASHBOARD', items: [
                    { id: 'overview', label: 'Dashboard', icon: <BarChart3 size={18} /> },
                  ]},
                  { header: 'PRODUCTS & FARM', items: [
                    { id: 'crops', label: 'Crops & Products', icon: <Sprout size={18} /> },
                    { id: 'inventory', label: 'Inventory', icon: <Package size={18} /> },
                    { id: 'categories', label: 'Categories', icon: <Building2 size={18} /> },
                    { id: 'myproducts', label: 'Farm Activity', icon: <Activity size={18} /> },
                  ]},
                  { header: 'ORDERS', items: [
                    { id: 'orders', label: 'Orders', icon: <ShoppingBag size={18} />, badge: '8' },
                    { id: 'bids', label: 'Delivery Requests', icon: <Truck size={18} />, badge: 'NEW' },
                    { id: 'returns', label: 'Returns', icon: <RefreshCw size={18} /> },
                  ]},
                  { header: 'FINANCE', items: [
                    { id: 'earnings', label: 'Earnings', icon: <TrendingUp size={18} /> },
                    { id: 'payments', label: 'Payments', icon: <IndianRupee size={18} /> },
                    { id: 'payouts', label: 'Payouts', icon: <Wallet size={18} /> },
                    { id: 'transactions', label: 'Transactions', icon: <FileText size={18} /> },
                  ]},
                  { header: 'ANALYTICS', items: [
                    { id: 'mandi', label: 'Mandi Rates', icon: <TrendingDown size={18} /> },
                    { id: 'analytics', label: 'Analytics', icon: <BarChart2 size={18} /> },
                    { id: 'reports', label: 'Reports', icon: <FileSpreadsheet size={18} /> },
                  ]},
                  { header: 'AI', items: [
                    { id: 'cropguard', label: 'AI Farm Assistant', icon: <Bot size={18} /> },
                  ]},
                  { header: 'SUPPORT', items: [
                    { id: 'support', label: 'Help Center', icon: <HelpCircle size={18} /> },
                    { id: 'feedback', label: 'Feedback', icon: <MessageSquare size={18} /> },
                  ]},
                ].map(section => (
                  <div key={section.header} style={{ marginBottom: 4 }}>
                    {!isCollapsed && (
                      <div style={{ fontSize: 9, fontWeight: 900, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.1em', padding: '10px 10px 6px', whiteSpace: 'nowrap' }}>
                        {section.header}
                      </div>
                    )}
                    {isCollapsed && <div style={{ height: 8 }} />}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      {section.items.map((item: any) => {
                        const isActive = active === item.id;
                        return (
                          <button
                            key={item.id}
                            onClick={() => go(item.id)}
                            title={isCollapsed ? item.label : undefined}
                            style={{
                              width: '100%',
                              background: isActive ? '#F0FDF4' : 'transparent',
                              color: isActive ? '#16A34A' : '#475569',
                              border: isActive ? '1px solid #BBF7D0' : '1px solid transparent',
                              borderRadius: 10,
                              padding: isCollapsed ? '10px 0' : '9px 12px',
                              fontWeight: isActive ? 800 : 600,
                              fontSize: 13,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: isCollapsed ? 'center' : 'flex-start',
                              gap: 10,
                              cursor: 'pointer',
                              textAlign: 'left',
                              transition: 'all 0.2s ease',
                              whiteSpace: 'nowrap',
                              overflow: 'hidden',
                            }}
                            onMouseEnter={e => { if (!isActive) { e.currentTarget.style.background = '#F0FDF4'; e.currentTarget.style.color = '#16A34A'; }}}
                            onMouseLeave={e => { if (!isActive) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#475569'; }}}
                          >
                            <span style={{ color: isActive ? '#16A34A' : '#64748B', display: 'flex', alignItems: 'center', flexShrink: 0 }}>{item.icon}</span>
                            {!isCollapsed && <span>{item.label}</span>}
                            {!isCollapsed && item.badge && (
                              <span style={{ marginLeft: 'auto', fontSize: 9, fontWeight: 900, background: '#16A34A', color: '#fff', padding: '2px 6px', borderRadius: 99 }}>{item.badge}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </aside>
          )}

          {/* Mobile Drawer Overlay */}
          {isMobile && !sidebarCollapsed && (
            <>
              <div onClick={toggleSidebar} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.3)', zIndex: 998 }} />
              <aside style={{
                position: 'fixed',
                left: 0,
                top: 72,
                bottom: 0,
                width: 260,
                background: '#FFFFFF',
                borderRight: '1px solid #E2E8F0',
                zIndex: 999,
                overflowY: 'auto',
                boxShadow: '4px 0 24px rgba(0,0,0,0.1)',
                padding: '12px 14px',
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
              }}>
                {[
                  { header: 'DASHBOARD', items: [{ id: 'overview', label: 'Dashboard', icon: <BarChart3 size={18} /> }] },
                  { header: 'PRODUCTS & FARM', items: [
                    { id: 'crops', label: 'Crops & Products', icon: <Sprout size={18} /> },
                    { id: 'inventory', label: 'Inventory', icon: <Package size={18} /> },
                    { id: 'categories', label: 'Categories', icon: <Building2 size={18} /> },
                    { id: 'myproducts', label: 'Farm Activity', icon: <Activity size={18} /> },
                  ]},
                  { header: 'ORDERS', items: [
                    { id: 'orders', label: 'Orders', icon: <ShoppingBag size={18} /> },
                    { id: 'bids', label: 'Delivery Requests', icon: <Truck size={18} /> },
                    { id: 'returns', label: 'Returns', icon: <RefreshCw size={18} /> },
                  ]},
                  { header: 'FINANCE', items: [
                    { id: 'earnings', label: 'Earnings', icon: <TrendingUp size={18} /> },
                    { id: 'payments', label: 'Payments', icon: <IndianRupee size={18} /> },
                    { id: 'payouts', label: 'Payouts', icon: <Wallet size={18} /> },
                    { id: 'transactions', label: 'Transactions', icon: <FileText size={18} /> },
                  ]},
                  { header: 'ANALYTICS', items: [
                    { id: 'mandi', label: 'Mandi Rates', icon: <TrendingDown size={18} /> },
                    { id: 'analytics', label: 'Analytics', icon: <BarChart2 size={18} /> },
                    { id: 'reports', label: 'Reports', icon: <FileSpreadsheet size={18} /> },
                  ]},
                  { header: 'AI', items: [{ id: 'cropguard', label: 'AI Farm Assistant', icon: <Bot size={18} /> }] },
                  { header: 'SUPPORT', items: [
                    { id: 'support', label: 'Help Center', icon: <HelpCircle size={18} /> },
                    { id: 'feedback', label: 'Feedback', icon: <MessageSquare size={18} /> },
                  ]},
                ].map(section => (
                  <div key={section.header} style={{ marginBottom: 4 }}>
                    <div style={{ fontSize: 9, fontWeight: 900, color: '#94A3B8', textTransform: 'uppercase', letterSpacing: '0.1em', padding: '10px 10px 6px' }}>{section.header}</div>
                    {section.items.map((item: any) => {
                      const isActive = active === item.id;
                      return (
                        <button key={item.id} onClick={() => { go(item.id); toggleSidebar(); }}
                          style={{ width: '100%', background: isActive ? '#F0FDF4' : 'transparent', color: isActive ? '#16A34A' : '#475569', border: isActive ? '1px solid #BBF7D0' : '1px solid transparent', borderRadius: 10, padding: '9px 12px', fontWeight: isActive ? 800 : 600, fontSize: 13, display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', textAlign: 'left', transition: 'all 0.2s ease' }}
                          onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = '#F0FDF4'; }}
                          onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                        >
                          <span style={{ color: isActive ? '#16A34A' : '#64748B', display: 'flex', alignItems: 'center' }}>{item.icon}</span>
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                ))}
              </aside>
            </>
          )}

            {/* ── MAIN CONTENT CANVAS ── */}
            <main style={{ flex: 1, minWidth: 0, background: '#FAFAFA', padding: isMobile ? '16px' : '28px 32px', overflowY: 'auto', minHeight: 'calc(100vh - 72px)' }}>
              <Panels
                user={user} crops={crops} inventory={inventory} orders={orders}
                reviews={reviews} bids={bids} mandiPrices={mandiPrices} mandiHistory={mandiHistory}
                vegMeta={vegMeta} getMandiChange={getMandiChange} renderSparkline={renderSparkline}
                wizardLoc={wizardLoc} onAddProduce={onAddProduce}
                setCrops={setCrops} setInventory={setInventory} setOrders={setOrders}
                setBids={setBids} setReviews={setReviews}
              />
            </main>

        </div>

        {/* ── FLOATING AI ASSISTANT BUTTON ── */}
        <button
          onClick={() => go('cropguard')}
          style={{
            position: 'fixed',
            bottom: 28,
            right: 28,
            width: 56,
            height: 56,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #16A34A, #15803D)',
            color: '#FFFFFF',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 6px 24px rgba(22,163,74,0.35)',
            transition: 'transform 0.2s ease, box-shadow 0.2s ease',
            zIndex: 1000,
          }}
          onMouseEnter={e => { e.currentTarget.style.transform = 'scale(1.1)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(22,163,74,0.45)'; }}
          onMouseLeave={e => { e.currentTarget.style.transform = 'scale(1)'; e.currentTarget.style.boxShadow = '0 6px 24px rgba(22,163,74,0.35)'; }}
          title="AI Farm Assistant"
        >
          <Bot size={24} />
        </button>

      </div>
    </DashCtx.Provider>
  );
}