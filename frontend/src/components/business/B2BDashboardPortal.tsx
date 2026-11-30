import React, { useState } from 'react';
import { 
  UtensilsCrossed, Hotel, ChefHat, HeartPulse, Store, 
  Calendar, Clock, CheckCircle2, PauseCircle, 
  PlayCircle, Zap, DollarSign, 
  ShieldCheck, ChevronRight, Sparkles, FileText, MapPin, Phone, Printer
} from 'lucide-react';
import type { B2BPartnerAccount } from './B2BRegistrationModal';

interface Props {
  partner: B2BPartnerAccount;
  onOpenBulkOrder: (mode: 'bulk' | 'subscription' | 'emergency') => void;
  onBackToOverview: () => void;
  onGoToShop?: () => void;
  onResetAccount?: () => void;
}

const CATEGORY_MAP: Record<string, { icon: any; accent: string; label: string; desc: string }> = {
  'Hotels': { icon: Hotel, accent: '#DC2626', label: 'Hotel Executive Chef Portal', desc: 'Manage daily breakfast buffets, fine-dining procurement, and banquet bulk orders.' },
  'Restaurants': { icon: UtensilsCrossed, accent: '#D97706', label: 'Restaurant Procurement Hub', desc: 'Daily 6:00 AM fresh vegetable drops, kitchen prep meal plans, and volume tier discounts.' },
  'Cloud Kitchens': { icon: ChefHat, accent: '#059669', label: 'Cloud Kitchen Multi-Brand Hub', desc: 'Standardized ingredient supply for multi-brand cloud kitchens with automated stock refill.' },
  'Hospitals': { icon: HeartPulse, accent: '#2563EB', label: 'Hospital Dietary Procurement', desc: 'Strict organic-certified nutrition supply for patient meal plans and dietary kitchens.' },
  'Supermarkets': { icon: Store, accent: '#7C3AED', label: 'Supermarket Retail Inventory', desc: 'Grade-A packed produce crate deliveries for retail display shelves and supermarket chains.' },
};

