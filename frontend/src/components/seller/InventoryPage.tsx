import React, { useState } from 'react';
import { C, cardStyle, btnStyle, tableThStyle, tableTdStyle, SectionHeader, Pill, ProgressBar, inpStyle } from './shared';
import { Plus, Minus, FileSpreadsheet, History } from 'lucide-react';

interface InventoryRecord {
  id: string;
  name: string;
  available: number;
  reserved: number;
  sold: number;
  minLimit: number;
  batchNo: string;
  expiryDate: string;
  capacity: number;
}

export const InventoryPage: React.FC = () => {
  const [inventory, setInventory] = useState<InventoryRecord[]>([
    { id: '1', name: 'Fresh Red Tomatoes', available: 250, reserved: 30, sold: 120, minLimit: 50, batchNo: 'B-TOM-250521', expiryDate: '2026-07-30', capacity: 300 },
    { id: '2', name: 'Shimla Apples (Premium)', available: 150, reserved: 15, sold: 85, minLimit: 30, batchNo: 'B-APP-250520', expiryDate: '2026-08-15', capacity: 200 },
    { id: '3', name: 'Organic Green Broccoli', available: 45, reserved: 5, sold: 25, minLimit: 40, batchNo: 'B-BRO-250522', expiryDate: '2026-07-28', capacity: 100 },
    { id: '4', name: 'Fresh Garlic Bulbs', available: 12, reserved: 0, sold: 40, minLimit: 20, batchNo: 'B-GAR-250519', expiryDate: '2026-10-10', capacity: 150 },
    { id: '5', name: 'Basmati Paddy', available: 1200, reserved: 200, sold: 450, minLimit: 300, batchNo: 'B-PAD-250518', expiryDate: '2026-12-25', capacity: 1500 },
  ]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [adjustment, setAdjustment] = useState('');
  const [history, setHistory] = useState([
    { time: 'Today, 10:15 AM', product: 'Fresh Red Tomatoes', action: 'Increased stock', qty: '+50 kg', user: 'Ramesh (Self)' },
    { time: 'Today, 09:30 AM', product: 'Shimla Apples', action: 'Reserved for Order #12', qty: '-15 kg', user: 'System (Auto)' },
    { time: 'Yesterday, 04:00 PM', product: 'Basmati Paddy', action: 'Sold to Wholesale Buyer', qty: '-450 kg', user: 'System (Auto)' },
    { time: 'Yesterday, 11:00 AM', product: 'Fresh Garlic Bulbs', action: 'Decreased stock (damaged)', qty: '-5 kg', user: 'Ramesh (Self)' },
  ]);
  const [showHistory, setShowHistory] = useState(false);

  const handleAdjust = (type: 'add' | 'subtract') => {
    if (!selectedId || !adjustment) return;
    const qty = parseInt(adjustment);
    if (isNaN(qty) || qty <= 0) return;

    setInventory(inventory.map(item => {
      if (item.id === selectedId) {
        const nextVal = type === 'add' ? item.available + qty : Math.max(0, item.available - qty);
        // Log transaction
        const log = {
          time: 'Just now',
          product: item.name,
          action: type === 'add' ? 'Manually added stock' : 'Manually reduced stock',
          qty: `${type === 'add' ? '+' : '-'}${qty} kg`,
          user: 'Ramesh (Self)',
        };
        setHistory([log, ...history]);
        return {
          ...item,
          available: nextVal,
        };
      }
      return item;
    }));

    setAdjustment('');
    setSelectedId(null);
  };

  const downloadReport = () => {
    alert('Generating warehouse inventory excel ledger sheet... Download started.');
  };

  const totalStockVal = inventory.reduce((sum, item) => sum + item.available, 0);
  const lowStockCount = inventory.filter(item => item.available <= item.minLimit && item.available > 0).length;
  const outOfStockCount = inventory.filter(item => item.available === 0).length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <SectionHeader title="Inventory Tracker" desc="Control warehouse storage bins, adjust stock, verify batch numbers, and preview stock logs." />
        <div style={{ display: 'flex', gap: 10 }}>
          <button onClick={() => setShowHistory(!showHistory)} style={btnStyle('#F1F5F9', C.text)}>
            <History size={16} /> {showHistory ? 'Hide Logs' : 'Stock Logs'}
          </button>
          <button onClick={downloadReport} style={btnStyle(C.primary)}>
            <FileSpreadsheet size={16} /> Excel Report
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        {[
          { label: 'Total Stock Available', value: `${totalStockVal} kg`, desc: 'Across all active varieties', color: C.primary, icon: '📦' },
          { label: 'Low Stock Alerts', value: `${lowStockCount} Products`, desc: 'Approaching min threshold limit', color: C.amber, icon: '⚠️' },
          { label: 'Out of Stock Bins', value: `${outOfStockCount} Products`, desc: 'Needs immediate harvest listing', color: C.red, icon: '🚨' },
        ].map(kpi => (
          <div key={kpi.label} style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: C.muted }}>{kpi.label}</span>
              <span style={{ fontSize: 18 }}>{kpi.icon}</span>
            </div>
            <div style={{ fontSize: 24, fontWeight: 900, color: C.text, marginBottom: 4 }}>{kpi.value}</div>
            <span style={{ fontSize: 11, color: C.muted }}>{kpi.desc}</span>
          </div>
        ))}
      </div>

      {/* Stock Adjust Module */}
      {selectedId && (
        <div style={{ ...cardStyle, background: '#EFF6FF', borderColor: '#BFDBFE', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <div>
            <strong style={{ fontSize: 13, color: '#1E40AF', display: 'block', marginBottom: 2 }}>Quick Adjust:</strong>
            <span style={{ fontSize: 12, color: '#1E40AF' }}>Adjusting availability count for: <strong>{inventory.find(i => i.id === selectedId)?.name}</strong></span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <input
              type="number"
              value={adjustment}
              onChange={e => setAdjustment(e.target.value)}
              placeholder="Qty in kg"
              style={{ ...inpStyle, width: 120 }}
            />
            <button onClick={() => handleAdjust('add')} style={btnStyle(C.primary)}>
              <Plus size={14} /> Add
            </button>
            <button onClick={() => handleAdjust('subtract')} style={btnStyle(C.red)}>
              <Minus size={14} /> Deduct
            </button>
            <button onClick={() => setSelectedId(null)} style={btnStyle('#F1F5F9', C.text)}>✕</button>
          </div>
        </div>
      )}

      {/* Stock logs panel */}
      {showHistory && (
        <div style={{ ...cardStyle, background: '#F8FAFC' }}>
          <strong style={{ fontSize: 13, color: C.text, display: 'block', marginBottom: 12 }}>Stock History Logbook</strong>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxHeight: 180, overflowY: 'auto' }}>
            {history.map((h, idx) => (
              <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#FFFFFF', border: `1px solid ${C.border}`, borderRadius: 10, fontSize: 11 }}>
                <div>
                  <span style={{ color: C.muted, marginRight: 8 }}>{h.time}</span>
                  <strong style={{ color: C.text, marginRight: 6 }}>{h.product}</strong>
                  <span style={{ color: C.muted }}>({h.action} by {h.user})</span>
                </div>
                <span style={{ fontWeight: 800, color: h.qty.startsWith('+') ? C.primary : C.red }}>{h.qty}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inventory table */}
      <div style={{ ...cardStyle, padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={tableThStyle}>Product / Batch</th>
              <th style={tableThStyle}>Available</th>
              <th style={tableThStyle}>Reserved</th>
              <th style={tableThStyle}>Sold Today</th>
              <th style={tableThStyle}>Expiry Date</th>
              <th style={tableThStyle}>Alert Status</th>
              <th style={tableThStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {inventory.map(item => {
              const isLow = item.available <= item.minLimit && item.available > 0;
              const isOut = item.available === 0;
              return (
                <tr key={item.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                  <td style={tableTdStyle}>
                    <div>
                      <strong style={{ display: 'block' }}>{item.name}</strong>
                      <span style={{ fontSize: 10, color: C.muted, fontFamily: 'monospace' }}>Batch: {item.batchNo}</span>
                    </div>
                  </td>
                  <td style={tableTdStyle}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4, width: 140 }}>
                      <span style={{ fontWeight: 700 }}>{item.available} kg</span>
                      <ProgressBar pct={(item.available / item.capacity) * 100} color={isOut ? C.red : isLow ? C.amber : C.primary} />
                    </div>
                  </td>
                  <td style={tableTdStyle}>{item.reserved} kg</td>
                  <td style={tableTdStyle}>{item.sold} kg</td>
                  <td style={tableTdStyle}>{item.expiryDate}</td>
                  <td style={tableTdStyle}>
                    {isOut ? (
                      <Pill text="Out of Stock" color="rose" />
                    ) : isLow ? (
                      <Pill text="Low Stock Alert" color="amber" />
                    ) : (
                      <Pill text="Optimal Levels" color="green" />
                    )}
                  </td>
                  <td style={tableTdStyle}>
                    <button onClick={() => setSelectedId(item.id)} style={{ ...btnStyle('#EFF6FF', '#1D4ED8'), padding: '6px 12px', fontSize: 11 }}>
                      Adjust Stock
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
