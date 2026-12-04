import { Leaf } from 'lucide-react';

interface BusinessFooterProps {
  onTabChange: (tab: 'shop' | 'mandi' | 'business') => void;
}

const footerLinks = {
  Platform: ["Live Mandi Prices", "Bulk Procurement", "Supplier Network", "Contract Farming"],
  Company: ["About Us", "Careers", "Press", "Contact"],
  Legal: ["Terms of Service", "Privacy Policy", "Refund Policy", "Security"],
};

export default function BusinessFooter({ onTabChange }: BusinessFooterProps) {
  return (
    <footer className="business-footer" style={{ backgroundColor: '#041F12', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 72, paddingBottom: 40 }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>

        {/* Top Grid */}
        <div className="business-footer-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 160px), 1fr))', gap: 48, marginBottom: 64 }}>
          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
              <div style={{ width: 32, height: 32, borderRadius: '50%', backgroundColor: '#22C55E', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Leaf style={{ width: 16, height: 16, color: '#fff' }} />
              </div>
              <span style={{ color: '#fff', fontWeight: 700, fontSize: 15 }}>Farm Fresh Direct</span>
            </div>
            <p style={{ fontSize: 13, color: '#6B7280', lineHeight: 1.6, maxWidth: 220 }}>
              Intelligent B2B marketplace for hospitality and food services. Farm to kitchen, streamlined.
            </p>
            <button
              onClick={() => onTabChange('shop')}
              style={{ marginTop: 16, fontSize: 12, color: '#6B7280', textDecoration: 'underline', background: 'none', border: 'none', cursor: 'pointer' }}
            >
              ← Back to Shop
            </button>
          </div>

          {/* Link Columns */}
          {Object.entries(footerLinks).map(([title, links]) => (
            <div key={title}>
              <h4 style={{ color: '#fff', fontWeight: 600, fontSize: 14, marginBottom: 20 }}>{title}</h4>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: 12 }}>
                {links.map((link) => (
                  <li key={link}>
                    <a href="#" style={{ color: '#6B7280', fontSize: 13, textDecoration: 'none' }}
                      onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
                      onMouseLeave={e => (e.currentTarget.style.color = '#6B7280')}
                    >
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 32, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
          <p style={{ fontSize: 12, color: '#4B5563' }}>© 2026 Farm Fresh Direct. All rights reserved.</p>
          <div style={{ display: 'flex', gap: 24 }}>
            {["Twitter", "LinkedIn", "Instagram"].map((s) => (
              <a key={s} href="#" style={{ fontSize: 12, color: '#4B5563', textDecoration: 'none' }}
                onMouseEnter={e => (e.currentTarget.style.color = '#fff')}
                onMouseLeave={e => (e.currentTarget.style.color = '#4B5563')}
              >
                {s}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

