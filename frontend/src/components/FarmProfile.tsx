import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin, Star, Phone, MessageCircle,
  ShieldCheck, Search, ShoppingCart, CheckCircle,
  UserPlus, UserCheck, ArrowLeft, Leaf, Package
} from 'lucide-react';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  unit: string;
  img: string;
  organic: boolean;
}

export interface FarmDetails {
  id: number;
  name: string;
  farmer: string;
  location: string;
  distance: string;
  rating: number;
  reviews: number;
  farmingType: 'Organic' | 'Natural';
  deliveryStatus: string;
  coverImg: string;
  logo: string;
  story: string;
  practices: string[];
  certifications: string[];
  phone: string;
  products: Product[];
}

interface FarmProfileProps {
  farm: FarmDetails;
  onClose: () => void;
  onAddToCart: (item: { id: number; name: string; price: number; unit: string; img: string; farm: string; qty: number }) => void;
  user: { name: string; email: string } | null;
  onRequireAuth: () => void;
  allFarms: FarmDetails[];
  onSelectFarm: (farm: FarmDetails) => void;
  onStartChatWithFarmer: (farmerId: number, name: string, farmName: string, img: string) => void;
}

export default function FarmProfile({
  farm,
  onClose,
  onAddToCart,
  user,
  onRequireAuth,
  allFarms,
  onSelectFarm,
  onStartChatWithFarmer
}: FarmProfileProps) {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [sortBy, setSortBy] = useState<'name' | 'price-low' | 'price-high'>('name');
  const [followed, setFollowed] = useState(false);
  const [cartAddedItems, setCartAddedItems] = useState<Record<number, boolean>>({});

  // Categories present in this farm's products
  const categories = useMemo(() => {
    const cats = new Set(farm.products.map(p => p.category));
    return ['all', ...Array.from(cats)];
  }, [farm.products]);

  // Filtered & Sorted Products
  const filteredProducts = useMemo(() => {
    return farm.products
      .filter(p => selectedCat === 'all' || p.category === selectedCat)
      .filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        return 0;
      });
  }, [farm.products, selectedCat, search, sortBy]);

  const checkAuth = () => {
    if (!user) {
      onRequireAuth();
      return false;
    }
    return true;
  };

  const handleAddToCart = (product: Product) => {
    onAddToCart({
      id: product.id,
      name: product.name,
      price: product.price,
      unit: product.unit,
      img: product.img,
      farm: farm.name,
      qty: 1
    });

    setCartAddedItems(prev => ({ ...prev, [product.id]: true }));
    setTimeout(() => {
      setCartAddedItems(prev => ({ ...prev, [product.id]: false }));
    }, 1500);
  };

  const handleFollow = () => {
    if (!checkAuth()) return;
    setFollowed(!followed);
  };

  const otherFarms = allFarms.filter(f => f.id !== farm.id).slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: '100%' }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 180 }}
      style={{ position: 'fixed', inset: 0, zIndex: 1100, backgroundColor: '#F8FAFC', overflowY: 'auto' }}
    >
      <style>{`
        .farm-cover { height: 260px; position: relative; background: #031B0F; overflow: hidden; }
        @media(min-width: 768px) { .farm-cover { height: 360px !important; } }
        .logo-holder { width: 96px; height: 96px; border-radius: 24px; background: #fff; border: 4px solid #fff; display: flex; align-items: center; justify-content: center; font-size: 44px; box-shadow: 0 12px 30px rgba(0,0,0,0.08); margin-top: -48px; z-index: 10; position: relative; }
        .farm-header-grid { display: grid; grid-template-columns: 1fr; gap: 32px; padding: 32px 24px; max-width: 1240px; margin: 0 auto; }
        @media(min-width: 900px) { .farm-header-grid { grid-template-columns: 1.8fr 1.2fr !important; } }
        .action-button { height: 46px; border-radius: 14px; font-weight: 700; font-size: 14px; cursor: pointer; display: flex; align-items: center; justifyContent: center; gap: 8px; flex: 1; transition: all 0.2s; outline: none; border: none; }
        .action-button:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(9,145,95,0.15); }
        .farm-cat-tab { background: none; border: none; padding: 12px 24px; font-size: 14px; font-weight: 700; cursor: pointer; border-bottom: 3px solid transparent; color: #64748B; transition: all 0.25s; white-space: nowrap; border-radius: 10px 10px 0 0; }
        .farm-cat-tab.active { color: #09915F; border-bottom-color: #09915F; background: #F0FDF4; }
        .farm-cat-tab:hover { color: #09915F; background: #F8FAFC; }
        
        .farm-prod-card { background: #fff; border-radius: 24px; border: 1px solid #F1F5F9; overflow: hidden; display: flex; flexDirection: column; transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1); box-shadow: 0 4px 20px rgba(0,0,0,0.02); }
        .farm-prod-card:hover { transform: translateY(-5px); box-shadow: 0 16px 36px rgba(0,0,0,0.06); border-color: #A7F3D0; }
        .farm-prod-card:hover img { transform: scale(1.05); }
        
        .farm-btn-add { background: #09915F; color: #fff; border: none; padding: 9px 18px; border-radius: 12px; font-size: 13px; font-weight: 700; cursor: pointer; transition: all 0.2s; display: flex; alignItems: center; gap: 6px; outline: none; }
        .farm-btn-add:hover { background: #057A4E; transform: scale(1.03); }
        .farm-btn-added { background: #166534; color: #fff; border: none; padding: 9px 18px; border-radius: 12px; font-size: 13px; font-weight: 700; display: flex; alignItems: center; gap: 6px; }
      `}</style>

      {/* ── STICKY HEADER NAV ── */}
      <div style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #E5E7EB', padding: '12px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <button onClick={onClose} style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#F3F4F6', border: 'none', borderRadius: 10, padding: '8px 14px', cursor: 'pointer', fontWeight: 600, fontSize: 14, color: '#374151' }}>
          <ArrowLeft style={{ width: 16, height: 16 }} /> Back to Shop
        </button>
        <strong style={{ fontSize: 16, color: '#111' }}>{farm.name} Profile</strong>
        <div style={{ width: 100, display: 'flex', justifyContent: 'flex-end' }}>
          <button onClick={handleFollow} style={{ border: 'none', background: followed ? '#E0F7EB' : '#09915F', color: followed ? '#09915F' : '#fff', padding: '8px 16px', borderRadius: 10, fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
            {followed ? <><UserCheck style={{ width: 15, height: 15 }} /> Following</> : <><UserPlus style={{ width: 15, height: 15 }} /> Follow</>}
          </button>
        </div>
      </div>

      {/* ── COVER IMAGE ── */}
      <div className="farm-cover">
        <img src={farm.coverImg} alt={farm.name} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} />
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(3,27,15,0.7) 0%, transparent 60%)' }} />
        <div style={{ position: 'absolute', bottom: 24, left: 24, color: '#fff' }}>
          <span style={{ background: farm.farmingType === 'Organic' ? '#09915F' : '#F59E0B', color: '#fff', fontSize: 11, fontWeight: 800, padding: '4px 10px', borderRadius: 999, textTransform: 'uppercase', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Leaf style={{ width: 11, height: 11 }} /> {farm.farmingType} Farming
          </span>
          <h1 style={{ fontSize: 'clamp(1.8rem, 4vw, 2.5rem)', fontWeight: 800, margin: '8px 0 4px', textShadow: '0 2px 4px rgba(0,0,0,0.3)' }}>{farm.name}</h1>
          <p style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, color: '#A3B899' }}>
            <MapPin style={{ width: 14, height: 14 }} /> {farm.location} · {farm.distance} away
          </p>
        </div>
      </div>

      {/* ── FARM MAIN HEADER DETAIL ── */}
      <div style={{ background: '#fff', borderBottom: '1px solid #E5E7EB' }}>
        <div className="farm-header-grid">
          {/* Left Details */}
          <div>
            <div className="logo-holder">
              <span>{farm.logo}</span>
            </div>
            <div style={{ marginTop: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#FEF9C3', borderRadius: 6, padding: '3px 8px' }}>
                  <Star style={{ width: 13, height: 13, fill: '#F59E0B', color: '#F59E0B' }} />
                  <span style={{ fontSize: 12, fontWeight: 800, color: '#92400E' }}>{farm.rating}</span>
                </div>
                <span style={{ fontSize: 13, color: '#6B7280' }}>({farm.reviews} Verified Reviews)</span>
                <span style={{ color: '#09915F', fontSize: 13, fontWeight: 600 }}>● {farm.deliveryStatus}</span>
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#111', marginBottom: 8 }}>Our Story</h3>
              <p style={{ fontSize: 14, color: '#4B5563', lineHeight: 1.6, margin: 0 }}>{farm.story}</p>
            </div>
          </div>

          {/* Right Action & Farmer Info */}
          <div style={{ background: '#F9FAFB', borderRadius: 20, padding: 20, border: '1px solid #E5E7EB', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 52, height: 52, borderRadius: '50%', background: '#09915F', color: '#fff', fontSize: 18, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {farm.farmer.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <p style={{ fontSize: 12, color: '#6B7280', margin: 0, fontWeight: 600 }}>Managed by Farmer</p>
                <p style={{ fontSize: 15, fontWeight: 800, color: '#111', margin: 0 }}>{farm.farmer}</p>
              </div>
            </div>

            {/* Certifications & Practices */}
            <div>
              <p style={{ fontSize: 11, fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>Certifications & Practices</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {farm.certifications.map(c => (
                  <span key={c} style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#E0F7EB', color: '#09915F', fontSize: 12, fontWeight: 700, padding: '4px 10px', borderRadius: 8 }}>
                    <ShieldCheck style={{ width: 13, height: 13 }} /> {c}
                  </span>
                ))}
                {farm.practices.map(p => (
                  <span key={p} style={{ background: '#fff', border: '1px solid #E5E7EB', color: '#4B5563', fontSize: 12, padding: '4px 10px', borderRadius: 8 }}>
                    • {p}
                  </span>
                ))}
              </div>
            </div>

            {/* Contact buttons */}
            <div style={{ display: 'flex', gap: 10 }}>
              <a href={user ? `tel:${farm.phone}` : '#'} onClick={(e) => { if (!user) { e.preventDefault(); onRequireAuth(); } }} className="action-button" style={{ background: '#09915F', color: '#fff', textDecoration: 'none' }}>
                <Phone style={{ width: 16, height: 16 }} /> Call
              </a>
              <button onClick={() => { if (checkAuth()) onStartChatWithFarmer(farm.id, farm.farmer, farm.name, farm.logo); }} className="action-button" style={{ background: '#F0FDF4', color: '#09915F', border: '1.5px solid #BBF7D0' }}>
                <MessageCircle style={{ width: 16, height: 16 }} /> Chat
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ── PRODUCTS FROM THIS FARM ── */}
      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '36px 20px 60px' }}>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#111', marginBottom: 20 }}>Produce directly from {farm.name}</h2>

        {/* Filters and Search toolbar */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between', marginBottom: 24, background: '#fff', padding: 16, borderRadius: 16, border: '1px solid #E5E7EB' }}>
          {/* Category Tabs */}
          <div style={{ display: 'flex', overflowX: 'auto', gap: 8, paddingBottom: 4, width: '100%', maxWidth: '100%' }}>
            {categories.map(cat => (
              <button key={cat} onClick={() => setSelectedCat(cat)} className={`farm-cat-tab${selectedCat === cat ? ' active' : ''}`} style={{ textTransform: 'capitalize' }}>
                {cat}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 12, width: '100%', flexWrap: 'wrap' }}>
            {/* Search */}
            <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
              <Search style={{ width: 16, height: 16, color: '#9CA3AF', position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
              <input type="text" placeholder="Search farm products..." value={search} onChange={e => setSearch(e.target.value)}
                style={{ width: '100%', border: '1.5px solid #E5E7EB', borderRadius: 12, padding: '10px 14px 10px 38px', fontSize: 14, outline: 'none' }} />
            </div>

            {/* Sort */}
            <select value={sortBy} onChange={e => setSortBy(e.target.value as any)}
              style={{ border: '1.5px solid #E5E7EB', borderRadius: 12, padding: '10px 14px', fontSize: 14, background: '#fff', outline: 'none' }}>
              <option value="name">Sort by: Alphabetical</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Products Grid */}
        {filteredProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '80px 0', color: '#9CA3AF' }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}><Package style={{ width: 40, height: 40, color: '#9CA3AF' }} /></div>
            <p style={{ fontSize: 15, fontWeight: 600 }}>No matching products found from this farm.</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 24 }}>
            {filteredProducts.map(product => (
              <div key={product.id} className="farm-prod-card">
                <div style={{ height: 170, position: 'relative', overflow: 'hidden', background: '#F8FAFC' }}>
                  <img src={product.img} alt={product.name} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.4s' }} />
                  {product.organic && (
                    <span style={{ position: 'absolute', top: 12, left: 12, background: '#09915F', color: '#fff', fontSize: 10, fontWeight: 800, padding: '4px 10px', borderRadius: 999, textTransform: 'uppercase', letterSpacing: '0.04em', boxShadow: '0 2px 8px rgba(0,0,0,0.15)', display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      <Leaf style={{ width: 10, height: 10 }} /> Organic
                    </span>
                  )}
                </div>
                <div style={{ padding: 18, display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <p style={{ fontSize: 10, fontWeight: 800, color: '#09915F', textTransform: 'uppercase', marginBottom: 6, letterSpacing: '0.04em' }}>{product.category}</p>
                  <h4 style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', margin: '0 0 12px', minHeight: 42, lineHeight: 1.4 }}>{product.name}</h4>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                    <div>
                      <span style={{ fontSize: 20, fontWeight: 900, color: '#09915F' }}>₹{product.price}</span>
                      <span style={{ fontSize: 12, color: '#64748B', fontWeight: 500 }}>/{product.unit}</span>
                    </div>
                    {cartAddedItems[product.id] ? (
                      <button className="farm-btn-added">
                        <CheckCircle style={{ width: 15, height: 15 }} /> Added
                      </button>
                    ) : (
                      <button className="farm-btn-add" onClick={() => handleAddToCart(product)}>
                        <ShoppingCart style={{ width: 15, height: 15 }} /> Add
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* ── SIMILAR FARMS ── */}
        <div style={{ marginTop: 60, paddingTop: 40, borderTop: '1px solid #F1F5F9' }}>
          <h3 style={{ fontSize: 18, fontWeight: 850, color: '#0F172A', marginBottom: 20 }}>Other verified farms nearby</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
            {otherFarms.map(f => (
              <div key={f.id} onClick={() => onSelectFarm(f)} className="farm-rail-card">
                <div style={{ height: 120, position: 'relative', overflow: 'hidden', background: '#031B0F' }}>
                  <img src={f.coverImg} alt={f.name} loading="lazy" decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.8 }} />
                  <span style={{ position: 'absolute', top: 12, left: 12, background: f.farmingType === 'Organic' ? '#09915F' : '#F59E0B', color: '#fff', fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 999 }}>{f.farmingType}</span>
                </div>
                <div style={{ padding: 18 }}>
                  <h4 style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', margin: '0 0 6px' }}>{f.name}</h4>
                  <p style={{ fontSize: 12, color: '#64748B', margin: 0, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 4 }}><MapPin style={{ width: 12, height: 12, color: '#64748B' }} /> {f.location} · {f.distance}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
