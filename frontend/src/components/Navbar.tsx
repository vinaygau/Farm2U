import { useState, useEffect } from 'react';
import { ShoppingCart, Bell, User, Settings, Leaf, Menu, X } from 'lucide-react';

interface NavbarProps {
  activeTab: 'shop' | 'mandi' | 'business';
  setActiveTab: (tab: 'shop' | 'mandi' | 'business') => void;
  cartCount: number;
  openCart: () => void;
  onOpenProfile: () => void;
}

export default function Navbar({ activeTab, setActiveTab, cartCount, openCart, onOpenProfile }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 w-full h-16 z-50 transition-all duration-300 border-b ${
      isScrolled 
        ? 'bg-bgDark/80 backdrop-blur-md border-white/10' 
        : 'bg-bgDark border-transparent'
    }`}>
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        
        {/* Left: Brand Logo */}
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('business')}>
          <div className="w-9 h-9 bg-red-500 rounded-full flex items-center justify-center text-white">
            <Leaf className="w-5 h-5" />
          </div>
          <span className="text-white font-bold text-lg tracking-tight">Farm Fresh Direct</span>
        </div>

        {/* Center: Navigation Links */}
        <div className="hidden md:flex items-center gap-1">
          {(['shop', 'mandi', 'business'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                activeTab === tab
                  ? 'bg-primaryGreen/10 text-primaryGreen font-semibold'
                  : 'text-textMuted hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Right: Actions */}
        <div className="hidden md:flex items-center gap-4">
          <button 
            onClick={openCart} 
            className="w-10 h-10 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-white hover:bg-white/10 hover:border-white/20 transition-all duration-200 relative"
            aria-label="Shopping Cart"
          >
            <ShoppingCart className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center border-2 border-bgDark">
                {cartCount}
              </span>
            )}
          </button>

          <button 
            className="w-10 h-10 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-white hover:bg-white/10 hover:border-white/20 transition-all duration-200 relative"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-yellow-500 rounded-full" />
          </button>

          <button 
            onClick={onOpenProfile}
            className="w-10 h-10 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-white hover:bg-white/10 hover:border-white/20 transition-all duration-200"
            aria-label="User Profile"
          >
            <User className="w-5 h-5" />
          </button>

          <button 
            className="w-10 h-10 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-white hover:bg-white/10 hover:border-white/20 transition-all duration-200"
            aria-label="Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>

        {/* Mobile Menu Button */}
        <div className="flex md:hidden items-center gap-2">
          <button 
            onClick={openCart} 
            className="w-9 h-9 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-white relative"
          >
            <ShoppingCart className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="w-9 h-9 rounded-full border border-white/10 bg-white/5 flex items-center justify-center text-white"
            aria-label="Toggle Menu"
          >
            {isMobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

      </div>

      {/* Mobile Navigation Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden w-full bg-bgDark border-b border-white/10 px-4 py-4 flex flex-col gap-2">
          {(['shop', 'mandi', 'business'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => {
                setActiveTab(tab);
                setIsMobileMenuOpen(false);
              }}
              className={`w-full text-left px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                activeTab === tab
                  ? 'bg-primaryGreen/10 text-primaryGreen font-semibold'
                  : 'text-textMuted hover:text-white'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>
      )}
    </nav>
  );
}
