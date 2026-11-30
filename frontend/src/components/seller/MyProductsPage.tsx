import React, { useState } from 'react';
import { C, cardStyle, btnStyle, labelStyle, SectionHeader, FormField, ProgressBar, inpStyle } from './shared';
import { Plus, Trash2, Play, Pause, Eye, ShoppingBag, Flame } from 'lucide-react';
import { AiImageGeneratorField } from './AiImageGeneratorField';

interface ProductItem {
  id: string;
  name: string;
  price: number;
  unit: string;
  stock: number;
  rating: number;
  ordersToday: number;
  views: number;
  imageUrl: string;
  description: string;
  discount: number;
  featured: boolean;
  visible: boolean;
  performance: number[];
}

export const MyProductsPage: React.FC = () => {
  const [products, setProducts] = useState<ProductItem[]>([
    {
      id: '1',
      name: 'Fresh Red Tomatoes',
      price: 35,
      unit: 'kg',
      stock: 250,
      rating: 4.8,
      ordersToday: 18,
      views: 250,
      imageUrl: 'https://images.unsplash.com/photo-1595855759920-86582396756a?w=400&q=80',
      description: 'Organic vine-ripened red tomatoes, handpicked daily. High moisture and excellent flavor.',
      discount: 10,
      featured: true,
      visible: true,
      performance: [10, 15, 8, 12, 16, 18, 15],
    },
    {
      id: '2',
      name: 'Shimla Apples (Premium)',
      price: 120,
      unit: 'kg',
      stock: 150,
      rating: 4.9,
      ordersToday: 24,
      views: 380,
      imageUrl: 'https://images.unsplash.com/photo--1e4cd0b6cbd6?w=400&q=80',
      description: 'Sweet, crisp and juicy premium apples sourced from Shimla orchards.',
      discount: 0,
      featured: true,
      visible: true,
      performance: [15, 20, 25, 18, 22, 28, 24],
    },
    {
      id: '3',
      name: 'Organic Green Broccoli',
      price: 80,
      unit: 'bunch',
      stock: 45,
      rating: 4.6,
      ordersToday: 5,
      views: 90,
      imageUrl: 'https://images.unsplash.com/photo-1584270354949-c26b0d5b4a0c?w=400&q=80',
      description: 'Freshly harvested green broccoli, rich in fiber and vitamins.',
      discount: 5,
      featured: false,
      visible: true,
      performance: [3, 4, 6, 5, 8, 4, 5],
    },
    {
      id: '4',
      name: 'Fresh Garlic Bulbs',
      price: 150,
      unit: 'kg',
      stock: 0,
      rating: 4.7,
      ordersToday: 0,
      views: 120,
      imageUrl: 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=400&q=80',
      description: 'Pungent and flavorful garlic bulbs with long shelf life.',
      discount: 15,
      featured: false,
      visible: false,
      performance: [12, 10, 8, 4, 0, 0, 0],
    },
  ]);

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [unit, setUnit] = useState('kg');
  const [stock, setStock] = useState('');
  const [description, setDescription] = useState('');
  const [discount, setDiscount] = useState('0');
  const [featured, setFeatured] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !stock) return;
    const newProduct: ProductItem = {
      id: Date.now().toString(),
      name,
      price: parseFloat(price),
      unit,
      stock: parseInt(stock),
      rating: 5.0,
      ordersToday: 0,
      views: 0,
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1610397613000-f0f295553a94?w=400&q=80',
      description,
      discount: parseFloat(discount) || 0,
      featured,
      visible: true,
      performance: [0, 0, 0, 0, 0, 0, 0],
    };
    setProducts([newProduct, ...products]);
    setName('');
    setPrice('');
    setStock('');
    setDescription('');
    setDiscount('0');
    setFeatured(false);
    setImageUrl('');
    setIsAdding(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Delete this product listing from shop?')) {
      setProducts(products.filter(p => p.id !== id));
    }
  };

  const toggleVisibility = (id: string) => {
    setProducts(products.map(p => p.id === id ? { ...p, visible: !p.visible } : p));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <SectionHeader title="My Products" desc="Manage customer-facing items, track views, set discounts, and feature premium produce." />
        <button onClick={() => setIsAdding(!isAdding)} style={btnStyle(C.primary)}>
          <Plus size={16} /> {isAdding ? 'Close Panel' : 'List New Product'}
        </button>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        {[
          { label: 'Total Products', value: products.length, icon: '📦', color: C.primary },
          { label: 'Active Listings', value: products.filter(p => p.visible).length, icon: '🟢', color: C.blue },
          { label: 'Paused Listings', value: products.filter(p => !p.visible).length, icon: '🟡', color: C.amber },
          { label: 'Out of Stock', value: products.filter(p => p.stock === 0).length, icon: '🔴', color: C.red },
        ].map(kpi => (
          <div key={kpi.label} style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 10, fontWeight: 700, color: C.muted }}>{kpi.label}</span>
              <span style={{ fontSize: 16 }}>{kpi.icon}</span>
            </div>
            <div style={{ fontSize: 20, fontWeight: 900, color: C.text }}>{kpi.value}</div>
          </div>
        ))}
      </div>

      {/* Add Product Form */}
      {isAdding && (
        <form onSubmit={handleAdd} style={{ ...cardStyle, background: '#FFFDF9', borderColor: '#FDE68A', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <strong style={{ fontSize: 14, color: C.dark }}>Create Marketplace Listing</strong>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 16 }}>
            <FormField label="Product Name" value={name} onChange={setName} placeholder="e.g. Ooty Fresh Carrots" required />
            <FormField label="Price (₹)" value={price} onChange={setPrice} type="number" placeholder="Price" required />
            <div>
              <label style={labelStyle}>Unit</label>
              <select value={unit} onChange={e => setUnit(e.target.value)} style={{ ...inpStyle, height: 38 }}>
                {['kg', 'bunch', 'packet', 'piece', 'dozen'].map(u => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 16 }}>
            <FormField label="Available Stock" value={stock} onChange={setStock} type="number" placeholder="Initial stock" required />
            <FormField label="Discount (%)" value={discount} onChange={setDiscount} type="number" placeholder="0" />
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 38, marginTop: 16 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: C.text, cursor: 'pointer' }}>
                <input type="checkbox" checked={featured} onChange={e => setFeatured(e.target.checked)} style={{ width: 16, height: 16, accentColor: C.primary }} />
                Feature on Homepage
              </label>
            </div>
          </div>
          <div>
            <label style={labelStyle}>Product Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Tell buyers about your crop freshness, farm location, harvest methods..."
              style={{ ...inpStyle, height: 80, resize: 'none', fontFamily: 'inherit' }}
            />
          </div>

          {/* ✨ AI IMAGE GENERATOR FIELD FROM PROMPT */}
          <AiImageGeneratorField
            cropName={name}
            onImageSelected={setImageUrl}
            selectedImageUrl={imageUrl}
          />

          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="submit" style={{ ...btnStyle(C.primary), flex: 1, padding: '12px', fontSize: 14, fontWeight: 900 }}>🚀 Submit Listing with AI Image</button>
            <button type="button" onClick={() => setIsAdding(false)} style={{ ...btnStyle('#F1F5F9', C.text), flex: 1 }}>Cancel</button>
          </div>
        </form>
      )}

      {/* Products Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 20 }}>
        {products.map(p => (
          <div key={p.id} style={{ ...cardStyle, padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', opacity: p.visible ? 1 : 0.7, transition: 'all 0.15s' }}>
            <div style={{ position: 'relative', height: 150, background: '#e2e8f0' }}>
              <img src={p.imageUrl} alt={p.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              {p.featured && (
                <div style={{ position: 'absolute', top: 10, left: 10, background: C.primary, color: '#fff', fontSize: 9, fontWeight: 900, borderRadius: 4, padding: '2px 6px', display: 'flex', alignItems: 'center', gap: 3 }}>
                  <Flame size={10} fill="#fff" /> FEATURED
                </div>
              )}
              {p.discount > 0 && (
                <div style={{ position: 'absolute', top: 10, right: 10, background: C.red, color: '#fff', fontSize: 9, fontWeight: 900, borderRadius: 4, padding: '2px 6px' }}>
                  {p.discount}% OFF
                </div>
              )}
            </div>
            <div style={{ padding: 16, flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <strong style={{ fontSize: 14, color: C.text, display: 'block', marginBottom: 2 }}>{p.name}</strong>
                <span style={{ fontSize: 15, fontWeight: 900, color: C.primary }}>₹{p.price}</span>
                <span style={{ fontSize: 11, color: C.muted }}>/{p.unit}</span>
              </div>

              {/* Stock */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, fontWeight: 700, marginBottom: 4 }}>
                  <span>Available Stock</span>
                  <span style={{ color: p.stock === 0 ? C.red : C.text }}>{p.stock === 0 ? 'Out of Stock' : `${p.stock} ${p.unit}`}</span>
                </div>
                <ProgressBar pct={p.stock > 0 ? (p.stock / 300) * 100 : 0} color={p.stock < 50 ? C.red : C.primary} />
              </div>

              {/* Stats */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, background: '#F8FAFC', padding: 8, borderRadius: 10, textAlign: 'center', fontSize: 10, fontWeight: 700, color: C.muted }}>
                <div>Rating<br/><strong style={{ color: C.text, fontSize: 11 }}>⭐ {p.rating}</strong></div>
                <div>Orders<br/><strong style={{ color: C.text, fontSize: 11 }}><ShoppingBag size={10} style={{ display: 'inline', marginRight: 2 }} /> {p.ordersToday}</strong></div>
                <div>Views<br/><strong style={{ color: C.text, fontSize: 11 }}><Eye size={10} style={{ display: 'inline', marginRight: 2 }} /> {p.views}</strong></div>
              </div>

              {/* Sparkline performance */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 9, color: C.muted }}>
                <span>7-Day Orders Trend</span>
                <svg width="60" height="15">
                  <polyline
                    points={p.performance.map((val, idx) => `${(idx * 10)},${15 - (val / 30) * 15}`).join(' ')}
                    fill="none"
                    stroke={C.primary}
                    strokeWidth="1.5"
                  />
                </svg>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 8, marginTop: 'auto', paddingTop: 8, borderTop: `1px solid ${C.border}` }}>
                <button onClick={() => toggleVisibility(p.id)} style={{ ...btnStyle('#F1F5F9', C.text), flex: 1, padding: '8px 12px' }}>
                  {p.visible ? <><Pause size={12} /> Pause</> : <><Play size={12} /> Live</>}
                </button>
                <button onClick={() => handleDelete(p.id)} style={{ ...btnStyle('#FEE2E2', C.red), flex: 1, padding: '8px 12px' }}>
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
