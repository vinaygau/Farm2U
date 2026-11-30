import React, { useState } from 'react';
import { C, cardStyle, btnStyle, SectionHeader, Pill } from './shared';
import { FileText, Download, Printer, ShieldCheck, FileSpreadsheet, Calendar, CheckCircle2 } from 'lucide-react';

interface ReportDoc {
  id: string;
  title: string;
  category: 'Tax & GST' | 'Financial Ledger' | 'Harvest Audit' | 'Order History';
  dateRange: string;
  fileSize: string;
  format: 'PDF' | 'Excel' | 'CSV';
  status: 'Ready' | 'Generating';
}

export const ReportsPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [customRange, setCustomRange] = useState<string>('This Month (May 2025)');

  const [reports] = useState<ReportDoc[]>([
    { id: 'REP-2025-05', title: 'GST Sales & Tax Liability Statement', category: 'Tax & GST', dateRange: '01 May 2025 - 31 May 2025', fileSize: '2.4 MB', format: 'PDF', status: 'Ready' },
    { id: 'REP-2025-04', title: 'Monthly Financial P&L Statement', category: 'Financial Ledger', dateRange: '01 Apr 2025 - 30 Apr 2025', fileSize: '1.8 MB', format: 'Excel', status: 'Ready' },
    { id: 'REP-HARVEST-Q1', title: 'Q1 Crop Yield & Organic Certification Audit', category: 'Harvest Audit', dateRange: '01 Jan 2025 - 31 Mar 2025', fileSize: '4.1 MB', format: 'PDF', status: 'Ready' },
    { id: 'REP-ORD-2025', title: 'Wholesale & Retail Orders Master Ledger', category: 'Order History', dateRange: '01 Jan 2025 - 20 May 2025', fileSize: '5.6 MB', format: 'CSV', status: 'Ready' },
    { id: 'REP-TAX-FY25', title: 'Annual Agricultural Income Tax Exemption Certificate', category: 'Tax & GST', dateRange: 'FY 2024 - 2025', fileSize: '850 KB', format: 'PDF', status: 'Ready' },
  ]);

  const filteredReports = selectedCategory === 'All' ? reports : reports.filter(r => r.category === selectedCategory);

  const handleDownload = (title: string, format: string) => {
    alert(`Downloading ${title} in ${format} format... Document exported successfully!`);
  };

  const handleGenerateReport = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Generating custom report for period: "${customRange}". We will notify you as soon as the ledger is ready for download.`);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <SectionHeader title="Financial & Tax Reports" desc="Export official GST invoices, annual P&L financial statements, harvest audit certificates, and custom date range ledgers." />
        <button onClick={() => window.print()} style={btnStyle('#F1F5F9', C.text)}>
          <Printer size={16} /> Print Direct
        </button>
      </div>

      {/* Quick Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14 }}>
        {[
          { label: 'GST Tax Status', value: '100% Compliant', desc: 'GSTR-1 & GSTR-3B filed', icon: <CheckCircle2 size={18} color={C.primary} /> },
          { label: 'Tax Deducted (TDS)', value: '₹1,240', desc: 'Sec 194O e-commerce TDS', icon: <FileText size={18} color={C.blue} /> },
          { label: 'Total Taxable Sales', value: '₹1,08,000', desc: 'Current active month', icon: <FileSpreadsheet size={18} color={C.purple} /> },
          { label: 'Organic Audit Standard', value: 'NPOP Verified', desc: 'Valid till Nov 2026', icon: <ShieldCheck size={18} color={C.amber} /> },
        ].map(card => (
          <div key={card.label} style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: C.muted }}>{card.label}</span>
              {card.icon}
            </div>
            <div style={{ fontSize: 20, fontWeight: 900, color: C.text, marginBottom: 4 }}>{card.value}</div>
            <span style={{ fontSize: 11, color: C.muted }}>{card.desc}</span>
          </div>
        ))}
      </div>

      {/* Custom Report Generator Form */}
      <form onSubmit={handleGenerateReport} style={{ ...cardStyle, background: 'linear-gradient(135deg, #ECFDF5 0%, #F0FDF4 100%)', border: '1px solid #A7F3D0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 42, height: 42, borderRadius: 12, background: C.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <Calendar size={22} />
          </div>
          <div>
            <strong style={{ fontSize: 14, color: C.dark, display: 'block' }}>Generate Custom Date-Range Ledger</strong>
            <span style={{ fontSize: 12, color: '#047857' }}>Select any period to export audited sales, payouts, and itemized customer invoices.</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <select
            value={customRange}
            onChange={e => setCustomRange(e.target.value)}
            style={{ padding: '9px 14px', borderRadius: 10, border: '1px solid #A7F3D0', fontSize: 12, fontWeight: 700, background: '#fff', color: C.text, outline: 'none' }}
          >
            <option value="This Month (May 2025)">This Month (May 2025)</option>
            <option value="Last Month (April 2025)">Last Month (April 2025)</option>
            <option value="Q1 FY 2025-26">Q1 FY 2025-26</option>
            <option value="Full FY 2024-25">Full FY 2024-25</option>
          </select>
          <button type="submit" style={btnStyle(C.primary)}>
            <Download size={14} /> Export Custom Report
          </button>
        </div>
      </form>

      {/* Filter Tabs */}
      <div style={{ display: 'flex', gap: 10, borderBottom: `1px solid ${C.border}`, paddingBottom: 10 }}>
        {['All', 'Tax & GST', 'Financial Ledger', 'Harvest Audit', 'Order History'].map(cat => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            style={{
              background: selectedCategory === cat ? C.primary : 'transparent',
              color: selectedCategory === cat ? '#fff' : C.muted,
              border: 'none',
              borderRadius: 8,
              padding: '6px 14px',
              fontSize: 12,
              fontWeight: 700,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Reports Table */}
      <div style={{ ...cardStyle, padding: 0, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#F8FAFC', borderBottom: `1px solid ${C.border}` }}>
              <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', color: C.muted }}>Document Title</th>
              <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', color: C.muted }}>Category</th>
              <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', color: C.muted }}>Covered Period</th>
              <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', color: C.muted }}>File Size & Format</th>
              <th style={{ padding: '12px 20px', textAlign: 'left', fontSize: 10, fontWeight: 800, textTransform: 'uppercase', color: C.muted }}>Download Action</th>
            </tr>
          </thead>
          <tbody>
            {filteredReports.map(rep => (
              <tr key={rep.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                <td style={{ padding: '14px 20px', fontSize: 13, fontWeight: 700, color: C.text }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <FileText size={16} color={C.primary} />
                    <div>
                      <div>{rep.title}</div>
                      <span style={{ fontSize: 10, color: C.muted, fontFamily: 'monospace' }}>Doc ID: {rep.id}</span>
                    </div>
                  </div>
                </td>
                <td style={{ padding: '14px 20px', fontSize: 12 }}>
                  <Pill text={rep.category} color="purple" />
                </td>
                <td style={{ padding: '14px 20px', fontSize: 12, color: C.muted }}>{rep.dateRange}</td>
                <td style={{ padding: '14px 20px', fontSize: 12, fontWeight: 700 }}>
                  {rep.fileSize} · <span style={{ color: rep.format === 'PDF' ? C.red : rep.format === 'Excel' ? C.primary : C.blue }}>{rep.format}</span>
                </td>
                <td style={{ padding: '14px 20px' }}>
                  <button onClick={() => handleDownload(rep.title, rep.format)} style={{ ...btnStyle('#EFF6FF', '#1D4ED8'), padding: '6px 12px', fontSize: 11 }}>
                    <Download size={12} /> Download {rep.format}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
