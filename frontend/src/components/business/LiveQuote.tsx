import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

export default function LiveQuote() {
  const bids = [
    { name: "Green Valley Farms", initials: "GV", rating: "4.9", delivery: "24 hrs", price: 18, best: true, bgColor: "#09915F" },
    { name: "Sunrise Organic Co-op", initials: "SO", rating: "4.7", delivery: "36 hrs", price: 17, best: false, bgColor: "#FB8C00" },
    { name: "Hillside Growers", initials: "HG", rating: "4.5", delivery: "48 hrs", price: 16, best: false, bgColor: "#64748B" },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: 24,
        boxShadow: '0 20px 60px -15px rgba(0,0,0,0.35)',
        overflow: 'hidden',
        width: '100%',
      }}
    >
      {/* Header */}
      <div style={{ padding: '24px 24px 16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: '#E0F7EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>
            </div>
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Live Quote</p>
              <p style={{ fontSize: 14, fontWeight: 700, color: '#111', marginTop: 2 }}>Tomato · 500 kg</p>
            </div>
          </div>
          <span style={{ backgroundColor: '#E0F7EB', color: '#09915F', padding: '6px 12px', borderRadius: 999, fontSize: 12, fontWeight: 700 }}>
            3 bids in
          </span>
        </div>
      </div>

      {/* Bids */}
      <div style={{ padding: '0 24px 20px', display: 'flex', flexDirection: 'column', gap: 10 }}>
        {bids.map((bid, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.7 + i * 0.15, duration: 0.4 }}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: 14,
              borderRadius: 16,
              border: bid.best ? '2px solid #22C55E' : '2px solid transparent',
              backgroundColor: bid.best ? '#F0FDF4' : '#F9FAFB',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 40, height: 40, borderRadius: '50%', backgroundColor: bid.bgColor, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: 12 }}>
                {bid.initials}
              </div>
              <div>
                <p style={{ fontSize: 14, fontWeight: 700, color: '#111' }}>{bid.name}</p>
                <p style={{ fontSize: 12, color: '#9CA3AF', marginTop: 2, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Star style={{ width: 12, height: 12 }} fill="#F59E0B" color="#F59E0B" /> {bid.rating} · {bid.delivery}
                </p>
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <p style={{ fontSize: 16, fontWeight: 700, color: '#111' }}>₹{bid.price}<span style={{ fontSize: 12, fontWeight: 500, color: '#9CA3AF' }}>/kg</span></p>
              {bid.best && <p style={{ fontSize: 10, fontWeight: 800, color: '#09915F', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 2 }}>BEST</p>}
            </div>
          </motion.div>
        ))}
      </div>

      {/* CTA Button */}
      <div style={{ padding: '0 24px 24px' }}>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          style={{
            width: '100%',
            backgroundColor: '#09915F',
            color: '#fff',
            padding: '16px 0',
            borderRadius: 16,
            fontWeight: 700,
            fontSize: 14,
            border: 'none',
            cursor: 'pointer',
          }}
        >
          Accept best bid · save ₹1,000
        </motion.button>
      </div>
    </motion.div>
  );
}
