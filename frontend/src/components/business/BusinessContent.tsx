import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BusinessHero from './BusinessHero';
import TargetAudience from './TargetAudience';
import ProcurementAdvantage from './ProcurementAdvantage';
import BusinessFooter from './BusinessFooter';
import { B2BRegistrationModal, type B2BPartnerAccount } from './B2BRegistrationModal';
import { B2BDashboardPortal } from './B2BDashboardPortal';
import { B2BOrderBuilderModal } from './B2BOrderBuilderModal';
import { syncGetEnterpriseProfiles, syncSaveEnterpriseProfile } from '../../supabaseClient';

interface BusinessContentProps {
  onTabChange: (tab: 'shop' | 'mandi' | 'business') => void;
  onPortalStateChange?: (active: boolean) => void;
}

export default function BusinessContent({ onTabChange, onPortalStateChange }: BusinessContentProps) {
  // Persistent B2B Enterprise Profiles Store (indexed by category)
  const [enterpriseStore, setEnterpriseStore] = useState<Record<string, B2BPartnerAccount>>(() => {
    try {
      const saved = localStorage.getItem('f2u_b2b_enterprises');
      if (saved) return JSON.parse(saved);
      const single = localStorage.getItem('f2u_b2b_partner');
      if (single) {
        const parsed = JSON.parse(single);
        return { [parsed.category]: parsed };
      }
    } catch (e) {
      console.error('Error loading enterprise profiles:', e);
    }
    return {};
  });

  const [partnerAccount, setPartnerAccount] = useState<B2BPartnerAccount | null>(() => {
    try {
      const saved = localStorage.getItem('f2u_b2b_partner');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [showPortal, setShowPortal] = useState<boolean>(false);

  useEffect(() => {
    onPortalStateChange?.(!!partnerAccount && showPortal);
  }, [partnerAccount, showPortal, onPortalStateChange]);

  useEffect(() => {
    async function loadProfiles() {
      const synced = await syncGetEnterpriseProfiles(enterpriseStore);
      setEnterpriseStore(synced);
      localStorage.setItem('f2u_b2b_enterprises', JSON.stringify(synced));
    }
    loadProfiles();
  }, []);

  const [isRegModalOpen, setIsRegModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('Restaurants');
  const [isOrderBuilderOpen, setIsOrderBuilderOpen] = useState(false);
  const [orderBuilderMode, setOrderBuilderMode] = useState<'bulk' | 'subscription' | 'emergency'>('bulk');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [auctions, setAuctions] = useState([
    { id: 1, crop: 'Premium Red Onions', qty: '500 kg', minBid: 20, currentBid: 23.5, timeLeft: '04h 32m', bidder: 'Zomato Hyperpure', historyCount: 8 },
    { id: 2, crop: 'Organic Cherry Tomatoes', qty: '300 kg', minBid: 35, currentBid: 38.0, timeLeft: '01h 15m', bidder: 'BigBasket Wholesale', historyCount: 14 }
  ]);
  const [bidRates, setBidRates] = useState<Record<number, string>>({});

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Simulated live auction bidding activity ticker
  useEffect(() => {
    const t = setInterval(() => {
      setAuctions(prev => prev.map(auc => {
        if (Math.random() > 0.4) {
          const buyers = ['Metro Cash & Carry', 'Reliance Retail', 'Swiggy Instamart', 'Nature\'s Basket', 'Zomato Hyperpure'];
          const randBuyer = buyers[Math.floor(Math.random() * buyers.length)];
          const increment = parseFloat((Math.random() * 1.5 + 0.5).toFixed(1));
          return {
            ...auc,
            currentBid: parseFloat((auc.currentBid + increment).toFixed(1)),
            bidder: randBuyer,
            historyCount: auc.historyCount + 1
          };
        }
        return auc;
      }));
    }, 4500);
    return () => clearInterval(t);
  }, []);

  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
    
    // Check if an enterprise profile exists SPECIFICALLY for this business category
    const categoryProfile = enterpriseStore[cat];

    if (categoryProfile) {
      // Profile exists specifically for this category! Open ONLY this category's enterprise portal immediately!
      setPartnerAccount(categoryProfile);
      localStorage.setItem('f2u_b2b_partner', JSON.stringify(categoryProfile));
      setShowPortal(true);
      showToast(`Opening ${categoryProfile.businessName} (${cat} Enterprise Hub)`);
    } else {
      // No profile registered yet for THIS specific category: Display onboarding & registration form for this category
      setIsRegModalOpen(true);
    }
  };

  const handlePartnerRegistrationSuccess = (newPartner: B2BPartnerAccount) => {
    const updatedStore = { ...enterpriseStore, [newPartner.category]: newPartner };
    setEnterpriseStore(updatedStore);
    localStorage.setItem('f2u_b2b_enterprises', JSON.stringify(updatedStore));
    localStorage.setItem('f2u_b2b_partner', JSON.stringify(newPartner));
    setPartnerAccount(newPartner);
    setShowPortal(true);
    setIsRegModalOpen(false);
    showToast(`Enterprise Profile Verified Permanently! Welcome to ${newPartner.businessName}`);
    syncSaveEnterpriseProfile(newPartner);
  };

  // Switch Account: Return to main view without deleting or clearing enterprise registrations
  const handleResetAccount = () => {
    setShowPortal(false);
    showToast('Returned to main view. Your registered enterprise profiles remain permanently saved.');
  };

  const handleOpenOrderBuilder = (mode: 'bulk' | 'subscription' | 'emergency') => {
    setOrderBuilderMode(mode);
    setIsOrderBuilderOpen(true);
  };

  const handleOrderSuccess = (msg: string) => {
    setIsOrderBuilderOpen(false);
    showToast(msg);
  };

  const handleGoToShop = () => {
    setShowPortal(false);
    onTabChange('shop');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
      style={{ backgroundColor: '#fcfcfc', overflowX: 'hidden' }}
    >
      {/* Toast Notification Banner */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            style={{
              position: 'fixed',
              top: 20,
              right: 20,
              zIndex: 9999,
              background: '#0F172A',
              color: '#FFFFFF',
              padding: '12px 24px',
              borderRadius: 14,
              boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
              fontSize: 13,
              fontWeight: 800,
              border: '1px solid #334155'
            }}
          >
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* IF VERIFIED B2B PARTNER ACCOUNT EXISTS AND SHOW PORTAL IS ACTIVE */}
      {partnerAccount && showPortal ? (
        <B2BDashboardPortal
          partner={partnerAccount}
          onOpenBulkOrder={handleOpenOrderBuilder}
          onBackToOverview={() => setShowPortal(false)}
          onGoToShop={handleGoToShop}
          onResetAccount={handleResetAccount}
        />
      ) : (
        <>
          {/* Enrolled Partner Quick Access Banner on Landing Page */}
          {partnerAccount && (
            <div style={{ background: '#0F172A', color: '#FFFFFF', padding: '12px 24px', textAlign: 'center', fontSize: 13, fontWeight: 700, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12 }}>
              <span>Verified Partner Profile Active: <strong>{partnerAccount.businessName}</strong> ({partnerAccount.category})</span>
              <button
                onClick={() => setShowPortal(true)}
                style={{ background: '#DC2626', color: '#FFFFFF', border: 'none', borderRadius: 8, padding: '6px 14px', fontSize: 12, fontWeight: 900, cursor: 'pointer' }}
              >
                Resume B2B Dashboard →
              </button>
            </div>
          )}

          {/* Hero + Bulk Quote Modal */}
          <BusinessHero />

          {/* Trusted by banner */}
          <div style={{ backgroundColor: '#1C1C1C', borderTop: '1px solid rgba(255,255,255,0.05)', padding: '18px 24px', textAlign: 'center' }}>
            <p style={{ fontSize: 11, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.18em', margin: 0 }}>
              Trusted by leading hospitality &amp; retail brands
            </p>
          </div>

          {/* Live Auction Arena */}
          <section style={{ maxWidth: 1200, margin: '48px auto', padding: '0 24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
              <div>
                <span style={{ fontSize: 10, fontWeight: 800, color: 'var(--red)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 4 }}>B2B Wholesale Auction</span>
                <h2 style={{ fontSize: 24, fontWeight: 900, color: '#1C1C1C', margin: 0 }}>Active Harvest Bid Lots</h2>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#FFF0F1', border: '1px solid #FFD6D8', borderRadius: 20, padding: '6px 14px', color: 'var(--red)', fontSize: 11, fontWeight: 800 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--red)', animation: 'pulse 1.5s infinite' }} />
                LIVE TICKER ACTIVE
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 28 }}>
              {auctions.map(auc => (
                <div key={auc.id} style={{ background: '#fff', borderRadius: 20, border: '1px solid #EAEAEA', padding: 24, boxShadow: '0 4px 16px rgba(0,0,0,0.03)', display: 'flex', flexDirection: 'column', gap: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h4 style={{ margin: 0, fontSize: 16, fontWeight: 900, color: '#1C1C1C' }}>{auc.crop}</h4>
                      <p style={{ margin: '2px 0 0', fontSize: 12, color: '#666' }}>Lot Quantity: <strong>{auc.qty}</strong></p>
                    </div>
                    <span style={{ fontSize: 10, background: '#FFF0F1', color: 'var(--red)', padding: '4px 10px', borderRadius: 20, fontWeight: 800 }}>⏱️ {auc.timeLeft} left</span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, background: '#F9FAFB', padding: 14, borderRadius: 14, border: '1px solid #F0F0F0' }}>
                    <div>
                      <p style={{ fontSize: 9, fontWeight: 800, color: '#999', textTransform: 'uppercase', letterSpacing: '0.04em', margin: '0 0 2px' }}>Opening Bid Rate</p>
                      <span style={{ fontSize: 14, color: '#666', fontWeight: 600 }}>₹{auc.minBid}/kg</span>
                    </div>
                    <div>
                      <p style={{ fontSize: 9, fontWeight: 800, color: '#999', textTransform: 'uppercase', letterSpacing: '0.04em', margin: '0 0 2px' }}>Highest Bid Rate</p>
                      <strong style={{ fontSize: 18, color: 'var(--red)', fontWeight: 900 }}>₹{auc.currentBid}/kg</strong>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, color: '#666' }}>
                    <span>Active Bidder: <strong>{auc.bidder}</strong></span>
                    <span>History: <strong>{auc.historyCount} bids</strong></span>
                  </div>

                  <div style={{ display: 'flex', gap: 10, marginTop: 'auto', borderTop: '1px solid #ECECEC', paddingTop: 16 }}>
                    <input
                      type="number"
                      step="0.5"
                      value={bidRates[auc.id] || ''}
                      onChange={e => setBidRates(p => ({ ...p, [auc.id]: e.target.value }))}
                      placeholder={`Min ₹${(auc.currentBid + 0.5).toFixed(1)}/kg`}
                      style={{ flex: 1, border: '1px solid #E2E8F0', borderRadius: 12, padding: '10px 14px', fontSize: 13, outline: 'none' }}
                    />
                    <button
                      onClick={() => handleSelectCategory('Restaurants')}
                      style={{ background: 'var(--red)', color: '#fff', border: 'none', borderRadius: 12, padding: '10px 20px', fontWeight: 800, fontSize: 13, cursor: 'pointer' }}
                    >
                      Place Bid
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Built for Every Kitchen That Buys Big Section */}
          <TargetAudience onSelectCategory={handleSelectCategory} />

          {/* Procurement advantage */}
          <ProcurementAdvantage />

          {/* Footer */}
          <BusinessFooter onTabChange={onTabChange} />
        </>
      )}

      {/* ── B2B REGISTRATION & VERIFICATION MODAL ── */}
      <AnimatePresence>
        {isRegModalOpen && (
          <B2BRegistrationModal
            initialCategory={selectedCategory}
            onClose={() => setIsRegModalOpen(false)}
            onSuccess={handlePartnerRegistrationSuccess}
          />
        )}
      </AnimatePresence>

      {/* ── B2B BULK & RECURRING SUBSCRIPTION ORDER BUILDER MODAL ── */}
      <AnimatePresence>
        {isOrderBuilderOpen && (
          <B2BOrderBuilderModal
            initialMode={orderBuilderMode}
            onClose={() => setIsOrderBuilderOpen(false)}
            onSuccess={handleOrderSuccess}
          />
        )}
      </AnimatePresence>

    </motion.div>
  );
}
