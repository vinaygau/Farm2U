import { motion } from 'framer-motion';
import BusinessNavbar from './BusinessNavbar';
import BusinessHero from './BusinessHero';
import TargetAudience from './TargetAudience';
import ProcurementAdvantage from './ProcurementAdvantage';
import BusinessFooter from './BusinessFooter';

interface BusinessPortalProps {
  onTabChange: (tab: 'shop' | 'mandi' | 'business') => void;
}

export default function BusinessPortal({ onTabChange }: BusinessPortalProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className="business-portal"
      style={{ backgroundColor: '#fff', minHeight: '100vh' }}
    >
      {/* Sticky Navbar — Business only, no Shop/Mandi */}
      <BusinessNavbar onTabChange={onTabChange} />

      <main>
        {/* Hero + Live Quote (2-col grid) */}
        <BusinessHero />

        {/* "Trusted by" banner */}
        <div style={{ backgroundColor: '#041F12', borderTop: '1px solid rgba(255,255,255,0.05)', padding: '18px 24px', textAlign: 'center' }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: '#4B5563', textTransform: 'uppercase', letterSpacing: '0.18em' }}>
            Trusted by leading hospitality &amp; retail brands
          </p>
        </div>

        {/* Target audience grid */}
        <TargetAudience />

        {/* Procurement advantage cards */}
        <ProcurementAdvantage />
      </main>

      {/* Footer with "Back to Shop" */}
      <BusinessFooter onTabChange={onTabChange} />
    </motion.div>
  );
}

