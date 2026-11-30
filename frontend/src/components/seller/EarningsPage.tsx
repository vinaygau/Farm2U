import React from 'react';
import { C, cardStyle, SectionHeader, Pill, tableThStyle, tableTdStyle } from './shared';
import { ArrowUpRight, TrendingUp, DollarSign, Award, Target } from 'lucide-react';

export const EarningsPage: React.FC = () => {
  const recentEarnings = [
    { orderId: '#ORD-250521-0012', customer: 'Priya Sharma', amount: 1250, date: '21 May 2025', status: 'Settled' },
    { orderId: '#ORD-250521-0011', customer: 'Fresh Basket (Delhi)', amount: 2450, date: '21 May 2025', status: 'Settled' },
    { orderId: '#ORD-250520-0010', customer: 'VeggieMart Wholesale', amount: 12600, date: '20 May 2025', status: 'Settled' },
    { orderId: '#ORD-250519-0008', customer: 'Kiran Demo', amount: 860, date: '19 May 2025', status: 'Settled' },
    { orderId: '#ORD-250518-0005', customer: 'Patel Organic Stores', amount: 15400, date: '18 May 2025', status: 'Settled' },
  ];

  const topProducts = [
    { name: 'Roma Tomatoes', revenue: 45200, pct: 85, color: '#EF4444' },
    { name: 'Alphonso Mangoes', revenue: 38400, pct: 72, color: '#F59E0B' },
    { name: 'Basmati Rice Paddy', revenue: 24800, pct: 46, color: '#10B981' },
    { name: 'Ooty Fresh Carrots', revenue: 12400, pct: 23, color: '#EC4899' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <SectionHeader title="Earnings & Sales" desc="Analyse store revenue logs, track payout balances, view sales targets, and review category trends." />

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        {[
          { label: "Today's Revenue", value: '₹5,240', change: '▲ 12%', isUp: true, desc: 'vs yesterday sales', icon: <ArrowUpRight size={16} /> },
          { label: 'Weekly Earnings', value: '₹28,900', change: '▲ 8%', isUp: true, desc: 'current active week', icon: <TrendingUp size={16} /> },
          { label: 'Monthly Earnings', value: '₹1,08,000', change: '▼ 3%', isUp: false, desc: 'May 2025 calendar month', icon: <DollarSign size={16} /> },
          { label: 'Lifetime Earnings', value: '₹8,92,000', change: 'All-time', isUp: true, desc: 'since joining Farm2U', icon: <Award size={16} /> },
        ].map(kpi => (
          <div key={kpi.label} style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: C.muted }}>{kpi.label}</span>
              <span style={{ fontSize: 11, fontWeight: 800, color: kpi.isUp ? C.primary : C.red, background: kpi.isUp ? '#DCFCE7' : '#FEE2E2', padding: '2px 6px', borderRadius: 4 }}>
                {kpi.change}
              </span>
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: C.text, marginBottom: 4, letterSpacing: '-0.02em' }}>{kpi.value}</div>
            <div style={{ fontSize: 10, color: C.muted, display: 'flex', alignItems: 'center', gap: 4 }}>
              {kpi.icon} {kpi.desc}
            </div>
          </div>
        ))}
      </div>

      {/* Chart and Sales Goals Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1.2fr', gap: 20 }}>
        {/* Sales Chart */}
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <strong style={{ fontSize: 13, color: C.text }}>Revenue Performance (Last 7 Days)</strong>
            <span style={{ fontSize: 11, fontWeight: 700, color: C.muted }}>Bangalore Hub</span>
          </div>
          {/* Custom SVG Line Chart */}
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: 9, color: C.muted, fontWeight: 700, height: 160, paddingBottom: 20 }}>
              <span>₹16k</span><span>₹12k</span><span>₹8k</span><span>₹4k</span><span>₹0</span>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <svg viewBox="0 0 500 130" style={{ width: '100%', height: 130 }}>
                <defs>
                  <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.3" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {/* Grid lines */}
                <line x1="0" y1="10" x2="500" y2="10" stroke="#F1F5F9" strokeWidth="1" />
                <line x1="0" y1="40" x2="500" y2="40" stroke="#F1F5F9" strokeWidth="1" />
                <line x1="0" y1="70" x2="500" y2="70" stroke="#F1F5F9" strokeWidth="1" />
                <line x1="0" y1="100" x2="500" y2="100" stroke="#F1F5F9" strokeWidth="1" />
                <line x1="0" y1="120" x2="500" y2="120" stroke="#E2E8F0" strokeWidth="1.5" />
                {/* Area path */}
                <path d="M0,120 L0,90 L83,70 L166,85 L249,40 L332,60 L415,20 L500,30 L500,120 Z" fill="url(#grad)" />
                {/* Line path */}
                <polyline
                  points="0,90 83,70 166,85 249,40 332,60 415,20 500,30"
                  fill="none"
                  stroke={C.primary}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Points */}
                <circle cx="0" cy="90" r="4" fill="#fff" stroke={C.primary} strokeWidth="2" />
                <circle cx="83" cy="70" r="4" fill="#fff" stroke={C.primary} strokeWidth="2" />
                <circle cx="166" cy="85" r="4" fill="#fff" stroke={C.primary} strokeWidth="2" />
                <circle cx="249" cy="40" r="4" fill="#fff" stroke={C.primary} strokeWidth="2" />
                <circle cx="332" cy="60" r="4" fill="#fff" stroke={C.primary} strokeWidth="2" />
                <circle cx="415" cy="20" r="4" fill="#fff" stroke={C.primary} strokeWidth="2" />
                <circle cx="500" cy="30" r="4" fill="#fff" stroke={C.primary} strokeWidth="2" />
              </svg>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: C.muted, fontWeight: 700 }}>
                <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
              </div>
            </div>
          </div>
        </div>

        {/* Monthly Revenue Goals */}
        <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <strong style={{ fontSize: 13, color: C.text, display: 'flex', alignItems: 'center', gap: 5 }}>
            <Target size={16} color={C.primary} /> Monthly Sales Target
          </strong>
          <div style={{ background: '#F8FAFC', padding: 12, borderRadius: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>
              <span>Target Achieved</span>
              <span>72%</span>
            </div>
            <div style={{ width: '100%', height: 8, background: '#E2E8F0', borderRadius: 99, overflow: 'hidden', marginBottom: 6 }}>
              <div style={{ width: '72%', height: '100%', background: C.primary, borderRadius: 99 }} />
            </div>
            <span style={{ fontSize: 10, color: C.muted }}>₹1.08L / ₹1.5L target goal</span>
          </div>

          <strong style={{ fontSize: 11, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Top Performing Products</strong>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {topProducts.map(tp => (
              <div key={tp.name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, marginBottom: 2 }}>
                  <span>{tp.name}</span>
                  <span style={{ color: C.muted }}>₹{tp.revenue.toLocaleString()}</span>
                </div>
                <div style={{ width: '100%', height: 4, background: '#F1F5F9', borderRadius: 99, overflow: 'hidden' }}>
                  <div style={{ width: `${tp.pct}%`, height: '100%', background: tp.color, borderRadius: 99 }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Earnings Table */}
      <div style={cardStyle}>
        <strong style={{ fontSize: 13, color: C.text, display: 'block', marginBottom: 12 }}>Recent Earnings Settlement</strong>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={tableThStyle}>Order ID</th>
                <th style={tableThStyle}>Customer</th>
                <th style={tableThStyle}>Settlement Date</th>
                <th style={tableThStyle}>Amount</th>
                <th style={tableThStyle}>Status</th>
              </tr>
            </thead>
            <tbody>
              {recentEarnings.map(e => (
                <tr key={e.orderId} style={{ borderBottom: `1px solid ${C.border}` }}>
                  <td style={{ ...tableTdStyle, fontWeight: 700 }}>{e.orderId}</td>
                  <td style={tableTdStyle}>{e.customer}</td>
                  <td style={{ ...tableTdStyle, color: C.muted }}>{e.date}</td>
                  <td style={{ ...tableTdStyle, fontWeight: 900 }}>₹{e.amount}</td>
                  <td style={tableTdStyle}>
                    <Pill text={e.status} color="green" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
