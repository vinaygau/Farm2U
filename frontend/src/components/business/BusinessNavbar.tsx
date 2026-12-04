import { Leaf, ShoppingCart, Settings, Menu, X } from 'lucide-react';
import { useState } from 'react';

interface BusinessNavbarProps {
  onTabChange: (tab: 'shop' | 'mandi' | 'business') => void;
}

export default function BusinessNavbar({ onTabChange }: BusinessNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav 
      style={{ backgroundColor: '#E8EDE9' }}
      className="business-nav w-full sticky top-0 z-50"
    >
      <div 
        style={{ maxWidth: 1280 }}
        className="business-nav-inner mx-auto px-6 h-16 flex items-center justify-between"
      >
        {/* Logo */}
        <div 
          className="business-nav-brand flex items-center gap-3 cursor-pointer" 
          onClick={() => onTabChange('shop')}
        >
          <div 
            style={{ backgroundColor: '#FF3B30', width: 40, height: 40 }}
            className="rounded-full flex items-center justify-center"
          >
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <span style={{ color: '#111', fontSize: 18, fontWeight: 700 }}>
            Farm Fresh Direct
          </span>
        </div>

        {/* Desktop Nav — NO Shop/Mandi */}
        <div className="hidden md:flex items-center gap-8">
          <span style={{ color: '#111', fontWeight: 700, fontSize: 15 }}>
            Business
          </span>
        </div>

        {/* Right Actions */}
        <div className="business-nav-actions flex items-center gap-5">
          <div className="business-nav-cart relative cursor-pointer" aria-label="Shopping basket">
            <ShoppingCart style={{ width: 20, height: 20, color: '#555' }} />
            <span 
              style={{ backgroundColor: '#FF3B30', width: 16, height: 16, fontSize: 10, top: -6, right: -6 }}
              className="absolute rounded-full text-white font-bold flex items-center justify-center"
            >
              3
            </span>
          </div>
          <Settings style={{ width: 20, height: 20, color: '#555' }} className="business-nav-settings cursor-pointer" />
          <button 
            style={{ backgroundColor: '#FF3B30', fontSize: 14, fontWeight: 700 }}
            className="business-nav-signin hidden md:block text-white px-5 py-2 rounded-full"
          >
            Sign in
          </button>
          {/* Mobile hamburger */}
          <button aria-label={mobileOpen ? 'Close menu' : 'Open menu'} className="business-nav-menu md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X style={{ width: 24, height: 24, color: '#333' }} /> : <Menu style={{ width: 24, height: 24, color: '#333' }} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div style={{ backgroundColor: '#E8EDE9' }} className="md:hidden px-6 pb-4 border-t border-black/5">
          <div className="py-3">
            <span style={{ color: '#111', fontWeight: 700, fontSize: 15 }}>Business</span>
          </div>
        </div>
      )}
    </nav>
  );
}
