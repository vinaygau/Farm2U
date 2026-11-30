import React, { useState } from 'react';
import { C, cardStyle, btnStyle, labelStyle, tableThStyle, tableTdStyle, SectionHeader, FormField, Pill, inpStyle } from './shared';
import { Sprout, Plus, Trash2, CloudRain, Heart } from 'lucide-react';
import { AiImageGeneratorField } from './AiImageGeneratorField';

interface CropItem {
  id: string;
  name: string;
  category: string;
  stage: string;
  quantity: string;
  harvestDate: string;
  status: 'Active' | 'Draft' | 'Harvested';
  organic: boolean;
  imageUrl?: string;
}

export const CropManagerPage: React.FC = () => {
  const [crops, setCrops] = useState<CropItem[]>([
    { id: '1', name: 'Alphonso Mangoes', category: 'Fruits', stage: 'Flowering', quantity: '450 kg', harvestDate: '2026-05-10', status: 'Active', organic: true, imageUrl: './images/mangoes.jpg' },
    { id: '2', name: 'Roma Tomatoes', category: 'Vegetables', stage: 'Harvesting', quantity: '250 kg', harvestDate: '2026-07-25', status: 'Active', organic: true, imageUrl: './images/tomatoes.jpg' },
    { id: '3', name: 'Ooty Carrots', category: 'Vegetables', stage: 'Germination', quantity: '100 kg', harvestDate: '2026-09-12', status: 'Draft', organic: false, imageUrl: 'https://images.unsplash.com/photo-1598170845058-12ef4a457939?w=500&q=80' },
    { id: '4', name: 'Fresh Spinach', category: 'Leafy Vegetables', stage: 'Harvesting', quantity: '80 bunch', harvestDate: '2026-07-20', status: 'Active', organic: true, imageUrl: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&q=80' },
    { id: '5', name: 'Basmati Paddy', category: 'Grains', stage: 'Ripening', quantity: '1200 kg', harvestDate: '2026-11-05', status: 'Active', organic: false },
  ]);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Vegetables');
  const [stage, setStage] = useState('Sowing');
  const [quantity, setQuantity] = useState('');
  const [harvestDate, setHarvestDate] = useState('');
  const [organic, setOrganic] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [aiReport, setAiReport] = useState<string | null>(null);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !quantity || !harvestDate) return;
    const newCrop: CropItem = {
      id: Date.now().toString(),
      name,
      category,
      stage,
      quantity,
      harvestDate,
      status: 'Active',
      organic,
      imageUrl: imageUrl || './images/tomatoes.jpg',
    };
    setCrops([newCrop, ...crops]);
    setName('');
    setQuantity('');
    setHarvestDate('');
    setOrganic(false);
    setImageUrl('');
    setIsAdding(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to delete this crop?')) {
      setCrops(crops.filter(c => c.id !== id));
    }
  };

  const runAiHealthCheck = (cropName: string) => {
    setAiReport(`Analyzing ${cropName} health...`);
    setTimeout(() => {
      setAiReport(
        `🌿 AI Health Report for ${cropName}:\n` +
        `• Status: Good overall health. Leaf chlorophyll levels optimal.\n` +
        `• Recommendation: Maintain current watering schedule. Watch out for early blight due to evening humidity.`
      );
    }, 1000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <SectionHeader title="Crop Manager" desc="Monitor cultivation stages, manage farm yield records, and check crop health." />
        <button onClick={() => setIsAdding(!isAdding)} style={btnStyle(C.primary)}>
          <Plus size={16} /> {isAdding ? 'Close Panel' : 'Add New Crop'}
        </button>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 14 }}>
        {[
          { label: 'Total Crops', value: crops.length, icon: '🌾', color: C.primary },
          { label: 'Active Crops', value: crops.filter(c => c.status === 'Active').length, icon: '🌱', color: C.blue },
          { label: 'Ready for Harvest', value: crops.filter(c => c.stage === 'Harvesting').length, icon: '✂️', color: C.amber },
          { label: 'Out of Stock', value: 0, icon: '❌', color: C.red },
          { label: 'Seasonal Crops', value: crops.filter(c => c.category === 'Fruits').length, icon: '🍂', color: C.purple },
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

      {/* Weather recommendation banner */}
      <div style={{ ...cardStyle, background: 'linear-gradient(135deg, #ECFDF5 0%, #D1FAE5 100%)', border: '1px solid #A7F3D0', display: 'flex', gap: 14, alignItems: 'center' }}>
        <CloudRain size={28} color={C.primary} />
        <div>
          <strong style={{ color: C.dark, fontSize: 13, display: 'block', marginBottom: 2 }}>Weather recommendation:</strong>
          <span style={{ fontSize: 12, color: '#047857' }}>Light rain expected tomorrow evening in Bangalore. Delay pesticide spraying for Basmati Paddy and cover harvested crops in transit.</span>
        </div>
      </div>

      {/* AI Health Diagnostics Modal/Notice */}
      {aiReport && (
        <div style={{ ...cardStyle, background: '#EFF6FF', border: '1px solid #BFDBFE', position: 'relative' }}>
          <button onClick={() => setAiReport(null)} style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', cursor: 'pointer', fontWeight: 900, color: C.muted }}>✕</button>
          <pre style={{ margin: 0, fontFamily: 'inherit', fontSize: 12, whiteSpace: 'pre-wrap', color: '#1E40AF', lineHeight: 1.5 }}>
            {aiReport}
          </pre>
        </div>
      )}

      {/* Add Crop Form */}
      {isAdding && (
        <form onSubmit={handleAdd} style={{ ...cardStyle, background: '#FFFDF9', borderColor: '#FDE68A', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, alignItems: 'flex-end' }}>
          <div style={{ gridColumn: 'span 2' }}>
            <FormField label="Crop Name" value={name} onChange={setName} placeholder="e.g. Fresh Red Tomatoes" required />
          </div>
          <div>
            <label style={labelStyle}>Category</label>
            <select value={category} onChange={e => setCategory(e.target.value)} style={{ ...inpStyle, height: 38 }}>
              {['Vegetables', 'Fruits', 'Leafy Vegetables', 'Organic', 'Dairy', 'Honey', 'Grains', 'Spices'].map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={labelStyle}>Growth Stage</label>
            <select value={stage} onChange={e => setStage(e.target.value)} style={{ ...inpStyle, height: 38 }}>
              {['Sowing', 'Germination', 'Vegetative', 'Flowering', 'Ripening', 'Harvesting'].map(st => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>
          <FormField label="Estimated Yield Quantity" value={quantity} onChange={setQuantity} placeholder="e.g. 200 kg" required />
          <FormField label="Expected Harvest Date" value={harvestDate} onChange={setHarvestDate} type="date" required />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, height: 38 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 700, color: C.text, cursor: 'pointer' }}>
              <input type="checkbox" checked={organic} onChange={e => setOrganic(e.target.checked)} style={{ width: 16, height: 16, accentColor: C.primary }} />
              Organic Certified
            </label>
          </div>

          {/* ✨ AI IMAGE GENERATOR FIELD FROM PROMPT */}
          <div style={{ gridColumn: 'span 3' }}>
            <AiImageGeneratorField
              cropName={name}
              onImageSelected={setImageUrl}
              selectedImageUrl={imageUrl}
            />
          </div>

          <div style={{ gridColumn: 'span 3', display: 'flex', gap: 10, marginTop: 8 }}>
            <button type="submit" style={{ ...btnStyle(C.primary), flex: 1, padding: '12px', fontSize: 14, fontWeight: 900 }}>🚀 Publish Crop Listing with AI Image</button>
            <button type="button" onClick={() => setIsAdding(false)} style={{ ...btnStyle('#F1F5F9', C.text), flex: 1 }}>Cancel</button>
          </div>
        </form>
      )}

      {/* Crop Ledger Table */}
      <div style={{ ...cardStyle, padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th style={tableThStyle}>Crop</th>
              <th style={tableThStyle}>Category</th>
              <th style={tableThStyle}>Growth Stage</th>
              <th style={tableThStyle}>Quantity</th>
              <th style={tableThStyle}>Harvest Date</th>
              <th style={tableThStyle}>Status</th>
              <th style={tableThStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {crops.map(c => (
              <tr key={c.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                <td style={tableTdStyle}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Sprout size={16} color={C.primary} />
                    <div>
                      <strong style={{ display: 'block' }}>{c.name}</strong>
                      {c.organic && <Pill text="Organic" color="green" />}
                    </div>
                  </div>
                </td>
                <td style={tableTdStyle}>{c.category}</td>
                <td style={tableTdStyle}>
                  <span style={{ fontWeight: 600, color: c.stage === 'Harvesting' ? C.amber : C.text }}>
                    {c.stage}
                  </span>
                </td>
                <td style={tableTdStyle}>{c.quantity}</td>
                <td style={tableTdStyle}>{c.harvestDate}</td>
                <td style={tableTdStyle}>
                  <Pill text={c.status} color={c.status === 'Active' ? 'green' : 'gray'} />
                </td>
                <td style={tableTdStyle}>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => runAiHealthCheck(c.name)} style={{ ...btnStyle('#EFF6FF', '#1D4ED8'), padding: '6px 10px', fontSize: 11 }} title="AI Health Check">
                      <Heart size={12} fill="#1D4ED8" /> AI Check
                    </button>
                    <button onClick={() => handleDelete(c.id)} style={{ ...btnStyle('#FEE2E2', C.red), padding: '6px 10px', fontSize: 11 }}>
                      <Trash2 size={12} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
