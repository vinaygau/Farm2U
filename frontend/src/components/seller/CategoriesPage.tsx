import React, { useState } from 'react';
import { C, cardStyle, btnStyle, SectionHeader, FormField } from './shared';
import { Plus, Trash2, Calendar } from 'lucide-react';

interface CategoryItem {
  id: string;
  name: string;
  count: number;
  imageUrl: string;
  seasonal: boolean;
  seasonalInfo?: string;
  icon: string;
}

export const CategoriesPage: React.FC = () => {
  const [categories, setCategories] = useState<CategoryItem[]>([
    { id: '1', name: 'Vegetables', count: 18, imageUrl: 'https://images.unsplash.com/photo-1566385101042-1a010c129fa6?w=400&q=80', seasonal: false, icon: '🥕' },
    { id: '2', name: 'Fruits', count: 8, imageUrl: 'https://images.unsplash.com/photo-1619546813926-a78fa6372cd2?w=400&q=80', seasonal: true, seasonalInfo: 'Summer Harvest', icon: '🍎' },
    { id: '3', name: 'Leafy Vegetables', count: 12, imageUrl: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=400&q=80', seasonal: false, icon: '🥬' },
    { id: '4', name: 'Organic Certified', count: 24, imageUrl: 'https://images.unsplash.com/photo--92c53300491e?w=400&q=80', seasonal: false, icon: '🌱' },
    { id: '5', name: 'Dairy & Eggs', count: 6, imageUrl: 'https://images.unsplash.com/photo-1528498033373-3c6c08e93d79?w=400&q=80', seasonal: false, icon: '🥛' },
    { id: '6', name: 'Pure Honey', count: 3, imageUrl: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=400&q=80', seasonal: true, seasonalInfo: 'Spring Special', icon: '🍯' },
    { id: '7', name: 'Grains & Cereals', count: 15, imageUrl: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400&q=80', seasonal: false, icon: '🌾' },
    { id: '8', name: 'Spices & Herbs', count: 9, imageUrl: 'https://images.unsplash.com/photo-1596797038530-2c107229654b?w=400&q=80', seasonal: true, seasonalInfo: 'Winter Blend', icon: '🌶️' },
  ]);

  const [name, setName] = useState('');
  const [icon, setIcon] = useState('🥦');
  const [isSeasonal, setIsSeasonal] = useState(false);
  const [seasonalInfo, setSeasonalInfo] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;
    const newCat: CategoryItem = {
      id: Date.now().toString(),
      name,
      count: 0,
      imageUrl: 'https://images.unsplash.com/photo-1610397613000-f0f295553a94?w=400&q=80', // default fallback
      seasonal: isSeasonal,
      seasonalInfo: isSeasonal ? seasonalInfo : undefined,
      icon,
    };
    setCategories([...categories, newCat]);
    setName('');
    setIcon('🥦');
    setIsSeasonal(false);
    setSeasonalInfo('');
    setIsAdding(false);
  };

  const handleDelete = (id: string) => {
    const cat = categories.find(c => c.id === id);
    if (!cat) return;
    if (cat.count > 0) {
      alert(`Cannot delete category "${cat.name}" because it contains ${cat.count} active products. Reclassify products first.`);
      return;
    }
    if (confirm(`Remove category "${cat.name}"?`)) {
      setCategories(categories.filter(c => c.id !== id));
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <SectionHeader title="Categories" desc="Organise your catalog categories, highlight seasonal crops, and view crop type metrics." />
        <button onClick={() => setIsAdding(!isAdding)} style={btnStyle(C.primary)}>
          <Plus size={16} /> {isAdding ? 'Close Panel' : 'Create Category'}
        </button>
      </div>

      {/* Add Form */}
      {isAdding && (
        <form onSubmit={handleAdd} style={{ ...cardStyle, background: '#FFFDF9', borderColor: '#FDE68A', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <strong style={{ fontSize: 14, color: C.dark }}>Create Custom Crop Category</strong>
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: 16 }}>
            <FormField label="Category Name" value={name} onChange={setName} placeholder="e.g. Leafy Greens, Exotic Veggies" required />
            <FormField label="Category Emoji Icon" value={icon} onChange={setIcon} placeholder="🥦" required />
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 38, marginTop: 16 }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: C.text, cursor: 'pointer' }}>
                <input type="checkbox" checked={isSeasonal} onChange={e => setIsSeasonal(e.target.checked)} style={{ width: 16, height: 16, accentColor: C.primary }} />
                Seasonal Category
              </label>
            </div>
          </div>
          {isSeasonal && (
            <FormField label="Seasonal Timing Details" value={seasonalInfo} onChange={setSeasonalInfo} placeholder="e.g. Monsoon Special, Rabi Harvest" required />
          )}
          <div style={{ display: 'flex', gap: 10 }}>
            <button type="submit" style={{ ...btnStyle(C.primary), flex: 1 }}>Add Category</button>
            <button type="button" onClick={() => setIsAdding(false)} style={{ ...btnStyle('#F1F5F9', C.text), flex: 1 }}>Cancel</button>
          </div>
        </form>
      )}

      {/* Categories Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 20 }}>
        {categories.map(cat => (
          <div key={cat.id} style={{ ...cardStyle, padding: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', position: 'relative' }}>
            <div style={{ height: 120, position: 'relative', background: '#cbd5e1' }}>
              <img src={cat.imageUrl} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 80%)' }} />
              <span style={{ position: 'absolute', bottom: 12, left: 12, fontSize: 24 }}>{cat.icon}</span>
              <strong style={{ position: 'absolute', bottom: 14, left: 46, color: '#fff', fontSize: 14, fontWeight: 900 }}>{cat.name}</strong>
              {cat.seasonal && (
                <div style={{ position: 'absolute', top: 10, right: 10, background: C.amber, color: '#fff', fontSize: 9, fontWeight: 900, borderRadius: 4, padding: '2px 6px', display: 'flex', alignItems: 'center', gap: 3 }}>
                  <Calendar size={10} /> SEASONAL
                </div>
              )}
            </div>
            <div style={{ padding: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: C.surface }}>
              <div>
                <span style={{ fontSize: 11, color: C.muted, fontWeight: 600, display: 'block' }}>Products Listed</span>
                <span style={{ fontSize: 15, fontWeight: 800, color: C.text }}>{cat.count} Crops</span>
              </div>
              <button onClick={() => handleDelete(cat.id)} style={{ ...btnStyle('#FEE2E2', C.red), padding: '6px 10px' }} title="Remove Category">
                <Trash2 size={12} />
              </button>
            </div>
            {cat.seasonal && cat.seasonalInfo && (
              <div style={{ background: '#FEF3C7', padding: '6px 12px', fontSize: 10, color: '#92400E', fontWeight: 700, borderTop: '1px solid #FDE68A', display: 'flex', alignItems: 'center', gap: 4 }}>
                ⏱️ {cat.seasonalInfo}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
