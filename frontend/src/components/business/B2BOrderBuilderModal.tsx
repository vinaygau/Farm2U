import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';

interface Props {
  initialMode?: 'bulk' | 'subscription' | 'emergency';
  onClose: () => void;
  onSuccess: (orderSummary: string) => void;
}

const BULK_ITEMS = [
  { name: 'Fresh Roma Tomatoes', unit: 'kg', basePrice: 32, tiers: '100+ kg @ ₹28/kg' },
  { name: 'Local area Red Onions', unit: 'kg', basePrice: 40, tiers: '150+ kg @ ₹34/kg' },
  { name: 'Baking Potatoes', unit: 'kg', basePrice: 26, tiers: '200+ kg @ ₹22/kg' },
  { name: 'Fresh Spinach', unit: 'bunch', basePrice: 20, tiers: '50+ bunch @ ₹16/bunch' },
  { name: 'Ooty Carrots', unit: 'kg', basePrice: 48, tiers: '80+ kg @ ₹42/kg' },
  { name: 'Green Capsicum', unit: 'kg', basePrice: 55, tiers: '50+ kg @ ₹46/kg' },
];

export const B2BOrderBuilderModal: React.FC<Props> = ({ initialMode = 'bulk', onClose, onSuccess }) => {
  const [mode, setMode] = useState<'bulk' | 'subscription' | 'emergency'>(initialMode);
  const [quantities, setQuantities] = useState<Record<string, number>>({
    'Fresh Roma Tomatoes': 100,
    'Local area Red Onions': 150,
  });

  const [frequency, setFrequency] = useState('Daily (Morning 6:00 AM)');
  const [startDate, setStartDate] = useState('2026-08-01');
  const [endDate, setEndDate] = useState('2026-12-31');
  const [emergencyReason, setEmergencyReason] = useState('Kitchen stock depleted due to unexpected weekend banquet banquet rush');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const calculateTotal = () => {
    return Object.entries(quantities).reduce((acc, [item, qty]) => {
      const match = BULK_ITEMS.find(b => b.name === item);
      const price = match ? match.basePrice * 0.85 : 30; // Apply B2B tier discount
      return acc + price * qty;
    }, 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      if (mode === 'emergency') {
        onSuccess('Emergency 2-Hour Shortage Request broadcasted to 14 nearby farmers!');
      } else if (mode === 'subscription') {
        onSuccess('Recurring B2B Subscription Schedule created successfully!');
      } else {
        onSuccess('One-Time B2B Bulk Order confirmed!');
      }
    }, 1000);
  };

  return (
    <div className="modal-overlay open" onClick={onClose} style={{ zIndex: 1150, background: 'rgba(15,23,42,0.75)', backdropFilter: 'blur(6px)' }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 720,
          background: '#FFFFFF',
          borderRadius: 24,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
          overflow: 'hidden',
          border: '1px solid #E2E8F0',
        }}
      >
        {/* Header Mode Switcher */}
        <div style={{ background: '#0F172A', padding: '20px 28px', color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 10, fontWeight: 900, color: '#38BDF8', letterSpacing: '0.1em', textTransform: 'uppercase' }}>B2B PROCUREMENT ENGINE</div>
            <h3 style={{ fontSize: 18, fontWeight: 900, margin: '2px 0 0', color: '#fff' }}>Configure Wholesale Bulk Supply</h3>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', width: 32, height: 32, borderRadius: '50%', color: '#fff', cursor: 'pointer', fontWeight: 900 }}>✕</button>
        </div>

        {/* Mode Selector Tabs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
          {[
            { id: 'bulk', label: 'One-Time Bulk Order', color: '#0F172A' },
            { id: 'subscription', label: 'Recurring Subscription', color: '#DC2626' },
            { id: 'emergency', label: 'Emergency 2-Hour Drop', color: '#991B1B' },
          ].map(m => (
            <button
              key={m.id}
              onClick={() => setMode(m.id as any)}
              style={{
                background: mode === m.id ? '#FFFFFF' : 'transparent',
                color: mode === m.id ? m.color : '#64748B',
                border: 'none',
                borderBottom: mode === m.id ? `3px solid ${m.color}` : 'none',
                padding: '14px',
                fontWeight: mode === m.id ? 900 : 700,
                fontSize: 12,
                cursor: 'pointer'
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 20 }}>
          
          {/* Emergency Order Form Special Notice */}
          {mode === 'emergency' && (
            <div style={{ background: '#FEF2F2', border: '1px solid #FCA5A5', borderRadius: 14, padding: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#991B1B', fontWeight: 900, fontSize: 13, marginBottom: 4 }}>
                <Zap size={18} fill="#991B1B" /> Emergency High-Priority Dispatch Requested
              </div>
              <p style={{ fontSize: 11, color: '#7F1D1D', margin: 0 }}>
                This order will trigger an urgent push broadcast to 14 nearby farmer co-ops for expedited harvesting and pickup within 120 minutes.
              </p>
              <div style={{ marginTop: 10 }}>
                <label style={{ fontSize: 10, fontWeight: 800, color: '#7F1D1D', display: 'block', marginBottom: 4 }}>Emergency Reason</label>
                <input
                  type="text"
                  value={emergencyReason}
                  onChange={e => setEmergencyReason(e.target.value)}
                  style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid #FCA5A5', fontSize: 12, outline: 'none', boxSizing: 'border-box' }}
                />
              </div>
            </div>
          )}

          {/* Subscription Schedule Parameters */}
          {mode === 'subscription' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, background: '#F8FAFC', padding: 16, borderRadius: 14, border: '1px solid #E2E8F0' }}>
              <div>
                <label style={{ fontSize: 10, fontWeight: 800, color: '#64748B', display: 'block', marginBottom: 4 }}>Delivery Frequency</label>
                <select value={frequency} onChange={e => setFrequency(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11, background: '#fff' }}>
                  <option value="Daily (Morning 6:00 AM)">Daily (Morning 6:00 AM)</option>
                  <option value="Mon, Wed, Fri (Morning 6:00 AM)">Mon, Wed, Fri (Morning 6:00 AM)</option>
                  <option value="Tue, Thu, Sat (Morning 6:00 AM)">Tue, Thu, Sat (Morning 6:00 AM)</option>
                  <option value="Weekly (Monday Morning)">Weekly (Monday Morning)</option>
                </select>
              </div>
              <div>
                <label style={{ fontSize: 10, fontWeight: 800, color: '#64748B', display: 'block', marginBottom: 4 }}>Start Date</label>
                <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11, background: '#fff' }} />
              </div>
              <div>
                <label style={{ fontSize: 10, fontWeight: 800, color: '#64748B', display: 'block', marginBottom: 4 }}>End Date</label>
                <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} style={{ width: '100%', padding: '8px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11, background: '#fff' }} />
              </div>
            </div>
          )}

          {/* Bulk Item Picker List */}
          <div>
            <label style={{ fontSize: 11, fontWeight: 900, color: '#0F172A', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 10 }}>
              Select Bulk Vegetables & Quantities
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, maxHeight: 220, overflowY: 'auto', paddingRight: 4 }}>
              {BULK_ITEMS.map(item => {
                const currentQty = quantities[item.name] || 0;
                return (
                  <div key={item.name} style={{ background: currentQty > 0 ? '#FFF1F2' : '#F8FAFC', border: currentQty > 0 ? '1px solid #FECACA' : '1px solid #E2E8F0', borderRadius: 12, padding: 12, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 800, fontSize: 12, color: '#0F172A' }}>{item.name}</div>
                      <div style={{ fontSize: 10, color: '#DC2626', fontWeight: 800 }}>{item.tiers}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <button
                        type="button"
                        onClick={() => setQuantities(q => ({ ...q, [item.name]: Math.max(0, (q[item.name] || 0) - 20) }))}
                        style={{ width: 26, height: 26, borderRadius: 6, border: '1px solid #CBD5E1', background: '#fff', fontWeight: 900, cursor: 'pointer' }}
                      >-</button>
                      <span style={{ fontSize: 12, fontWeight: 900, width: 36, textAlign: 'center' }}>{currentQty} {item.unit}</span>
                      <button
                        type="button"
                        onClick={() => setQuantities(q => ({ ...q, [item.name]: (q[item.name] || 0) + 20 }))}
                        style={{ width: 26, height: 26, borderRadius: 6, border: 'none', background: '#DC2626', color: '#fff', fontWeight: 900, cursor: 'pointer' }}
                      >+</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Grand Total & Confirmation */}
          <div style={{ borderTop: '1px solid #E2E8F0', paddingTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>Estimated Order Total (B2B Volume Tier Pricing)</div>
              <div style={{ fontSize: 22, fontWeight: 900, color: '#0F172A' }}>₹{calculateTotal().toLocaleString()}</div>
            </div>
            <button
              type="submit"
              disabled={isSubmitting || calculateTotal() === 0}
              style={{
                background: mode === 'emergency' ? 'linear-gradient(135deg, #991B1B, #7F1D1D)' : 'linear-gradient(135deg, #DC2626, #991B1B)',
                color: '#fff',
                border: 'none',
                borderRadius: 12,
                padding: '14px 28px',
                fontWeight: 900,
                fontSize: 14,
                cursor: isSubmitting ? 'not-allowed' : 'pointer',
                boxShadow: '0 4px 14px rgba(220,38,38,0.3)'
              }}
            >
              {isSubmitting ? 'Processing Request...' : mode === 'emergency' ? 'Broadcast Emergency Order →' : 'Confirm & Schedule Delivery →'}
            </button>
          </div>

        </form>
      </motion.div>
    </div>
  );
};
