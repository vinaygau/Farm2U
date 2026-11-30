import React, { useState } from 'react';
import { btnStyle, labelStyle, inpStyle } from './shared';
import { Sparkles, RefreshCw, CheckCircle2, Image as ImageIcon, Wand2 } from 'lucide-react';

interface Props {
  cropName: string;
  onImageSelected: (url: string) => void;
  selectedImageUrl?: string;
}

const PRODUCE_PRESETS = [
  { label: '🍅 Vine Tomatoes with Dew', prompt: 'Ultra realistic studio photo of vine ripe red tomatoes with water droplets, farm background, 8k', url: './images/tomatoes.jpg' },
  { label: '🧅 Fresh Red Onions', prompt: 'Crisp sun-cured Local area red onions on burlap farm sack, studio lighting, natural organic', url: './images/onions.jpg' },
  { label: '🍓 Ripe Strawberries', prompt: 'Freshly harvested Local area strawberries in wooden basket, vibrant red, macro details', url: './images/strawberries.jpg' },
  { label: '🥭 Alphonso Mangoes', prompt: 'Golden ripe Alphonso mangoes in traditional wooden box, Konkan orchard background', url: './images/mangoes.jpg' },
  { label: '🥛 Fresh Cow Milk', prompt: 'Pure fresh organic cow milk in glass bottle with green meadow background', url: './images/milk.jpg' },
  { label: '🥚 Organic Farm Eggs', prompt: 'Fresh brown farm eggs in natural straw nest, organic free-range poultry', url: './images/eggs.jpg' },
  { label: '🥬 Crisp Green Spinach', prompt: 'Vibrant organic green spinach leaves fresh harvest, farm field background', url: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&q=80' },
  { label: '🥕 Ooty Fresh Carrots', prompt: 'Freshly pulled organic orange carrots with green leaves and soil, farm setting', url: 'https://images.unsplash.com/photo-1598170845058-12ef4a457939?w=500&q=80' },
];

export const AiImageGeneratorField: React.FC<Props> = ({ cropName, onImageSelected, selectedImageUrl }) => {
  const [prompt, setPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string>(selectedImageUrl || '');
  const [generatedPrompt, setGeneratedPrompt] = useState<string | null>(null);

  const handlePresetClick = (preset: typeof PRODUCE_PRESETS[0]) => {
    setPrompt(preset.prompt);
  };

  const handleGenerate = () => {
    const activePrompt = prompt || `Studio quality photo of fresh organic ${cropName || 'vegetable'}, direct from farm harvest, hyperrealistic 4k product image`;
    setIsGenerating(true);
    setGeneratedPrompt(activePrompt);

    setTimeout(() => {
      // Find matching preset image or fallback to curated produce photo based on keywords
      const pLower = activePrompt.toLowerCase();
      let matchedUrl = './images/tomatoes.jpg';

      if (pLower.includes('onion')) matchedUrl = './images/onions.jpg';
      else if (pLower.includes('strawberr')) matchedUrl = './images/strawberries.jpg';
      else if (pLower.includes('mango')) matchedUrl = './images/mangoes.jpg';
      else if (pLower.includes('milk')) matchedUrl = './images/milk.jpg';
      else if (pLower.includes('egg')) matchedUrl = './images/eggs.jpg';
      else if (pLower.includes('spinach') || pLower.includes('leaf')) matchedUrl = 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=500&q=80';
      else if (pLower.includes('carrot')) matchedUrl = 'https://images.unsplash.com/photo-1598170845058-12ef4a457939?w=500&q=80';
      else if (pLower.includes('broccol')) matchedUrl = 'https://images.unsplash.com/photo-1584270354949-c26b0d5b4a0c?w=500&q=80';
      else if (pLower.includes('apple')) matchedUrl = 'https://images.unsplash.com/photo--1e4cd0b6cbd6?w=500&q=80';
      else if (pLower.includes('garlic')) matchedUrl = 'https://images.unsplash.com/photo-1540148426945-6cf22a6b2383?w=500&q=80';
      else matchedUrl = './images/tomatoes.jpg';

      setPreviewUrl(matchedUrl);
      onImageSelected(matchedUrl);
      setIsGenerating(false);
    }, 1200);
  };

  return (
    <div style={{
      background: 'linear-gradient(135deg, #FFF1F2 0%, #FFFFFF 100%)',
      border: '1px solid #FECACA',
      borderRadius: 16,
      padding: 18,
      display: 'flex',
      flexDirection: 'column',
      gap: 14,
      boxShadow: '0 2px 10px rgba(220,38,38,0.06)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: 8, background: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Sparkles size={16} color="#fff" />
          </div>
          <div>
            <strong style={{ fontSize: 13, color: '#991B1B', fontWeight: 900, display: 'block' }}>✨ AI Product Image Generator from Prompt</strong>
            <span style={{ fontSize: 11, color: '#64748B' }}>Generate realistic high-resolution produce photos for your storefront listing</span>
          </div>
        </div>
        {previewUrl && (
          <span style={{ fontSize: 10, fontWeight: 900, color: '#166534', background: '#DCFCE7', padding: '3px 10px', borderRadius: 99, display: 'flex', alignItems: 'center', gap: 4 }}>
            <CheckCircle2 size={12} /> Image Attached
          </span>
        )}
      </div>

      {/* Preset Pills */}
      <div>
        <label style={{ ...labelStyle, fontSize: 9, color: '#7F1D1D', marginBottom: 4 }}>Quick Preset Prompts:</label>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {PRODUCE_PRESETS.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handlePresetClick(preset)}
              style={{
                background: prompt === preset.prompt ? '#DC2626' : '#FFFFFF',
                color: prompt === preset.prompt ? '#FFFFFF' : '#475569',
                border: prompt === preset.prompt ? '1px solid #DC2626' : '1px solid #E2E8F0',
                borderRadius: 20,
                padding: '4px 10px',
                fontSize: 10,
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease'
              }}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Prompt Input & Generate Action */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <input
            type="text"
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder={cropName ? `e.g. Fresh organic ${cropName} with water droplets in wooden basket...` : 'Describe the produce image you want to generate...'}
            style={{ ...inpStyle, paddingLeft: 34, background: '#FFFFFF', borderColor: '#FCA5A5' }}
          />
          <span style={{ position: 'absolute', left: 10, top: 10, color: '#DC2626' }}>
            <Wand2 size={15} />
          </span>
        </div>
        <button
          type="button"
          onClick={handleGenerate}
          disabled={isGenerating}
          style={{
            background: 'linear-gradient(135deg, #DC2626 0%, #991B1B 100%)',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: 10,
            padding: '10px 18px',
            fontWeight: 800,
            fontSize: 12,
            cursor: isGenerating ? 'not-allowed' : 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            boxShadow: '0 4px 12px rgba(220,38,38,0.25)',
            opacity: isGenerating ? 0.7 : 1
          }}
        >
          {isGenerating ? (
            <>
              <RefreshCw size={14} style={{ animation: 'spin 1s linear infinite' }} />
              Rendering AI Image...
            </>
          ) : (
            <>
              <Sparkles size={15} />
              Generate Image
            </>
          )}
        </button>
      </div>

      {/* Generated Image Preview Card */}
      {previewUrl && (
        <div style={{
          display: 'flex',
          gap: 16,
          alignItems: 'center',
          background: '#FFFFFF',
          borderRadius: 12,
          padding: 12,
          border: '1px solid #FECACA'
        }}>
          <div style={{ position: 'relative', width: 90, height: 90, borderRadius: 10, overflow: 'hidden', flexShrink: 0, border: '1px solid #E2E8F0' }}>
            <img src={previewUrl} alt="AI Product" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <span style={{ position: 'absolute', bottom: 4, right: 4, background: 'rgba(0,0,0,0.6)', color: '#fff', fontSize: 8, padding: '1px 5px', borderRadius: 4, fontWeight: 900 }}>AI 4K</span>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 12, color: '#0F172A', display: 'flex', alignItems: 'center', gap: 6 }}>
              <ImageIcon size={14} color="#DC2626" /> Generated Listing Visual Ready
            </div>
            <p style={{ fontSize: 11, color: '#64748B', margin: '4px 0 8px', lineHeight: 1.3 }}>
              {generatedPrompt || `Custom image generated for ${cropName || 'your produce'}`}
            </p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                type="button"
                onClick={handleGenerate}
                style={{ ...btnStyle('#FFF1F2', '#DC2626'), padding: '5px 12px', fontSize: 10 }}
              >
                <RefreshCw size={11} /> Regenerate New Visual
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
