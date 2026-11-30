import React, { useState } from 'react';
import { C, cardStyle, btnStyle, SectionHeader, Pill, tableThStyle, tableTdStyle } from './shared';
import { Landmark, Download, CheckCircle, Clock } from 'lucide-react';

interface PayoutRecord {
  id: string;
  date: string;
  amount: number;
  bankAccount: string;
  referenceNo: string;
  status: 'Transferred' | 'Processing' | 'Failed';
}

export const PayoutsPage: React.FC = () => {
  const [payouts, setPayouts] = useState<PayoutRecord[]>([
    { id: '1', date: '20 May 2025', amount: 15400, bankAccount: 'SBI (***1034)', referenceNo: 'UTR9821034821', status: 'Transferred' },
    { id: '2', date: '15 May 2025', amount: 28900, bankAccount: 'SBI (***1034)', referenceNo: 'UTR9810348911', status: 'Transferred' },
    { id: '3', date: '10 May 2025', amount: 45200, bankAccount: 'SBI (***1034)', referenceNo: 'UTR9789210349', status: 'Transferred' },
    { id: '4', date: '05 May 2025', amount: 35500, bankAccount: 'SBI (***1034)', referenceNo: 'UTR9762103482', status: 'Transferred' },
  ]);

  const [availableBalance, setAvailableBalance] = useState(25000);
  const [pendingBalance, setPendingBalance] = useState(8500);
  const [withdrawing, setWithdrawing] = useState(false);

  const triggerWithdraw = () => {
    if (availableBalance <= 0) {
      alert('No available funds to withdraw.');
      return;
    }
    setWithdrawing(true);
    setTimeout(() => {
      const amount = availableBalance;
      setAvailableBalance(0);
      setPendingBalance(p => p + amount);
      // Log new payout in processing status
      const newPayout: PayoutRecord = {
        id: Date.now().toString(),
        date: 'Today, Just now',
        amount,
        bankAccount: 'SBI (***1034)',
        referenceNo: 'PENDING_BANK_CLEARANCE',
        status: 'Processing',
      };
      setPayouts([newPayout, ...payouts]);
      setWithdrawing(false);
      alert(`Withdrawal request of ₹${amount.toLocaleString()} submitted successfully! Funds will credit your linked bank account within 24-48 hours.`);
    }, 1200);
  };

  const downloadStatement = () => {
    alert('Generating financial payout tax invoice statement... Download started.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <SectionHeader title="Bank Payouts" desc="Request manual balance settlements to your registered bank account and download statements." />
        <button onClick={downloadStatement} style={btnStyle('#F1F5F9', C.text)}>
          <Download size={16} /> Download Statement
        </button>
      </div>

      {/* KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
        <div style={{ ...cardStyle, background: `linear-gradient(135deg, ${C.dark}, ${C.primary})`, border: 'none', color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <span style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.7)', display: 'block', marginBottom: 4 }}>Available Balance</span>
            <span style={{ fontSize: 32, fontWeight: 900, color: '#fff', letterSpacing: '-0.02em' }}>₹{availableBalance.toLocaleString()}</span>
          </div>
          <button
            onClick={triggerWithdraw}
            disabled={withdrawing || availableBalance === 0}
            style={{
              ...btnStyle('#FFFFFF', C.primary),
              width: '100%',
              marginTop: 18,
              opacity: (withdrawing || availableBalance === 0) ? 0.6 : 1,
            }}
          >
            {withdrawing ? 'Processing Withdrawal...' : 'Withdraw to Bank Account →'}
          </button>
        </div>

        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: C.muted }}>Pending Settlements</span>
            <Clock size={20} color={C.amber} />
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, color: C.text, marginBottom: 4 }}>₹{pendingBalance.toLocaleString()}</div>
          <span style={{ fontSize: 11, color: C.muted }}>Locked in bank clearance queue</span>
        </div>

        <div style={cardStyle}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: C.muted }}>Total Transferred</span>
            <CheckCircle size={20} color={C.primary} />
          </div>
          <div style={{ fontSize: 28, fontWeight: 900, color: C.text, marginBottom: 4 }}>₹1,25,000</div>
          <span style={{ fontSize: 11, color: C.muted }}>Transferred to SBI *1034 account</span>
        </div>
      </div>

      {/* Payout History Ledger Table */}
      <div style={cardStyle}>
        <strong style={{ fontSize: 13, color: C.text, display: 'block', marginBottom: 12 }}>Payout Settlement History</strong>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={tableThStyle}>Settlement Date</th>
                <th style={tableThStyle}>Amount</th>
                <th style={tableThStyle}>Linked Bank Account</th>
                <th style={tableThStyle}>UTR / Reference</th>
                <th style={tableThStyle}>Status</th>
              </tr>
            </thead>
            <tbody>
              {payouts.map(p => (
                <tr key={p.id} style={{ borderBottom: `1px solid ${C.border}` }}>
                  <td style={{ ...tableTdStyle, color: C.text, fontWeight: 600 }}>{p.date}</td>
                  <td style={{ ...tableTdStyle, fontWeight: 900 }}>₹{p.amount.toLocaleString()}</td>
                  <td style={tableTdStyle}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Landmark size={14} color={C.muted} />
                      <span>{p.bankAccount}</span>
                    </div>
                  </td>
                  <td style={{ ...tableTdStyle, color: C.muted, fontFamily: 'monospace', fontSize: 12 }}>{p.referenceNo}</td>
                  <td style={tableTdStyle}>
                    <Pill
                      text={p.status}
                      color={p.status === 'Transferred' ? 'green' : p.status === 'Processing' ? 'amber' : 'rose'}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
