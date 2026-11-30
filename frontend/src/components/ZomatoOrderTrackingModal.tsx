import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Truck, Phone, MessageSquare, CheckCircle2, Clock, Navigation, AlertTriangle, X, FileText, Heart } from 'lucide-react';

interface CartItem {
  id: number;
  name: string;
  price: number;
  qty: number;
  unit: string;
  img?: string;
}

interface OrderDetails {
  id: string;
  items: CartItem[];
  total: number;
  address: string;
  slot: string;
  paymentMethod: string;
  date: string;
  status?: string;
}

interface Props {
  order: OrderDetails;
  onClose: () => void;
}

export const ZomatoOrderTrackingModal: React.FC<Props> = ({ order, onClose }) => {
  const [riderProgress, setRiderProgress] = useState(38); // 0 to 100% path progress
  const [etaSeconds, setEtaSeconds] = useState(1120); // 18 mins 40 secs
  const [tipAmount, setTipAmount] = useState<number | null>(30);
  const getStepFromStatus = (status?: string) => {
    if (status === 'Delivered') return 3;
    if (status === 'Shipped') return 2;
    if (status === 'Accepted' || status === 'Processing') return 1;
    return 0;
  };
  const activeStep = getStepFromStatus((order as any).status);
  const [isCalling, setIsCalling] = useState(false);
  const [riderChatOpen, setRiderChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { sender: 'rider', text: 'Hi! I have picked up your fresh organic produce from Green Valley Farm. En route now!', time: '10:45 AM' },
  ]);
  const [inputMsg, setInputMsg] = useState('');

  // Live timer simulation
  useEffect(() => {
    const timer = setInterval(() => {
      setEtaSeconds(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Live rider movement along GPS map path
  useEffect(() => {
    const progressTimer = setInterval(() => {
      setRiderProgress(prev => {
        if (prev >= 88) return 88;
        return prev + 0.3;
      });
    }, 1000);
    return () => clearInterval(progressTimer);
  }, []);

  const formatEta = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}m ${s < 10 ? '0' : ''}${s}s`;
  };

  // Calculate GPS rider marker coordinates along bezier curve
  // Path start: (60, 150) -> control: (250, 40) -> end: (440, 140)
  const t = riderProgress / 100;
  const riderX = (1 - t) * (1 - t) * 60 + 2 * (1 - t) * t * 250 + t * t * 440;
  const riderY = (1 - t) * (1 - t) * 150 + 2 * (1 - t) * t * 40 + t * t * 140;

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;
    setChatMessages(prev => [...prev, { sender: 'user', text: inputMsg, time: 'Just now' }]);
    const sent = inputMsg;
    setInputMsg('');
    setTimeout(() => {
      setChatMessages(prev => [...prev, { sender: 'rider', text: `Got it! "${sent}". Will be there shortly!`, time: 'Just now' }]);
    }, 1200);
  };

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(15, 23, 42, 0.65)',
        backdropFilter: 'blur(8px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 20 }}
        onClick={e => e.stopPropagation()}
        style={{
          background: '#FFFFFF',
          borderRadius: 24,
          maxWidth: 960,
          width: '100%',
          maxHeight: '92vh',
          overflowY: 'auto',
          boxShadow: '0 25px 60px -15px rgba(0,0,0,0.3)',
          display: 'flex',
          flexDirection: 'column',
          border: '1px solid #E2E8F0',
        }}
      >
        {/* Top Zomato-Style Header Bar */}
        <div style={{ background: '#DC2626', color: '#fff', padding: '16px 24px', borderRadius: '24px 24px 0 0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Navigation size={22} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 900, letterSpacing: '-0.02em', display: 'flex', alignItems: 'center', gap: 8 }}>
                Live Order Tracking 🛵
                <span style={{ fontSize: 10, background: '#16A34A', color: '#fff', padding: '2px 8px', borderRadius: 99, fontWeight: 800 }}>PAID ✓</span>
              </div>
              <div style={{ fontSize: 11, color: '#FEE2E2', fontWeight: 600 }}>
                Order #{order.id} · Est. Delivery in <strong style={{ color: '#fff' }}>{formatEta(etaSeconds)}</strong>
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', color: '#fff', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <X size={18} />
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: 0, minHeight: 520 }}>
          
          {/* LEFT PANEL: REAL-TIME GPS MAP & RIDER CARD */}
          <div style={{ padding: 24, borderRight: '1px solid #F1F5F9', display: 'flex', flexDirection: 'column', gap: 20 }}>
            
            {/* Live GPS Map Canvas */}
            <div style={{ position: 'relative', width: '100%', height: 260, borderRadius: 18, overflow: 'hidden', border: '1px solid #E2E8F0', background: '#F8FAFC', boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.05)' }}>
              
              {/* Map Tile Background Image / Vector Roads Grid */}
              <svg viewBox="0 0 500 220" style={{ width: '100%', height: '100%', background: '#F1F5F9' }}>
                <defs>
                  <pattern id="roadGrid" width="40" height="40" patternUnits="userSpaceOnUse">
                    <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#E2E8F0" strokeWidth="1" />
                  </pattern>
                  <linearGradient id="routeGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#16A34A" />
                    <stop offset="50%" stopColor="#DC2626" />
                    <stop offset="100%" stopColor="#2563EB" />
                  </linearGradient>
                </defs>

                <rect width="100%" height="100%" fill="url(#roadGrid)" />

                {/* City Landmarks & Water body */}
                <path d="M0,30 Q120,40 220,10 T400,20" fill="none" stroke="#BFDBFE" strokeWidth="18" opacity="0.6" />
                <path d="M80,0 L80,220 M200,0 L200,220 M320,0 L320,220 M440,0 L440,220" stroke="#FFFFFF" strokeWidth="10" />
                <path d="M0,70 L500,70 M0,140 L500,140 M0,190 L500,190" stroke="#FFFFFF" strokeWidth="10" />

                {/* Curved GPS Navigation Route Path */}
                <path d="M 60 150 Q 250 40 440 140" fill="none" stroke="#CBD5E1" strokeWidth="7" strokeLinecap="round" />
                <path d="M 60 150 Q 250 40 440 140" fill="none" stroke="url(#routeGrad)" strokeWidth="5" strokeDasharray="8 6" strokeLinecap="round" />

                {/* Farm Origin Pin (Start) */}
                <g transform="translate(60, 150)">
                  <circle r="18" fill="#DCFCE7" stroke="#16A34A" strokeWidth="2" />
                  <text x="-6" y="5" fontSize="14">🌿</text>
                  <text x="-32" y="32" fontSize="10" fontWeight="800" fill="#166534">Green Valley Farm</text>
                </g>

                {/* Customer Destination Pin (End) */}
                <g transform="translate(440, 140)">
                  <circle r="18" fill="#DBEAFE" stroke="#2563EB" strokeWidth="2" />
                  <text x="-6" y="5" fontSize="14">🏠</text>
                  <text x="-24" y="32" fontSize="10" fontWeight="800" fill="#1E40AF">Your Address</text>
                </g>

                {/* Live Moving Rider Marker */}
                <g transform={`translate(${riderX}, ${riderY})`}>
                  {/* Radar Pulse Effect */}
                  <circle r="22" fill="#DC2626" opacity="0.18">
                    <animate attributeName="r" values="16;28;16" dur="2s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.3;0;0.3" dur="2s" repeatCount="indefinite" />
                  </circle>
                  <circle r="14" fill="#DC2626" stroke="#FFFFFF" strokeWidth="3" />
                  <text x="-7" y="5" fontSize="12">🛵</text>
                </g>
              </svg>

              {/* Map Badge Overlay */}
              <div style={{ position: 'absolute', top: 12, left: 12, background: 'rgba(255,255,255,0.92)', backdropFilter: 'blur(4px)', padding: '6px 12px', borderRadius: 10, fontSize: 11, fontWeight: 800, color: '#0F172A', border: '1px solid #E2E8F0', display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#DC2626' }}></span>
                Ramesh is 1.8 km away (24 km/h)
              </div>

              <div style={{ position: 'absolute', bottom: 12, right: 12, background: '#DC2626', color: '#fff', padding: '6px 12px', borderRadius: 10, fontSize: 11, fontWeight: 800, boxShadow: '0 2px 8px rgba(220,38,38,0.3)' }}>
                ⚡ ETA: {formatEta(etaSeconds)}
              </div>
            </div>

            {/* Delivery Partner Zomato Card */}
            <div style={{ background: '#FFF1F2', borderRadius: 18, padding: 18, border: '1px solid #FECACA', display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ position: 'relative' }}>
                    <div style={{ width: 48, height: 48, borderRadius: '50%', background: '#DC2626', color: '#fff', fontSize: 20, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px solid #fff' }}>
                      🧑‍🛵
                    </div>
                    <span style={{ position: 'absolute', bottom: -2, right: -2, background: '#16A34A', border: '2px solid #fff', borderRadius: '50%', width: 14, height: 14 }} title="Verified Rider" />
                  </div>
                  <div>
                    <strong style={{ fontSize: 14, color: '#0F172A', display: 'block' }}>Ramesh Demo</strong>
                    <span style={{ fontSize: 11, color: '#64748B', fontWeight: 600 }}>TVS iQube EV · KA-04-EV-9821</span>
                    <div style={{ fontSize: 10, fontWeight: 800, color: '#DC2626', display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                      ⭐ 4.9 (1,280 deliveries) · ❄️ Temperature Controlled
                    </div>
                  </div>
                </div>

                {/* Call & Chat Action Buttons */}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={() => setIsCalling(true)}
                    style={{ background: '#DC2626', color: '#fff', border: 'none', width: 38, height: 38, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 3px 10px rgba(220,38,38,0.25)' }}
                    title="Call Rider"
                  >
                    <Phone size={18} />
                  </button>
                  <button
                    onClick={() => setRiderChatOpen(!riderChatOpen)}
                    style={{ background: '#FFFFFF', color: '#DC2626', border: '1px solid #FECACA', width: 38, height: 38, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
                    title="Chat with Rider"
                  >
                    <MessageSquare size={18} />
                  </button>
                </div>
              </div>

              {/* Delivery Partner Tip Options */}
              <div style={{ borderTop: '1px solid #FECACA', paddingTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#991B1B', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Heart size={14} fill="#DC2626" color="#DC2626" /> Tip your rider for great service:
                </span>
                <div style={{ display: 'flex', gap: 6 }}>
                  {[20, 30, 50].map(amt => (
                    <button
                      key={amt}
                      onClick={() => setTipAmount(amt)}
                      style={{
                        background: tipAmount === amt ? '#DC2626' : '#FFFFFF',
                        color: tipAmount === amt ? '#FFFFFF' : '#991B1B',
                        border: tipAmount === amt ? '1px solid #DC2626' : '1px solid #FECACA',
                        borderRadius: 8,
                        padding: '4px 10px',
                        fontSize: 11,
                        fontWeight: 800,
                        cursor: 'pointer',
                      }}
                    >
                      +₹{amt}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Rider Chat Drawer (Expandable) */}
            {riderChatOpen && (
              <div style={{ background: '#FAFAFA', borderRadius: 14, border: '1px solid #E2E8F0', padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#0F172A', display: 'flex', justifyContent: 'space-between' }}>
                  <span>💬 Direct Chat with Ramesh</span>
                  <span style={{ color: '#16A34A' }}>● Online</span>
                </div>
                <div style={{ maxHeight: 120, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {chatMessages.map((msg, i) => (
                    <div key={i} style={{ alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start', background: msg.sender === 'user' ? '#DC2626' : '#FFFFFF', color: msg.sender === 'user' ? '#fff' : '#0F172A', padding: '6px 12px', borderRadius: 10, fontSize: 11, maxWidth: '85%', border: '1px solid #E2E8F0' }}>
                      {msg.text}
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: 6 }}>
                  <input
                    type="text"
                    value={inputMsg}
                    onChange={e => setInputMsg(e.target.value)}
                    placeholder="Type message to rider..."
                    style={{ flex: 1, padding: '6px 10px', borderRadius: 8, border: '1px solid #CBD5E1', fontSize: 11, outline: 'none' }}
                  />
                  <button type="submit" style={{ background: '#DC2626', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 12px', fontSize: 11, fontWeight: 800, cursor: 'pointer' }}>Send</button>
                </form>
              </div>
            )}

          </div>

          {/* RIGHT PANEL: ORDER STATUS TIMELINE & ITEMS LIST */}
          <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 20, background: '#FAFAFA' }}>
            
            {/* Live Progress Timeline */}
            <div>
              <strong style={{ fontSize: 13, fontWeight: 900, color: '#0F172A', display: 'block', marginBottom: 14 }}>
                Delivery Progress Status
              </strong>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, position: 'relative' }}>
                {/* Connecting Line */}
                <div style={{ position: 'absolute', left: 15, top: 15, bottom: 15, width: 2, background: '#E2E8F0', zIndex: 0 }} />

                {[
                  { step: 0, title: 'Order Confirmed', desc: 'Payment verified via UPI at 10:42 AM', icon: <CheckCircle2 size={16} color="#fff" /> },
                  { step: 1, title: 'Fresh Harvested & Packed', desc: 'Pick date: Today 08:00 AM at Farm', icon: <CheckCircle2 size={16} color="#fff" /> },
                  { step: 2, title: 'Out for Delivery', desc: 'Ramesh is en route on EV Scooter', icon: <Truck size={16} color="#fff" /> },
                  { step: 3, title: 'Arriving at Doorstep', desc: `Expected around ${new Date(Date.now() + 18 * 60000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`, icon: <Clock size={16} color="#94A3B8" /> },
                ].map(s => {
                  const isDone = activeStep >= s.step;
                  return (
                    <div key={s.title} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
                      <div
                        style={{
                          width: 32,
                          height: 32,
                          borderRadius: '50%',
                          background: isDone ? '#DC2626' : '#E2E8F0',
                          color: isDone ? '#fff' : '#64748B',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: isDone ? '0 2px 8px rgba(220,38,38,0.3)' : 'none',
                        }}
                      >
                        {s.icon}
                      </div>
                      <div style={{ flex: 1 }}>
                        <strong style={{ fontSize: 12, color: isDone ? '#0F172A' : '#64748B', display: 'block' }}>{s.title}</strong>
                        <span style={{ fontSize: 10, color: '#64748B' }}>{s.desc}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Weather Notice Banner */}
            <div style={{ background: '#EFF6FF', borderRadius: 12, padding: '10px 14px', border: '1px solid #BFDBFE', display: 'flex', alignItems: 'center', gap: 10 }}>
              <AlertTriangle size={18} color="#2563EB" />
              <div style={{ fontSize: 11, color: '#1E40AF', fontWeight: 600 }}>
                Light rain in Local area – Ramesh is riding safely to deliver your organic produce fresh.
              </div>
            </div>

            {/* Order Items Summary */}
            <div style={{ background: '#FFFFFF', borderRadius: 16, padding: 16, border: '1px solid #E2E8F0', display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 800, color: '#0F172A', borderBottom: '1px solid #F1F5F9', paddingBottom: 8 }}>
                <span>Order Summary ({order.items.length} items)</span>
                <span style={{ color: '#DC2626' }}>₹{order.total.toFixed(0)}</span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 110, overflowY: 'auto' }}>
                {order.items.map(item => (
                  <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontWeight: 800, color: '#DC2626' }}>{item.qty}x</span>
                      <span style={{ color: '#0F172A', fontWeight: 600 }}>{item.name}</span>
                    </div>
                    <span style={{ fontWeight: 700, color: '#475569' }}>₹{item.price * item.qty}</span>
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid #F1F5F9', paddingTop: 8, display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748B' }}>
                <span>Delivering to: <strong style={{ color: '#0F172A' }}>{order.address}</strong></span>
              </div>
            </div>

            {/* Action CTAs */}
            <div style={{ display: 'flex', gap: 10, marginTop: 'auto' }}>
              <button
                onClick={() => alert(`Downloading Invoice for Order #${order.id}...`)}
                style={{ flex: 1, background: '#FFFFFF', color: '#0F172A', border: '1px solid #CBD5E1', borderRadius: 12, padding: '10px', fontSize: 12, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              >
                <FileText size={14} /> Invoice
              </button>
              <button
                onClick={onClose}
                style={{ flex: 2, background: '#DC2626', color: '#fff', border: 'none', borderRadius: 12, padding: '10px', fontSize: 12, fontWeight: 900, cursor: 'pointer', boxShadow: '0 4px 12px rgba(220,38,38,0.25)' }}
              >
                Back to Market Store →
              </button>
            </div>

          </div>

        </div>

        {/* Call Simulator Dialog */}
        {isCalling && (
          <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 10000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div style={{ background: '#0F172A', color: '#fff', padding: 32, borderRadius: 24, textAlign: 'center', maxWidth: 340, width: '100%' }}>
              <div style={{ width: 64, height: 64, borderRadius: '50%', background: '#DC2626', margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>
                📞
              </div>
              <h3 style={{ margin: '0 0 4px', fontSize: 18 }}>Calling Ramesh Demo...</h3>
              <p style={{ margin: '0 0 20px', fontSize: 12, color: '#94A3B8' }}>Connecting via encrypted Farm2U line</p>
              <button onClick={() => setIsCalling(false)} style={{ background: '#EF4444', color: '#fff', border: 'none', padding: '10px 24px', borderRadius: 99, fontWeight: 800, fontSize: 13, cursor: 'pointer' }}>
                End Call
              </button>
            </div>
          </div>
        )}

      </motion.div>
    </div>
  );
};
