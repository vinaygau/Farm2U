import { Building2, UtensilsCrossed, Hotel, PartyPopper, CalendarDays, Briefcase, HeartPulse, GraduationCap, ChefHat, ShoppingCart, Store, Home, Factory, HeartHandshake } from 'lucide-react';
import { motion } from 'framer-motion';

const audiences = [
  { name: "Hotels", Icon: Building2, color: "#FF3B30" },
  { name: "Restaurants", Icon: UtensilsCrossed, color: "#FF9500" },
  { name: "Resorts", Icon: Hotel, color: "#FFCC00" },
  { name: "Wedding Caterers", Icon: PartyPopper, color: "#FF2D55" },
  { name: "Event Organizers", Icon: CalendarDays, color: "#FF2D55" },
  { name: "Corporate Cafeterias", Icon: Briefcase, color: "#007AFF" },
  { name: "Hospitals", Icon: HeartPulse, color: "#FF3B30" },
  { name: "Schools & Colleges", Icon: GraduationCap, color: "#007AFF" },
  { name: "Cloud Kitchens", Icon: ChefHat, color: "#00C7BE" },
  { name: "Grocery Stores", Icon: ShoppingCart, color: "#34C759" },
  { name: "Supermarkets", Icon: Store, color: "#34C759" },
  { name: "Hostels", Icon: Home, color: "#AF52DE" },
  { name: "Food Processing", Icon: Factory, color: "#8E8E93" },
  { name: "NGOs", Icon: HeartHandshake, color: "#AF52DE" },
];

interface Props {
  onSelectCategory?: (cat: string) => void;
}

export default function TargetAudience({ onSelectCategory }: Props) {
  return (
    <section style={{ backgroundColor: '#FFFFFF', padding: '80px 0' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
        
        {/* Heading */}
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)', fontWeight: 800, color: '#111', margin: '0 0 12px', letterSpacing: '-0.02em' }}
          >
            Built for every kitchen that buys big
          </motion.h2>
          <p style={{ fontSize: 14, color: '#64748B', maxWidth: 600, margin: '0 auto' }}>
            Click your kitchen or institution type below to access your dedicated B2B bulk ordering portal and recurring delivery calendar.
          </p>
        </div>

        {/* Grid */}
        <div className="business-audience-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 120px), 1fr))', gap: 16, maxWidth: 960, margin: '0 auto 36px' }}>
          {audiences.map((item, i) => (
            <motion.div
              key={i}
              onClick={() => onSelectCategory?.(item.name)}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.03, duration: 0.3 }}
              whileHover={{ y: -6, boxShadow: '0 12px 32px rgba(220,38,38,0.12)', borderColor: '#FECACA' }}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                backgroundColor: '#FFFFFF', border: '1px solid #F0F0F0', borderRadius: 24,
                padding: '24px 8px', cursor: 'pointer', transition: 'all 0.2s ease',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              }}
            >
              <div style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: item.color, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
                <item.Icon style={{ width: 26, height: 26, color: '#fff' }} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#1E293B', textAlign: 'center', lineHeight: 1.3 }}>
                {item.name}
              </span>
            </motion.div>
          ))}
        </div>

        {/* Primary CTA Button directly inside "Built for every kitchen that buys big" section */}
        <div style={{ textAlign: 'center' }}>
          <button className="business-audience-cta"
            onClick={() => onSelectCategory?.('Restaurants')}
            style={{
              background: 'linear-gradient(135deg, #DC2626 0%, #991B1B 100%)',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: 16,
              padding: '16px 36px',
              fontWeight: 900,
              fontSize: 15,
              cursor: 'pointer',
              boxShadow: '0 8px 24px rgba(220,38,38,0.3)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              transition: 'transform 0.2s ease'
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-2px)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; }}
          >
            Open B2B Bulk Subscription & Procurement Portal →
          </button>
        </div>

      </div>
    </section>
  );
}

