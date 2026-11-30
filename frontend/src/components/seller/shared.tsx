import React from 'react';

export const C = {
  primary: '#DC2626', // Vibrant Crimson Red
  primaryLight: '#FFF1F2', // Soft pale pink/red tint
  primaryBorder: '#FECACA',
  dark: '#991B1B', // Deep crimson
  bg: '#FAFAFA',
  surface: '#FFFFFF',
  border: '#F3F4F6',
  text: '#0F172A',
  muted: '#64748B',
  red: '#DC2626',
  amber: '#F59E0B',
  blue: '#2563EB',
  purple: '#9333EA',
  pink: '#E11D48',
};

export const cardStyle: React.CSSProperties = {
  background: C.surface,
  border: `1px solid ${C.border}`,
  borderRadius: 16,
  padding: 20,
  boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
};

export const btnStyle = (bg: string, fg = '#fff'): React.CSSProperties => ({
  background: bg,
  color: fg,
  border: 'none',
  borderRadius: 10,
  padding: '10px 16px',
  fontWeight: 700,
  fontSize: 12,
  cursor: 'pointer',
  transition: 'all 0.15s',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
});

export const inpStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: 10,
  border: `1px solid ${C.border}`,
  fontSize: 13,
  background: C.surface,
  color: C.text,
  outline: 'none',
  boxSizing: 'border-box',
};

export const labelStyle: React.CSSProperties = {
  fontSize: 10,
  fontWeight: 800,
  color: C.muted,
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  display: 'block',
  marginBottom: 6,
};

export const tableThStyle: React.CSSProperties = {
  padding: '12px 20px',
  textAlign: 'left',
  fontSize: 10,
  fontWeight: 800,
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  color: C.muted,
  borderBottom: `1px solid ${C.border}`,
  background: '#F8FAFC',
};

export const tableTdStyle: React.CSSProperties = {
  padding: '14px 20px',
  fontSize: 13,
  borderBottom: `1px solid #F1F5F9`,
  verticalAlign: 'middle',
  color: C.text,
};

// Common sub-components
export const SectionHeader: React.FC<{ title: string; desc: string }> = ({ title, desc }) => (
  <div style={{ marginBottom: 20 }}>
    <h2 style={{ fontWeight: 900, fontSize: 20, color: C.text, margin: '0 0 4px' }}>{title}</h2>
    <p style={{ fontSize: 13, color: C.muted, fontWeight: 500, margin: 0 }}>{desc}</p>
  </div>
);

export const FormField: React.FC<{
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}> = ({ label, value, onChange, placeholder, type = 'text', required = false }) => (
  <div>
    <label style={labelStyle}>{label}</label>
    <input
      type={type}
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      required={required}
      style={inpStyle}
    />
  </div>
);

export const Pill: React.FC<{ text: string; color: 'green' | 'amber' | 'blue' | 'rose' | 'purple' | 'gray' }> = ({
  text,
  color,
}) => {
  const schemes = {
    green: { bg: '#DCFCE7', fg: '#16A34A' },
    amber: { bg: '#FEF3C7', fg: '#D97706' },
    blue: { bg: '#DBEAFE', fg: '#2563EB' },
    rose: { bg: '#FEE2E2', fg: '#DC2626' },
    purple: { bg: '#F3E8FF', fg: '#9333EA' },
    gray: { bg: '#F1F5F9', fg: '#475569' },
  };
  const sc = schemes[color] || schemes.gray;
  return (
    <span style={{ fontSize: 9, fontWeight: 900, background: sc.bg, color: sc.fg, padding: '2px 8px', borderRadius: 6, textTransform: 'uppercase', letterSpacing: '0.04em', display: 'inline-block' }}>
      {text}
    </span>
  );
};

export const ProgressBar: React.FC<{ pct: number; color?: string }> = ({ pct, color = C.primary }) => (
  <div style={{ width: '100%', height: 6, background: '#F1F5F9', borderRadius: 99, overflow: 'hidden' }}>
    <div style={{ width: `${Math.min(100, Math.max(0, pct))}%`, height: '100%', background: color, borderRadius: 99 }} />
  </div>
);
