import React, { useState } from 'react';
import { C, cardStyle, SectionHeader, ProgressBar } from './shared';
import { TrendingUp, Users, ShoppingBag, Eye, ArrowUpRight, ArrowDownRight, BarChart2, PieChart } from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('30d');

  const trafficData = [
    { source: 'Direct Marketplace Search', visits: '14,250', pct: 45, change: '+14%' },
    { source: 'Category Directory', visits: '8,400', pct: 28, change: '+8%' },
    { source: 'Organic Google Search', visits: '5,100', pct: 16, change: '+22%' },
    { source: 'WhatsApp & Social Share', visits: '3,200', pct: 11, change: '+5%' },
  ];

  const topDemographics = [
    { city: 'Local area Urban', share: 42, color: C.primary },
    { city: 'Mysuru Metro', share: 24, color: C.blue },
    { city: 'Hyderabad Central', share: 18, color: C.purple },
    { city: 'Chennai Hub', share: 16, color: C.amber },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <SectionHeader title="Store Analytics" desc="Deep-dive metrics on customer traffic, conversion funnels, regional buyer trends, and peak sales velocity." />
        <div style={{ display: 'flex', gap: 6, background: '#F1F5F9', padding: 4, borderRadius: 10 }}>
          {(['7d', '30d', '90d', '1y'] as const).map(range => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              style={{
                background: timeRange === range ? C.primary : 'transparent',
                color: timeRange === range ? '#fff' : C.muted,
                border: 'none',
                borderRadius: 8,
                padding: '6px 14px',
                fontSize: 11,
                fontWeight: 800,
                cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >
              {range.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Highlight Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
        {[
          { label: 'Total Store Visitors', value: '30,950', change: '+18.4%', isUp: true, icon: <Eye size={18} color={C.blue} />, desc: 'vs previous period' },
          { label: 'Add to Cart Rate', value: '16.8%', change: '+2.3%', isUp: true, icon: <ShoppingBag size={18} color={C.primary} />, desc: '5,200 cart additions' },
          { label: 'Checkout Conversion', value: '6.4%', change: '+0.9%', isUp: true, icon: <TrendingUp size={18} color={C.purple} />, desc: '1,980 completed orders' },
          { label: 'Repeat Buyer Rate', value: '38.2%', change: '-1.1%', isUp: false, icon: <Users size={18} color={C.amber} />, desc: '756 returning customers' },
        ].map(kpi => (
          <div key={kpi.label} style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: C.muted }}>{kpi.label}</span>
              {kpi.icon}
            </div>
            <div style={{ fontSize: 26, fontWeight: 900, color: C.text, marginBottom: 4, letterSpacing: '-0.02em' }}>{kpi.value}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11 }}>
              <span style={{ fontWeight: 800, color: kpi.isUp ? C.primary : C.red, display: 'flex', alignItems: 'center', gap: 2 }}>
                {kpi.isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />} {kpi.change}
              </span>
              <span style={{ color: C.muted }}>{kpi.desc}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Conversion Funnel & Visitor Velocity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 20 }}>
        {/* Main Traffic Chart */}
        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <div>
              <strong style={{ fontSize: 14, color: C.text, display: 'block' }}>Visitor Growth & Daily Views</strong>
              <span style={{ fontSize: 11, color: C.muted }}>Real-time shop impressions log</span>
            </div>
            <span style={{ fontSize: 11, fontWeight: 700, color: C.primary, background: C.primaryLight, padding: '4px 10px', borderRadius: 6 }}>
              ● Live Analytics
            </span>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', fontSize: 9, color: C.muted, fontWeight: 700, height: 160, paddingBottom: 20 }}>
              <span>2.5k</span><span>2.0k</span><span>1.5k</span><span>1.0k</span><span>0</span>
            </div>
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <svg viewBox="0 0 500 130" style={{ width: '100%', height: 130 }}>
                <defs>
                  <linearGradient id="analyticsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                <line x1="0" y1="10" x2="500" y2="10" stroke="#F1F5F9" strokeWidth="1" />
                <line x1="0" y1="40" x2="500" y2="40" stroke="#F1F5F9" strokeWidth="1" />
                <line x1="0" y1="70" x2="500" y2="70" stroke="#F1F5F9" strokeWidth="1" />
                <line x1="0" y1="100" x2="500" y2="100" stroke="#F1F5F9" strokeWidth="1" />
                <line x1="0" y1="120" x2="500" y2="120" stroke="#E2E8F0" strokeWidth="1.5" />
                <path d="M0,120 L0,80 L83,50 L166,65 L249,30 L332,45 L415,15 L500,25 L500,120 Z" fill="url(#analyticsGrad)" />
                <polyline
                  points="0,80 83,50 166,65 249,30 332,45 415,15 500,25"
                  fill="none"
                  stroke={C.blue}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="415" cy="15" r="4" fill="#fff" stroke={C.blue} strokeWidth="2.5" />
              </svg>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: C.muted, fontWeight: 700 }}>
                <span>Week 1</span><span>Week 2</span><span>Week 3</span><span>Week 4</span>
              </div>
            </div>
          </div>
        </div>

        {/* E-Commerce Funnel Breakdown */}
        <div style={{ ...cardStyle, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <strong style={{ fontSize: 14, color: C.text, display: 'flex', alignItems: 'center', gap: 6 }}>
            <BarChart2 size={16} color={C.primary} /> E-Commerce Funnel
          </strong>

          {[
            { stage: '1. Listing Views', count: '30,950', pct: 100, color: C.blue },
            { stage: '2. Product Details Open', count: '14,200', pct: 45, color: C.purple },
            { stage: '3. Added to Cart', count: '5,200', pct: 16, color: C.amber },
            { stage: '4. Orders Completed', count: '1,980', pct: 6.4, color: C.primary },
          ].map(f => (
            <div key={f.stage}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>
                <span style={{ color: C.text }}>{f.stage}</span>
                <span style={{ color: C.muted }}>{f.count} ({f.pct}%)</span>
              </div>
              <ProgressBar pct={f.pct} color={f.color} />
            </div>
          ))}
        </div>
      </div>

      {/* Traffic Sources & Customer Location */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Traffic Channels */}
        <div style={cardStyle}>
          <strong style={{ fontSize: 14, color: C.text, display: 'block', marginBottom: 14 }}>Traffic Acquisition Channels</strong>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {trafficData.map(t => (
              <div key={t.source} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: '#F8FAFC', borderRadius: 10 }}>
                <div>
                  <strong style={{ fontSize: 12, color: C.text, display: 'block' }}>{t.source}</strong>
                  <span style={{ fontSize: 11, color: C.muted }}>{t.visits} visits</span>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: 12, fontWeight: 800, color: C.text, display: 'block' }}>{t.pct}%</span>
                  <span style={{ fontSize: 10, fontWeight: 800, color: C.primary }}>{t.change}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Regional Demographics */}
        <div style={cardStyle}>
          <strong style={{ fontSize: 14, color: C.text, display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
            <PieChart size={16} color={C.purple} /> Regional Buyer Demographics
          </strong>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {topDemographics.map(d => (
              <div key={d.city}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>
                  <span>{d.city}</span>
                  <span style={{ color: C.muted }}>{d.share}% share</span>
                </div>
                <ProgressBar pct={d.share} color={d.color} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