export const B2BDashboardPortal: React.FC<Props> = ({ partner, onOpenBulkOrder, onBackToOverview, onGoToShop, onResetAccount }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'subscriptions' | 'planner' | 'contracts' | 'calendar'>('overview');
  
  // Interactive Modals State
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isGpsModalOpen, setIsGpsModalOpen] = useState(false);
  const [contractDurationMonths, setContractDurationMonths] = useState(12);

  // Subscriptions State
  const [subscriptions, setSubscriptions] = useState([
    { id: 'SUB-9041', item: 'Fresh Roma Tomatoes', qty: '120 kg', frequency: 'Daily (Morning 6:00 AM)', startDate: '2026-07-01', endDate: '2026-12-31', status: 'Active', pausedDates: ['10 Aug 2026', '11 Aug 2026'] },
    { id: 'SUB-8812', item: 'Local area Red Onions & Potatoes', qty: '180 kg', frequency: 'Mon, Wed, Fri (Morning 6:00 AM)', startDate: '2026-06-15', endDate: '2026-11-30', status: 'Active', pausedDates: [] },
    { id: 'SUB-7640', item: 'Organic Spinach & Salad Greens', qty: '40 bunch', frequency: 'Daily (Afternoon 3:00 PM)', startDate: '2026-07-10', endDate: '2026-09-30', status: 'Paused', pausedDates: [] },
  ]);

  // Today's Dispatch Quantities State (Interactive Adjuster)
  const [todayDispatch, setTodayDispatch] = useState([
    { id: 1, name: 'Fresh Roma Tomatoes', qty: 150, unit: 'kg', farm: 'Demo Red Earth Farm', rate: '₹28/kg' },
    { id: 2, name: 'Local area Red Onions', qty: 150, unit: 'kg', farm: 'Green Valley Farm', rate: '₹34/kg' },
    { id: 3, name: 'Baking Potatoes', qty: 100, unit: 'kg', farm: 'Orchard Farm', rate: '₹22/kg' },
  ]);

  // Meal Planner Matrix State
  const mealPlan: Record<string, { veg: string; qty: string }[]> = {
    'Monday': [{ veg: 'Vine Tomatoes', qty: '100 kg' }, { veg: 'Red Onions', qty: '80 kg' }, { veg: 'Baking Potatoes', qty: '120 kg' }],
    'Tuesday': [{ veg: 'Fresh Spinach', qty: '40 bunch' }, { veg: 'Ooty Carrots', qty: '60 kg' }, { veg: 'Green Capsicum', qty: '35 kg' }],
    'Wednesday': [{ veg: 'Cabbage', qty: '50 kg' }, { veg: 'Cauliflower', qty: '60 kg' }, { veg: 'Garlic Bulbs', qty: '20 kg' }],
    'Thursday': [{ veg: 'Cherry Tomatoes', qty: '40 kg' }, { veg: 'Green Peas', qty: '50 kg' }, { veg: 'Sweet Corn', qty: '30 kg' }],
    'Friday': [{ veg: 'Red Onions', qty: '150 kg' }, { veg: 'Tomatoes', qty: '130 kg' }, { veg: 'Coriander Leaves', qty: '25 bunch' }],
  };

  const catMeta = CATEGORY_MAP[partner.category] || CATEGORY_MAP['Restaurants'];
  const IconComp = catMeta.icon;

  const toggleSubPause = (id: string) => {
    setSubscriptions(prev => prev.map(s => s.id === id ? { ...s, status: s.status === 'Active' ? 'Paused' : 'Active' } : s));
  };

  const adjustQty = (id: number, delta: number) => {
    setTodayDispatch(prev => prev.map(item => item.id === id ? { ...item, qty: Math.max(10, item.qty + delta) } : item));
  };

  return (
    <div style={{ background: '#FAF8F8', minHeight: '100vh', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* ── DEDICATED B2B PREMIUM RED ENTERPRISE HEADER ── */}
      <header style={{ background: 'linear-gradient(135deg, #450A0A 0%, #7F1D1D 50%, #991B1B 100%)', color: '#FFFFFF', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #EF4444', position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 4px 20px rgba(127,29,29,0.4)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 44, height: 44, borderRadius: 12, background: '#FFFFFF', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 14px rgba(0,0,0,0.2)' }}>
            <IconComp size={24} color="#991B1B" />
          </div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 900, color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: 10 }}>
              {partner.businessName} 
              <span style={{ fontSize: 10, fontWeight: 900, background: '#FEE2E2', color: '#991B1B', borderRadius: 20, padding: '3px 10px', letterSpacing: '0.04em' }}>
                VERIFIED {partner.category.toUpperCase()} PORTAL
              </span>
            </div>
            <div style={{ fontSize: 11, color: '#FCA5A5', marginTop: 2 }}>{catMeta.label} · GSTIN: {partner.gstNumber} · {partner.preferredTime}</div>
          </div>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => onOpenBulkOrder('emergency')} style={{ background: '#FFF1F2', color: '#991B1B', border: '1px solid #FECDD3', borderRadius: 10, padding: '9px 14px', fontSize: 12, fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
            <Zap size={15} fill="#991B1B" /> Emergency 2-Hour Order
          </button>
          <button onClick={() => onOpenBulkOrder('subscription')} style={{ background: '#FFFFFF', color: '#7F1D1D', border: 'none', borderRadius: 10, padding: '9px 18px', fontSize: 12, fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 4px 12px rgba(0,0,0,0.2)' }}>
            <Calendar size={15} /> + New Recurring Subscription
          </button>
          <button onClick={onGoToShop || onBackToOverview} style={{ background: 'linear-gradient(135deg, #DC2626 0%, #991B1B 100%)', color: '#FFFFFF', border: '1px solid rgba(255,255,255,0.4)', borderRadius: 10, padding: '9px 16px', fontSize: 12, fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, boxShadow: '0 4px 14px rgba(220,38,38,0.4)' }}>
            Return to Main Shop App ✕
          </button>
          {onResetAccount && (
            <button onClick={onResetAccount} style={{ background: 'rgba(255,255,255,0.15)', color: '#FEE2E2', border: '1px solid rgba(255,255,255,0.25)', borderRadius: 10, padding: '9px 12px', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
              Switch Account
            </button>
          )}
        </div>
      </header>

      {/* ── MAIN CONTENT CONTAINER ── */}
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '28px 24px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        
        {/* Organization Dedicated Header Banner (Premium Red & Slate Gradient) */}
        <div style={{ background: 'linear-gradient(135deg, #7F1D1D 0%, #991B1B 40%, #18181B 100%)', borderRadius: 24, padding: '28px 36px', color: '#FFFFFF', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 12px 32px rgba(220,38,38,0.25)', border: '1px solid rgba(239,68,68,0.3)' }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 900, color: '#FCA5A5', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              <ShieldCheck size={16} color="#FCA5A5" /> Farm Fresh Direct Enterprise · {partner.category.toUpperCase()} DEDICATED HUB
            </div>
            <h2 style={{ fontSize: 26, fontWeight: 900, margin: 0, color: '#FFFFFF', letterSpacing: '-0.02em' }}>
              {partner.businessName}
            </h2>
            <p style={{ fontSize: 13, color: '#FECDD3', margin: '6px 0 0' }}>
              Receiving Bay Address: {partner.address} · Automated 6:00 AM Dawn Shift Deliveries
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => setIsInvoiceModalOpen(true)} style={{ background: 'rgba(255,255,255,0.12)', color: '#FFF', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 14, padding: '12px 20px', fontSize: 13, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, backdropFilter: 'blur(4px)' }}>
              <FileText size={16} /> Download GST Invoice (PDF)
            </button>
            <button onClick={() => setIsGpsModalOpen(true)} style={{ background: '#FFFFFF', color: '#991B1B', border: 'none', borderRadius: 14, padding: '12px 22px', fontSize: 13, fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 4px 16px rgba(0,0,0,0.2)' }}>
              <MapPin size={16} color="#991B1B" /> Live Driver GPS Tracker
            </button>
          </div>
        </div>

        {/* ── B2B METRICS DASHBOARD HEADER ── */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
          {[
            { label: "Today's Delivery Slot", value: partner.preferredTime, desc: 'Driver: Ramesh Demo (En Route)', icon: Clock, color: '#DC2626' },
            { label: 'Monthly Bulk Spend', value: '₹1,42,800', desc: 'Savings vs Retail: 22.4% (₹41,200)', icon: DollarSign, color: '#059669' },
            { label: 'Active Subscriptions', value: `${subscriptions.filter(s => s.status === 'Active').length} Active Schedules`, desc: 'Next Drop: Tomorrow 6:00 AM', icon: Calendar, color: '#2563EB' },
            { label: '12-Month Contract Rates', value: '3 Active Contracts', desc: 'Tomatoes @ ₹28/kg Locked', icon: ShieldCheck, color: '#7C3AED' },
          ].map(kpi => (
            <div key={kpi.label} style={{ background: '#FFFFFF', borderRadius: 16, border: '1px solid #E2E8F0', padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                <span style={{ fontSize: 10, fontWeight: 900, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{kpi.label}</span>
                <div style={{ width: 32, height: 32, borderRadius: 8, background: `${kpi.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <kpi.icon size={16} color={kpi.color} />
                </div>
              </div>
              <div style={{ fontSize: 18, fontWeight: 900, color: '#0F172A', lineHeight: 1.2 }}>{kpi.value}</div>
              <div style={{ fontSize: 11, color: '#64748B', marginTop: 4, fontWeight: 600 }}>{kpi.desc}</div>
            </div>
          ))}
        </div>

        {/* ── PORTAL SUB-NAV TABS ── */}
        <div style={{ display: 'flex', gap: 12, borderBottom: '1px solid #E2E8F0', paddingBottom: 12 }}>
          {[
            { id: 'overview', label: 'Overview & Today\'s Drops' },
            { id: 'subscriptions', label: 'Scheduled Subscriptions (Recurring)' },
            { id: 'planner', label: 'Weekly Meal Planner' },
            { id: 'contracts', label: '12-Month Long-Term Contracts' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                background: activeTab === tab.id ? '#FFF1F2' : 'transparent',
                color: activeTab === tab.id ? '#DC2626' : '#64748B',
                border: 'none',
                borderRadius: 10,
                padding: '8px 16px',
                fontWeight: activeTab === tab.id ? 900 : 700,
                fontSize: 13,
                cursor: 'pointer'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── TAB 1: OVERVIEW & TODAY'S DROPS ── */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 24 }}>
            
            {/* Left: Active Live Delivery Tracker Card */}
            <div style={{ background: '#FFFFFF', borderRadius: 20, border: '1px solid #E2E8F0', padding: 24, boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <div>
                  <div style={{ fontSize: 11, fontWeight: 900, color: '#DC2626', textTransform: 'uppercase', letterSpacing: '0.08em' }}>TODAY'S MORNING DISPATCH</div>
                  <h3 style={{ fontSize: 18, fontWeight: 900, margin: '2px 0 0', color: '#0F172A' }}>Batch #F2U-B2B-98401 (400 kg Bulk Vegetables)</h3>
                </div>
                <span style={{ fontSize: 11, fontWeight: 900, background: '#DCFCE7', color: '#166534', padding: '4px 12px', borderRadius: 99 }}>
                  OUT FOR DELIVERY (ETA 6:15 AM)
                </span>
              </div>

              {/* Delivery items table with Interactive Quantity Modifiers */}
              <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20 }}>
                <thead>
                  <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                    <th style={{ padding: '10px 14px', textAlign: 'left', fontSize: 10, fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Vegetable</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left', fontSize: 10, fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Adjust Tomorrow Batch Qty</th>
                    <th style={{ padding: '10px 14px', textAlign: 'left', fontSize: 10, fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>Source Farm</th>
                    <th style={{ padding: '10px 14px', textAlign: 'right', fontSize: 10, fontWeight: 800, color: '#64748B', textTransform: 'uppercase' }}>B2B Rate</th>
                  </tr>
                </thead>
                <tbody>
                  {todayDispatch.map((row) => (
                    <tr key={row.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                      <td style={{ padding: '12px 14px', fontWeight: 800, fontSize: 13, color: '#0F172A' }}>{row.name}</td>
                      <td style={{ padding: '12px 14px', fontSize: 12, color: '#334155', fontWeight: 700 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <button onClick={() => adjustQty(row.id, -10)} style={{ width: 24, height: 24, borderRadius: 6, border: '1px solid #CBD5E1', background: '#FFF', fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>-</button>
                          <span style={{ fontSize: 13, fontWeight: 900, width: 60, textAlign: 'center' }}>{row.qty} {row.unit}</span>
                          <button onClick={() => adjustQty(row.id, 10)} style={{ width: 24, height: 24, borderRadius: 6, border: 'none', background: '#DC2626', color: '#FFF', fontWeight: 900, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
                        </div>
                      </td>
                      <td style={{ padding: '12px 14px', fontSize: 12, color: '#64748B' }}>{row.farm}</td>
                      <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 900, fontSize: 13, color: '#DC2626' }}>{row.rate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Order Status Timeline */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, background: '#F8FAFC', padding: 16, borderRadius: 14, border: '1px solid #E2E8F0' }}>
                {[
                  { title: '1. Order Confirmed', time: 'Yesterday 8:00 PM', done: true },
                  { title: '2. Farmers Packed', time: 'Today 4:30 AM', done: true },
                  { title: '3. Out for Delivery', time: 'Today 5:45 AM', done: true },
                  { title: '4. Receiving Bay Drop', time: 'Estimated 6:15 AM', done: false },
                ].map((step, idx) => (
                  <div key={idx} style={{ textAlign: 'left' }}>
                    <div style={{ fontSize: 11, fontWeight: 800, color: step.done ? '#166534' : '#64748B', display: 'flex', alignItems: 'center', gap: 4 }}>
                      {step.done ? <CheckCircle2 size={13} color="#166534" /> : <Clock size={13} />} {step.title}
                    </div>
                    <div style={{ fontSize: 10, color: '#94A3B8', marginTop: 2 }}>{step.time}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: Quick Procurement Actions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ background: '#FFFFFF', borderRadius: 20, border: '1px solid #E2E8F0', padding: 20, boxShadow: '0 1px 3px rgba(0,0,0,0.03)' }}>
                <strong style={{ fontSize: 14, fontWeight: 900, color: '#0F172A', display: 'block', marginBottom: 12 }}>B2B Quick Order Actions</strong>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <button onClick={() => onOpenBulkOrder('bulk')} style={{ width: '100%', background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: '12px 14px', fontWeight: 800, fontSize: 12, color: '#0F172A', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>Place One-Time Bulk Order</span>
                    <ChevronRight size={16} />
                  </button>
                  <button onClick={() => onOpenBulkOrder('subscription')} style={{ width: '100%', background: '#FFF1F2', border: '1px solid #FECACA', borderRadius: 12, padding: '12px 14px', fontWeight: 800, fontSize: 12, color: '#DC2626', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>Build Recurring Subscription</span>
                    <ChevronRight size={16} />
                  </button>
                  <button onClick={() => onOpenBulkOrder('emergency')} style={{ width: '100%', background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: 12, padding: '12px 14px', fontWeight: 800, fontSize: 12, color: '#991B1B', cursor: 'pointer', textAlign: 'left', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span>Emergency 2-Hour Shortage Request</span>
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>

              {/* AI Procurement Advisory */}
              <div style={{ background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)', border: '1px solid #A7F3D0', borderRadius: 20, padding: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Sparkles size={18} color="#059669" />
                  <strong style={{ fontSize: 13, color: '#065F46', fontWeight: 900 }}>AI Demand & Savings Advisory</strong>
                </div>
                <p style={{ fontSize: 12, color: '#047857', margin: 0, lineHeight: 1.4 }}>
                  Tomato Mandi prices are projected to rise <strong>+14% next week</strong> due to heavy rainfall in Karnataka. We recommend locking in a 30-day fixed contract today at ₹28/kg to save ₹18,400.
                </p>
              </div>
            </div>

          </div>
        )}

        {/* ── TAB 2: SCHEDULED SUBSCRIPTIONS (RECURRING) ── */}
        {activeTab === 'subscriptions' && (
          <div style={{ background: '#FFFFFF', borderRadius: 20, border: '1px solid #E2E8F0', padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 900, color: '#0F172A', margin: 0 }}>Active Recurring Subscriptions</h3>
                <p style={{ fontSize: 12, color: '#64748B', margin: '2px 0 0' }}>Automated daily & weekly delivery schedules. Pause or skip holiday dates anytime.</p>
              </div>
              <button onClick={() => onOpenBulkOrder('subscription')} style={{ background: '#DC2626', color: '#fff', border: 'none', borderRadius: 10, padding: '9px 16px', fontSize: 12, fontWeight: 800, cursor: 'pointer' }}>
                + Add New Subscription Schedule
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {subscriptions.map(sub => (
                <div key={sub.id} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 16, padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16 }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                      <strong style={{ fontSize: 15, fontWeight: 900, color: '#0F172A' }}>{sub.item}</strong>
                      <span style={{ fontSize: 10, fontWeight: 900, background: sub.status === 'Active' ? '#DCFCE7' : '#FEF3C7', color: sub.status === 'Active' ? '#166534' : '#92400E', padding: '2px 8px', borderRadius: 99 }}>
                        {sub.status.toUpperCase()}
                      </span>
                    </div>
                    <div style={{ fontSize: 12, color: '#334155', fontWeight: 700, display: 'flex', gap: 16 }}>
                      <span>Qty: {sub.qty}</span>
                      <span>Frequency: {sub.frequency}</span>
                      <span>Term: {sub.startDate} to {sub.endDate}</span>
                    </div>
                    {sub.pausedDates.length > 0 && (
                      <div style={{ fontSize: 11, color: '#D97706', marginTop: 6, fontWeight: 600 }}>
                        Skipped Holiday Dates: {sub.pausedDates.join(', ')}
                      </div>
                    )}
                  </div>

                  <div style={{ display: 'flex', gap: 10 }}>
                    <button onClick={() => toggleSubPause(sub.id)} style={{ background: sub.status === 'Active' ? '#FEF2F2' : '#ECFDF5', color: sub.status === 'Active' ? '#DC2626' : '#059669', border: 'none', borderRadius: 10, padding: '8px 14px', fontSize: 12, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}>
                      {sub.status === 'Active' ? <PauseCircle size={15} /> : <PlayCircle size={15} />}
                      {sub.status === 'Active' ? 'Pause Subscription' : 'Resume Delivery'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB 3: WEEKLY MEAL PLANNER MATRIX ── */}
        {activeTab === 'planner' && (
          <div style={{ background: '#FFFFFF', borderRadius: 20, border: '1px solid #E2E8F0', padding: 24 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 900, color: '#0F172A', margin: 0 }}>Weekly & Monthly Kitchen Meal Planner</h3>
                <p style={{ fontSize: 12, color: '#64748B', margin: '2px 0 0' }}>Define custom vegetable requirements for different days of the week. Repeats automatically.</p>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14 }}>
              {Object.entries(mealPlan).map(([day, items]) => (
                <div key={day} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 16, padding: 16 }}>
                  <strong style={{ fontSize: 14, fontWeight: 900, color: '#0F172A', display: 'block', borderBottom: '1px solid #E2E8F0', paddingBottom: 8, marginBottom: 12 }}>
                    {day}
                  </strong>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {items.map((it, idx) => (
                      <div key={idx} style={{ background: '#FFFFFF', padding: '8px 10px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11 }}>
                        <div style={{ fontWeight: 800, color: '#0F172A' }}>{it.veg}</div>
                        <div style={{ color: '#DC2626', fontWeight: 900, marginTop: 2 }}>{it.qty}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── TAB 4: 12-MONTH LONG-TERM CONTRACTS & SAVINGS CALCULATOR ── */}
        {activeTab === 'contracts' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Interactive Price Lock Calculator */}
            <div style={{ background: 'linear-gradient(135deg, #0F172A, #1E293B)', borderRadius: 20, padding: 24, color: '#FFF' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <span style={{ fontSize: 10, fontWeight: 900, color: '#38BDF8', letterSpacing: '0.08em', textTransform: 'uppercase' }}>INTERACTIVE PRICE LOCK CALCULATOR</span>
                  <h3 style={{ fontSize: 18, fontWeight: 900, margin: '2px 0 0', color: '#FFF' }}>Contract Savings Estimator</h3>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: 10, color: '#94A3B8' }}>Projected Savings</span>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#4ADE80' }}>₹{(contractDurationMonths * 3850).toLocaleString()}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(255,255,255,0.06)', padding: 16, borderRadius: 14 }}>
                <span style={{ fontSize: 12, fontWeight: 800 }}>Contract Term: {contractDurationMonths} Months</span>
                <input
                  type="range"
                  min="3"
                  max="24"
                  step="3"
                  value={contractDurationMonths}
                  onChange={e => setContractDurationMonths(parseInt(e.target.value))}
                  style={{ flex: 1, accentColor: '#DC2626' }}
                />
                <span style={{ fontSize: 12, fontWeight: 800, color: '#F87171' }}>Locked Tomato Rate: ₹28/kg</span>
              </div>
            </div>

            <div style={{ background: '#FFFFFF', borderRadius: 20, border: '1px solid #E2E8F0', padding: 24 }}>
              <h3 style={{ fontSize: 18, fontWeight: 900, color: '#0F172A', margin: '0 0 16px' }}>12-Month Fixed Price Supply Contracts</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
                {[
                  { crop: 'Grade-A Roma Tomatoes', dailyQuota: '150 kg/day', contractPrice: '₹28/kg (Fixed)', marketPrice: '₹38/kg', term: '1 Aug 2026 - 31 Jul 2027', grower: 'Demo Red Earth Farm Consortium' },
                  { crop: 'Local area Red Onions', dailyQuota: '100 kg/day', contractPrice: '₹32/kg (Fixed)', marketPrice: '₹45/kg', term: '1 Aug 2026 - 31 Jul 2027', grower: 'Green Valley Farmers Co-op' },
                  { crop: 'A2 Fresh Cow Milk', dailyQuota: '80 Litres/day', contractPrice: '₹55/Litre (Fixed)', marketPrice: '₹68/Litre', term: '15 Jul 2026 - 14 Jul 2027', grower: 'Dairy Farm' },
                ].map((c, i) => (
                  <div key={i} style={{ background: '#F8FAFC', border: '1px solid #CBD5E1', borderRadius: 16, padding: 20 }}>
                    <div style={{ fontSize: 10, fontWeight: 900, color: '#7C3AED', textTransform: 'uppercase', marginBottom: 4 }}>ANNUAL B2B CONTRACT</div>
                    <strong style={{ fontSize: 15, fontWeight: 900, color: '#0F172A', display: 'block', marginBottom: 8 }}>{c.crop}</strong>
                    <div style={{ fontSize: 12, color: '#334155', display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <div><strong>Daily Quota:</strong> {c.dailyQuota}</div>
                      <div><strong>Locked Rate:</strong> <span style={{ color: '#059669', fontWeight: 900 }}>{c.contractPrice}</span> (vs Market {c.marketPrice})</div>
                      <div><strong>Consortium:</strong> {c.grower}</div>
                      <div style={{ fontSize: 10, color: '#64748B', marginTop: 6 }}>Term: {c.term}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </div>

      {/* ── INTERACTIVE MODAL 1: LIVE DRIVER GPS TRACKER MODAL ── */}
      {isGpsModalOpen && (
        <div className="modal-overlay open" onClick={() => setIsGpsModalOpen(false)} style={{ zIndex: 1200, background: 'rgba(15,23,42,0.75)', backdropFilter: 'blur(6px)' }}>
          <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 640, background: '#FFF', borderRadius: 24, padding: 28, border: '1px solid #E2E8F0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <span style={{ fontSize: 10, fontWeight: 900, color: '#DC2626', textTransform: 'uppercase' }}>LIVE GPS COLD-CHAIN TELEMETRY</span>
                <h3 style={{ fontSize: 18, fontWeight: 900, color: '#0F172A', margin: 0 }}>Driver Ramesh Demo · Truck #KA-04-F2U-9921</h3>
              </div>
              <button onClick={() => setIsGpsModalOpen(false)} style={{ background: '#F1F5F9', border: 'none', width: 32, height: 32, borderRadius: '50%', fontWeight: 900, cursor: 'pointer' }}>✕</button>
            </div>

            {/* Simulated Live Route Map View */}
            <div style={{ background: '#0F172A', borderRadius: 16, height: 220, padding: 20, color: '#FFF', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', position: 'relative', overflow: 'hidden' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', zIndex: 2 }}>
                <span style={{ fontSize: 11, background: 'rgba(34,197,94,0.2)', color: '#4ADE80', padding: '4px 10px', borderRadius: 20, fontWeight: 800 }}>LIVE GPS LOCKED (34 km/h)</span>
                <span style={{ fontSize: 12, fontWeight: 900, color: '#38BDF8' }}>ETA 06:15 AM (2.4 km away)</span>
              </div>
              
              {/* Route line visual representation */}
              <div style={{ zIndex: 2, background: 'rgba(255,255,255,0.06)', borderRadius: 12, padding: 14 }}>
                <div style={{ fontSize: 12, fontWeight: 800, marginBottom: 4 }}>Current GPS Node: Local area 100ft Road</div>
                <div style={{ fontSize: 11, color: '#94A3B8' }}>Next Turn: Turn Left into Receiving Bay #{partner.address}</div>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 16 }}>
              <a href="tel:" style={{ background: '#ECFDF5', color: '#059669', border: '1px solid #A7F3D0', borderRadius: 12, padding: 12, fontSize: 13, fontWeight: 900, textAlign: 'center', textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <Phone size={16} /> Call Driver Ramesh
              </a>
              <button onClick={() => alert('Instructions sent to Driver Ramesh')} style={{ background: '#F8FAFC', color: '#0F172A', border: '1px solid #E2E8F0', borderRadius: 12, padding: 12, fontSize: 13, fontWeight: 800, cursor: 'pointer' }}>
                Add Bay Drop Instructions
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── INTERACTIVE MODAL 2: B2B TAX INVOICE PRINT MODAL ── */}
      {isInvoiceModalOpen && (
        <div className="modal-overlay open" onClick={() => setIsInvoiceModalOpen(false)} style={{ zIndex: 1200, background: 'rgba(15,23,42,0.75)', backdropFilter: 'blur(6px)' }}>
          <div onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 680, background: '#FFF', borderRadius: 24, padding: 32, border: '1px solid #E2E8F0' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '2px solid #0F172A', paddingBottom: 16, marginBottom: 20 }}>
              <div>
                <h2 style={{ fontSize: 20, fontWeight: 900, color: '#0F172A', margin: 0 }}>OFFICIAL B2B TAX INVOICE</h2>
                <div style={{ fontSize: 12, color: '#64748B', marginTop: 4 }}>Farm Fresh Direct Enterprise Logistics · GSTIN: 29AAACF9821A1Z0</div>
              </div>
              <button onClick={() => setIsInvoiceModalOpen(false)} style={{ background: '#F1F5F9', border: 'none', width: 32, height: 32, borderRadius: '50%', fontWeight: 900, cursor: 'pointer' }}>✕</button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, fontSize: 12, marginBottom: 20, background: '#F8FAFC', padding: 16, borderRadius: 12 }}>
              <div>
                <strong>Billed To:</strong>
                <div>{partner.businessName}</div>
                <div>Category: {partner.category}</div>
                <div>GSTIN: {partner.gstNumber}</div>
                <div>{partner.address}</div>
              </div>
              <div>
                <strong>Invoice Details:</strong>
                <div>Invoice #: F2U-INV-2026-09841</div>
                <div>Date: {new Date().toLocaleDateString()}</div>
                <div>Payment Terms: {partner.paymentTerms}</div>
              </div>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 20, fontSize: 12 }}>
              <thead>
                <tr style={{ background: '#0F172A', color: '#FFF' }}>
                  <th style={{ padding: '8px 12px', textAlign: 'left' }}>Item Description</th>
                  <th style={{ padding: '8px 12px', textAlign: 'right' }}>Qty</th>
                  <th style={{ padding: '8px 12px', textAlign: 'right' }}>Rate</th>
                  <th style={{ padding: '8px 12px', textAlign: 'right' }}>Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: 10 }}>Roma Tomatoes Grade-A</td>
                  <td style={{ padding: 10, textAlign: 'right' }}>150 kg</td>
                  <td style={{ padding: 10, textAlign: 'right' }}>₹28/kg</td>
                  <td style={{ padding: 10, textAlign: 'right', fontWeight: 800 }}>₹4,200</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: 10 }}>Local area Red Onions</td>
                  <td style={{ padding: 10, textAlign: 'right' }}>150 kg</td>
                  <td style={{ padding: 10, textAlign: 'right' }}>₹34/kg</td>
                  <td style={{ padding: 10, textAlign: 'right', fontWeight: 800 }}>₹5,100</td>
                </tr>
                <tr style={{ borderBottom: '1px solid #E2E8F0' }}>
                  <td style={{ padding: 10 }}>Baking Potatoes</td>
                  <td style={{ padding: 10, textAlign: 'right' }}>100 kg</td>
                  <td style={{ padding: 10, textAlign: 'right' }}>₹22/kg</td>
                  <td style={{ padding: 10, textAlign: 'right', fontWeight: 800 }}>₹2,200</td>
                </tr>
              </tbody>
            </table>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '2px solid #E2E8F0', paddingTop: 16 }}>
              <div>
                <span style={{ fontSize: 11, color: '#166534', fontWeight: 900, background: '#DCFCE7', padding: '4px 10px', borderRadius: 20 }}>CGST 2.5% + SGST 2.5% INCLUDED</span>
              </div>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: 11, color: '#64748B' }}>Total Payable Amount:</span>
                <div style={{ fontSize: 22, fontWeight: 900, color: '#0F172A' }}>₹11,500</div>
              </div>
            </div>

            <button onClick={() => window.print()} style={{ width: '100%', marginTop: 20, background: '#0F172A', color: '#FFF', border: 'none', borderRadius: 12, padding: '14px', fontWeight: 900, fontSize: 14, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              <Printer size={16} /> Print Official GST Tax Invoice
            </button>
          </div>
        </div>
      )}

    </div>
  );
};
