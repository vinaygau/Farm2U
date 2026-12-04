import { TrendingDown, Sprout, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

const advantages = [
  {
    Icon: TrendingDown,
    metric: "32%",
    metricLabel: "AVG. SAVING",
    title: "Farm Direct Pricing",
    desc: "No middlemen, save 20–40% on wholesale rates. Transparent pricing updated in real-time from verified mandis.",
  },
  {
    Icon: Sprout,
    metric: "6 hrs",
    metricLabel: "FARM TO GATE",
    title: "Fresh Daily Harvest",
    desc: "Harvested the morning of dispatch. Cold-chain logistics ensure peak freshness at your doorstep.",
    highlight: true,
  },
  {
    Icon: ShieldCheck,
    metric: "99.2%",
    metricLabel: "PASS RATE",
    title: "Guaranteed Quality",
    desc: "Grade-checked and shelf-life assured. Every batch inspected at our quality centers before dispatch.",
  },
];

export default function ProcurementAdvantage() {
  return (
    <section style={{ backgroundColor: '#FAFAFA', padding: '96px 0', borderTop: '1px solid #F0F0F0' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          style={{ textAlign: 'center', marginBottom: 64 }}
        >
          <span style={{ display: 'inline-block', backgroundColor: '#FFF0EE', color: '#FF3B30', fontSize: 11, fontWeight: 700, padding: '6px 16px', borderRadius: 999, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 20 }}>
            Why Choose Us
          </span>
          <h2 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)', fontWeight: 800, color: '#111', letterSpacing: '-0.02em' }}>
            The procurement advantage
          </h2>
        </motion.div>

        {/* Cards Grid */}
        <div className="business-advantage-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))', gap: 24 }}>
          {advantages.map((adv, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.5 }}
              whileHover={{ y: -6 }}
              style={{
                backgroundColor: '#FFFFFF',
                borderRadius: 24,
                padding: 40,
                border: adv.highlight ? '1px solid #FFCDD2' : '1px solid #F0F0F0',
                boxShadow: adv.highlight ? '0 8px 32px rgba(255,59,48,0.06)' : '0 4px 20px rgba(0,0,0,0.03)',
                transition: 'box-shadow 0.3s, transform 0.3s',
                cursor: 'default',
              }}
            >
              {/* Top: icon + metric */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 48 }}>
                <div style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: '#09915F', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <adv.Icon style={{ width: 24, height: 24, color: '#fff' }} />
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 28, fontWeight: 900, color: '#FF3B30' }}>{adv.metric}</div>
                  <div style={{ fontSize: 10, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.1em', marginTop: 2 }}>{adv.metricLabel}</div>
                </div>
              </div>

              {/* Content */}
              <h3 style={{ fontSize: 19, fontWeight: 700, color: '#111', marginBottom: 12 }}>{adv.title}</h3>
              <p style={{ fontSize: 15, color: '#6B7280', lineHeight: 1.7 }}>{adv.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

