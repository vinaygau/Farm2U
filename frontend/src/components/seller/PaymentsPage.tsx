import React, { useState } from 'react';
import { C, cardStyle, SectionHeader, Pill, tableThStyle, tableTdStyle } from './shared';
import { Landmark, CreditCard, ShieldCheck, XCircle, RefreshCw } from 'lucide-react';

interface PaymentRecord {
  id: string;
  orderId: string;
  customer: string;
  method: 'UPI' | 'Debit Card' | 'Credit Card' | 'Net Banking' | 'Cash on Delivery';
  amount: number;
  date: string;
  status: 'Received' | 'Pending' | 'Failed' | 'Refunded';
}

export const PaymentsPage: React.FC = () => {
  const [payments] = useState<PaymentRecord[]>([
    { id: '1', orderId: '#ORD-250521-0012', customer: 'Priya Sharma', method: 'UPI', amount: 1250, date: 'Today, 10:30 AM', status: 'Received' },
    { id: '2', orderId: '#ORD-250521-0011', customer: 'Fresh Basket (Delhi)', method: 'Debit Card', amount: 2450, date: 'Today, 09:15 AM', status: 'Received' },
    { id: '3', orderId: '#ORD-250520-0010', customer: 'VeggieMart Wholesale', method: 'Net Banking', amount: 12600, date: 'Yesterday', status: 'Received' },
    { id: '4', orderId: '#ORD-250519-0008', customer: 'Kiran Demo', method: 'Cash on Delivery', amount: 860, date: '19 May 2025', status: 'Pending' },
    { id: '5', orderId: '#ORD-250518-0005', customer: 'Patel Organic Stores', method: 'UPI', amount: 15400, date: '18 May 2025', status: 'Received' },
    { id: '6', orderId: '#ORD-250517-0002', customer: 'Anjali Gupta', method: 'Credit Card', amount: 1800, date: '17 May 2025', status: 'Failed' },
    { id: '7', orderId: '#ORD-250516-0001', customer: 'Rohan Verma', method: 'UPI', amount: 650, date: '16 May 2025', status: 'Refunded' },
  ]);

  const [activeTab, setActiveTab] = useState<'All' | 'Received' | 'Pending' | 'Failed' | 'Refunded'>('All');

  const filteredPayments = activeTab === 'All' ? payments : payments.filter(p => p.status === activeTab);

  const getMethodIcon = (method: string) => {
    switch (method) {
      case 'UPI':
        return <span style={{ fontSize: 10, fontWeight: 900, background: '#EFF6FF', color: '#1D4ED8', padding: '2px 5px', borderRadius: 4 }}>UPI</span>;
      case 'Cash on Delivery':
        return <span style={{ fontSize: 10, fontWeight: 900, background: '#FEF3C7', color: '#B45309', padding: '2px 5px', borderRadius: 4 }}>COD</span>;
      case 'Net Banking':
        return <Landmark size={14} color={C.muted} />;
      default:
        return <CreditCard size={14} color={C.muted} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Received': return 'green';
      case 'Pending': return 'amber';
      case 'Failed': return 'rose';
      case 'Refunded': return 'gray';
      default: return 'gray';
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <SectionHeader title="Customer Payments" desc="Track online payment settlement status, gateway methods, failed checkouts, and customer refunds." />

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        {[
          { label: 'Payments Received', value: '₹31,700', desc: '4 transactions settled', color: C.primary, icon: <ShieldCheck size={20} color={C.primary} /> },
          { label: 'Payments Pending', value: '₹860', desc: 'Cash on delivery queue', color: C.amber, icon: <RefreshCw size={20} color={C.amber} /> },
          { label: 'Failed Payments', value: '₹1,800', desc: 'Card checkout declines', color: C.red, icon: <XCircle size={20} color={C.red} /> },
          { label: 'Amount Refunded', value: '₹650', desc: 'Customer cancellations', color: C.muted, icon: <RefreshCw size={20} color={C.muted} /> },
        ].map(kpi => (
          <div key={kpi.label} style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: C.muted }}>{kpi.label}</span>
              {kpi.icon}
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: C.text, marginBottom: 4 }}>{kpi.value}</div>
            <span style={{ fontSize: 11, color: C.muted }}>{kpi.desc}</span>
          </div>
        ))}
      </div>

      {/* Filters Tab Row */}
      <div style={{ display: 'flex', gap: 10, borderBottom: `1px solid ${C.border}`, paddingBottom: 10 }}>
        {(['All', 'Received', 'Pending', 'Failed', 'Refunded'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            style={{
              background: activeTab === tab ? C.primary : 'transparent',
              color: activeTab === tab ? '#fff' : C.muted,
              border: 'none',
              borderRadius: 8,
              padding: '6px 14px',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Payments Ledger Table */}
      <div style={{ ...cardStyle, padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={tableThStyle}>Order ID</th>
              <th style={tableThStyle}>Customer</th>
              <th style={tableThStyle}>Method</th>
              <th style={tableThStyle}>Amount</th>
              <th style={tableThStyle}>Timestamp</th>
              <th style={tableThStyle}>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredPayments.map(p => (
              <tr key={p.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                <td style={{ ...tableTdStyle, fontWeight: 700 }}>{p.orderId}</td>
                <td style={tableTdStyle}>{p.customer}</td>
                <td style={tableTdStyle}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {getMethodIcon(p.method)}
                    <span>{p.method}</span>
                  </div>
                </td>
                <td style={{ ...tableTdStyle, fontWeight: 900 }}>₹{p.amount}</td>
                <td style={{ ...tableTdStyle, color: C.muted }}>{p.date}</td>
                <td style={tableTdStyle}>
                  <Pill text={p.status} color={getStatusColor(p.status)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
