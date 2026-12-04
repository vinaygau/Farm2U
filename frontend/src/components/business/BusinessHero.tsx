import { ArrowRight, Phone, X, Plus, Trash2, Send, ChevronRight, ChevronDown, ChevronUp, CheckCircle, XCircle, MessageSquare, Bell, Building2, Inbox, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useCallback } from 'react';
import LiveQuote from './LiveQuote';

// ── Types ─────────────────────────────────────────────
interface QuoteItem {
  id: string;
  vegetable: string;
  quantity: number;
  bidPrice: number;
  counterPrice?: number;
}
interface Quote {
  id: string;
  buyerName: string;
  businessName: string;
  phone: string;
  city: string;
  items: QuoteItem[];
  status: 'pending' | 'accepted' | 'rejected' | 'counter_offered';
  farmerMessage?: string;
  createdAt: Date;
}

const VEGETABLES = ['Tomato','Onion','Potato','Capsicum','Carrot','Spinach','Cabbage','Cauliflower','Brinjal','Cucumber','Peas','Garlic','Ginger','Green Chilli','Bottle Gourd','Lady Finger','Beetroot','Sweet Corn'];
const CITIES = ['Mumbai','Delhi','Bengaluru','Pune','Hyderabad','Chennai','Kolkata','Ahmedabad','Jaipur','Surat'];
const FARMERS = ['Ramesh Yadav (Green Valley Farms)','Suresh Patel (Sunrise Organic)','Mohan Singh (Hillside Growers)','Lakshmi Devi (Pure Earth Farms)'];
const SALES_PHONE = '+1 (555) 173-0883';
const genId = () => Math.random().toString(36).slice(2,9);

// ── Styles ────────────────────────────────────────────
const inp: React.CSSProperties = { width:'100%', background:'#F9FAFB', border:'1.5px solid #E5E7EB', borderRadius:10, padding:'10px 13px', fontSize:14, color:'#111', outline:'none', boxSizing:'border-box' };
const lbl: React.CSSProperties = { display:'block', fontSize:11, fontWeight:700, color:'#9CA3AF', marginBottom:5, textTransform:'uppercase', letterSpacing:'0.06em' };

export default function BusinessHero() {
  const [showModal, setShowModal] = useState(false);
  const [showCall, setShowCall] = useState(false);
  const [step, setStep] = useState<1|2|3>(1);
  const [submitted, setSubmitted] = useState(false);
  const [buyer, setBuyer] = useState({ name:'', business:'', phone:'', city:'' });
  const [items, setItems] = useState<QuoteItem[]>([{ id:genId(), vegetable:'Tomato', quantity:100, bidPrice:25 }]);
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [expanded, setExpanded] = useState<string|null>(null);
  const [negotiating, setNegotiating] = useState<string|null>(null);
  const [counterPrices, setCounterPrices] = useState<Record<string,number>>({});
  const [counterMsg, setCounterMsg] = useState('');
  const [farmerOpen, setFarmerOpen] = useState(true);

  const addItem = () => setItems(p => [...p, { id:genId(), vegetable:'Onion', quantity:50, bidPrice:20 }]);
  const removeItem = (id:string) => setItems(p => p.length > 1 ? p.filter(i => i.id !== id) : p);
  const updateItem = (id:string, f:keyof QuoteItem, v:string|number) => setItems(p => p.map(i => i.id===id ? {...i,[f]:v} : i));
  const total = items.reduce((s,i) => s + i.quantity * i.bidPrice, 0);

  const resetModal = () => { setStep(1); setSubmitted(false); setBuyer({name:'',business:'',phone:'',city:''}); setItems([{id:genId(),vegetable:'Tomato',quantity:100,bidPrice:25}]); };

  const submitQuote = () => {
    const q:Quote = { id:genId(), buyerName:buyer.name, businessName:buyer.business, phone:buyer.phone, city:buyer.city, items:[...items], status:'pending', createdAt:new Date() };
    setQuotes(p => [q, ...p]);
    setSubmitted(true);
  };

  const farmerAction = useCallback((qid:string, action:'accepted'|'rejected'|'counter_offered') => {
    const farmer = FARMERS[Math.floor(Math.random()*FARMERS.length)];
    const msgs = { accepted:`Great doing business with you! I'll deliver all items fresh.`, rejected:`Sorry, I can't fulfill this order right now.`, counter_offered:`I can offer slightly different rates — please review my counter-offer.` };
    setQuotes(p => p.map(q => {
      if (q.id!==qid) return q;
      const updatedItems = action==='counter_offered' ? q.items.map(i => ({...i, counterPrice: counterPrices[i.id] || undefined})) : q.items;
      return {...q, status:action, farmerMessage:`${farmer}: "${msgs[action]}"`, items:updatedItems, };
    }));
    setNegotiating(null); setCounterPrices({}); setCounterMsg(''); setExpanded(null);
  }, [counterPrices]);

  const pending = quotes.filter(q => q.status==='pending');
  const responded = quotes.filter(q => q.status!=='pending');

  return (
    <>
      {/* ── HERO SECTION ──────────────────────────────── */}
      <section className="business-hero" style={{ backgroundColor:'#041F12', position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', inset:0, pointerEvents:'none', backgroundImage:'linear-gradient(rgba(34,197,94,0.05) 1px,transparent 1px),linear-gradient(90deg,rgba(34,197,94,0.05) 1px,transparent 1px)', backgroundSize:'48px 48px' }} />
        <style>{`.bhg{display:grid;grid-template-columns:1fr;gap:40px}@media(min-width:1024px){.bhg{grid-template-columns:1fr 420px;gap:60px;align-items:center}}`}</style>

        <div className="business-hero-inner" style={{ maxWidth:1280, margin:'0 auto', padding:'72px 24px 64px', position:'relative', zIndex:10 }}>
          <div className="bhg">
            {/* LEFT */}
            <div>
              <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0}}
                style={{ display:'inline-flex', alignItems:'center', gap:10, background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:999, padding:'8px 16px', marginBottom:28 }}>
                <span style={{ position:'relative', display:'flex', width:10, height:10 }}>
                  <span className="animate-ping" style={{ position:'absolute', inset:0, borderRadius:'50%', backgroundColor:'#4ADE80', opacity:0.7 }} />
                  <span style={{ position:'relative', width:10, height:10, borderRadius:'50%', backgroundColor:'#4ADE80' }} />
                </span>
                <span style={{ color:'#86EFAC', fontSize:12, fontWeight:700, textTransform:'uppercase', letterSpacing:'0.06em' }}>Live · 2,400+ farmers online now</span>
              </motion.div>

              <motion.h1 className="business-hero-title" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.1}}
                style={{ fontSize:'clamp(2.6rem,5vw,4.2rem)', fontWeight:800, color:'#fff', lineHeight:1.06, letterSpacing:'-0.02em', marginBottom:24 }}>
                Wholesale<br/>vegetables,<br/>
                <span style={{ backgroundImage:'linear-gradient(90deg,#FF8C00,#FF6B35,#FF2D55)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent' }}>straight from the farm.</span>
              </motion.h1>

              <motion.p className="business-hero-copy" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.2}}
                style={{ color:'#94A89E', fontSize:16, lineHeight:1.7, maxWidth:480, marginBottom:36 }}>
                The B2B procurement platform for hotels, restaurants, caterers and cloud kitchens. Live bids in 60 minutes. Cold-chain delivery next morning.
              </motion.p>

              {/* BUTTONS */}
              <motion.div className="business-hero-actions" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:0.3}} style={{ display:'flex', flexWrap:'wrap', gap:12, marginBottom:48 }}>
                <motion.button whileHover={{scale:1.04}} whileTap={{scale:0.97}} onClick={() => { resetModal(); setShowModal(true); }}
                  style={{ background:'#fff', color:'#111', height:50, padding:'0 28px', borderRadius:999, fontWeight:700, fontSize:15, border:'none', cursor:'pointer', display:'flex', alignItems:'center', gap:8, boxShadow:'0 4px 16px rgba(0,0,0,0.2)' }}>
                  Request Bulk Quote <ArrowRight style={{width:16,height:16}} />
                </motion.button>

                {/* TALK TO SALES */}
                <div style={{ position:'relative' }}>
                  <motion.button whileHover={{scale:1.04}} whileTap={{scale:0.97}} onClick={() => setShowCall(o=>!o)}
                    style={{ background:'rgba(255,255,255,0.07)', color:'#fff', height:50, padding:'0 28px', borderRadius:999, fontWeight:600, fontSize:15, border:'1px solid rgba(255,255,255,0.15)', cursor:'pointer', display:'flex', alignItems:'center', gap:8 }}>
                    <Phone style={{width:16,height:16,color:'#86EFAC'}} /> Talk to sales
                  </motion.button>
                  <AnimatePresence>
                    {showCall && (
                      <motion.div initial={{opacity:0,y:8,scale:0.95}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:8,scale:0.95}}
                        style={{ position:'absolute', top:'calc(100% + 10px)', left:0, background:'#fff', borderRadius:18, boxShadow:'0 12px 40px rgba(0,0,0,0.22)', padding:18, minWidth:270, zIndex:200 }}>
                        <p style={{ fontSize:11, color:'#9CA3AF', fontWeight:700, textTransform:'uppercase', letterSpacing:'0.08em', margin:'0 0 12px' }}>Our Sales Team</p>
                        <div style={{ background:'#F0FDF4', borderRadius:12, padding:'12px 16px', marginBottom:10 }}>
                          <p style={{ fontSize:12, color:'#6B7280', margin:'0 0 3px', fontWeight:600 }}>Direct Sales Line</p>
                          <p style={{ fontSize:20, fontWeight:900, color:'#09915F', margin:0 }}>{SALES_PHONE}</p>
                        </div>
                        <a href="tel:+15551730883" style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8, background:'#09915F', color:'#fff', borderRadius:12, padding:'12px 0', fontWeight:700, fontSize:15, textDecoration:'none' }}>
                          <Phone style={{width:17,height:17}} /> Dial Now
                        </a>
                        <p style={{ fontSize:11, color:'#9CA3AF', textAlign:'center', margin:'10px 0 0' }}>Mon–Sat · 8 AM – 8 PM IST</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>

              {/* STATS */}
              <motion.div className="business-hero-stats" initial={{opacity:0}} animate={{opacity:1}} transition={{delay:0.4}}
                style={{ display:'flex', borderTop:'1px solid rgba(255,255,255,0.08)', paddingTop:28 }}>
                {[['2,400+','Verified farmers'],['₹12 Cr+','Traded monthly'],['32%','Avg. cost saving']].map(([v,l],i) => (
                  <div key={i} style={{ flex:1, borderLeft:i>0?'1px solid rgba(255,255,255,0.08)':'none', paddingLeft:i>0?28:0 }}>
                    <div style={{ color:'#fff', fontSize:26, fontWeight:900 }}>{v}</div>
                    <div style={{ color:'#7C9688', fontSize:13, marginTop:3 }}>{l}</div>
                  </div>
                ))}
              </motion.div>
            </div>

            {/* RIGHT — LiveQuote */}
            <div className="business-live-quote-wrap" style={{ display:'flex', alignItems:'flex-start', justifyContent:'center' }}>
              <div style={{ width:'100%', maxWidth:400 }}><LiveQuote /></div>
            </div>
          </div>
        </div>
      </section>

      {/* ── FARMER DASHBOARD (appears after quote submitted) ── */}
      {quotes.length > 0 && (
        <div style={{ background:'#FAFAFA', borderTop:'1px solid #E5E7EB', padding:'40px 24px' }}>
          <div style={{ maxWidth:1280, margin:'0 auto' }}>
            {/* Farmer Panel Header */}
            <div onClick={() => setFarmerOpen(o=>!o)} style={{ background:'#041F12', borderRadius:16, padding:'16px 24px', display:'flex', alignItems:'center', justifyContent:'space-between', cursor:'pointer', marginBottom:farmerOpen?16:0 }}>
              <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                <div style={{ position:'relative' }}>
                  <Bell style={{ width:22, height:22, color:'#4ADE80' }} />
                  {pending.length>0 && <span style={{ position:'absolute', top:-4, right:-4, width:16, height:16, background:'#FF3B30', borderRadius:'50%', fontSize:10, fontWeight:700, color:'#fff', display:'flex', alignItems:'center', justifyContent:'center' }}>{pending.length}</span>}
                </div>
                <div>
                  <p style={{ color:'#fff', fontWeight:700, fontSize:15, margin:0, display:'flex', alignItems:'center', gap:6 }}><Building2 style={{width:16,height:16,color:'#4ADE80'}} /> Farmer Negotiation Dashboard</p>
                  <p style={{ color:'#4ADE80', fontSize:12, margin:0 }}>{pending.length} pending · {responded.length} responded</p>
                </div>
              </div>
              {farmerOpen ? <ChevronUp style={{color:'#4ADE80',width:20,height:20}} /> : <ChevronDown style={{color:'#4ADE80',width:20,height:20}} />}
            </div>

            <AnimatePresence>
              {farmerOpen && (
                <motion.div initial={{height:0,opacity:0}} animate={{height:'auto',opacity:1}} exit={{height:0,opacity:0}} style={{overflow:'hidden'}}>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }} className="farmer-grid">
                    {/* Pending */}
                    <div>
                      <p style={{ fontSize:12, fontWeight:700, color:'#9CA3AF', textTransform:'uppercase', marginBottom:12, letterSpacing:'0.08em', display:'flex', alignItems:'center', gap:6 }}><Inbox style={{width:14,height:14}} /> Incoming Bids ({pending.length})</p>
                      {pending.length===0 && <div style={{ textAlign:'center', color:'#9CA3AF', padding:'24px 0', fontSize:14 }}>No pending bids</div>}
                      {pending.map(q => (
                        <div key={q.id} style={{ border:'1.5px solid #FEF08A', background:'#FEFCE8', borderRadius:14, marginBottom:10, overflow:'hidden' }}>
                          <div onClick={() => setExpanded(expanded===q.id?null:q.id)} style={{ padding:'12px 16px', cursor:'pointer', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                            <div>
                              <p style={{ fontWeight:700, fontSize:14, color:'#111', margin:0 }}>{q.businessName}</p>
                              <p style={{ fontSize:12, color:'#6B7280', margin:'3px 0 0', display:'flex', alignItems:'center', gap:4 }}><MapPin style={{width:12,height:12}} /> {q.city} · {q.items.length} items · ₹{q.items.reduce((s,i)=>s+i.quantity*i.bidPrice,0).toLocaleString()}</p>
                            </div>
                            {expanded===q.id ? <ChevronUp style={{width:16,height:16,color:'#6B7280'}}/> : <ChevronDown style={{width:16,height:16,color:'#6B7280'}}/>}
                          </div>
                          <AnimatePresence>
                            {expanded===q.id && (
                              <motion.div initial={{height:0}} animate={{height:'auto'}} exit={{height:0}} style={{overflow:'hidden'}}>
                                <div style={{ padding:'0 16px 16px', borderTop:'1px solid #FEF08A' }}>
                                  {/* Items table */}
                                  <div style={{ marginTop:10, marginBottom:10 }}>
                                    {q.items.map(item => (
                                      <div key={item.id} style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr 1.2fr', gap:6, alignItems:'center', padding:'6px 0', borderBottom:'1px solid #F5F5F5' }}>
                                        <span style={{ fontSize:13, fontWeight:600 }}>{item.vegetable}</span>
                                        <span style={{ fontSize:13, color:'#6B7280' }}>{item.quantity}kg</span>
                                        <span style={{ fontSize:13, fontWeight:700, color:'#09915F' }}>₹{item.bidPrice}/kg</span>
                                        {negotiating===q.id ? (
                                          <div style={{ position:'relative' }}>
                                            <span style={{ position:'absolute', left:8, top:'50%', transform:'translateY(-50%)', fontSize:12, color:'#6B7280' }}>₹</span>
                                            <input type="number" placeholder="counter" style={{ ...inp, paddingLeft:22, fontSize:12, padding:'6px 8px 6px 22px' }}
                                              value={counterPrices[item.id]||''} onChange={e => setCounterPrices(p=>({...p,[item.id]:Number(e.target.value)}))} />
                                          </div>
                                        ) : <span style={{ fontSize:12, color:'#ccc' }}>—</span>}
                                      </div>
                                    ))}
                                  </div>
                                  {negotiating===q.id && (
                                    <textarea placeholder="Message to buyer (optional)..." value={counterMsg} onChange={e=>setCounterMsg(e.target.value)}
                                      style={{ ...inp, resize:'none', height:60, marginBottom:10, fontSize:13 }} />
                                  )}
                                  <div style={{ display:'flex', gap:8 }}>
                                    {negotiating===q.id ? (
                                      <>
                                        <button onClick={() => farmerAction(q.id,'counter_offered')} style={{ flex:1, background:'#F59E0B', color:'#fff', border:'none', borderRadius:10, padding:'9px 0', fontWeight:700, fontSize:13, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:4 }}><Send style={{width:13,height:13}}/> Send Counter-Offer</button>
                                        <button onClick={() => {setNegotiating(null);setCounterPrices({});}} style={{ padding:'9px 14px', background:'#F3F4F6', border:'none', borderRadius:10, fontWeight:600, fontSize:13, cursor:'pointer' }}>Cancel</button>
                                      </>
                                    ) : (
                                      <>
                                        <button onClick={() => farmerAction(q.id,'accepted')} style={{ flex:1, background:'#09915F', color:'#fff', border:'none', borderRadius:10, padding:'9px 0', fontWeight:700, fontSize:12, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:4 }}>
                                          <CheckCircle style={{width:13,height:13}}/> Accept
                                        </button>
                                        <button onClick={() => setNegotiating(q.id)} style={{ flex:1, background:'#F59E0B', color:'#fff', border:'none', borderRadius:10, padding:'9px 0', fontWeight:700, fontSize:12, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:4 }}>
                                          <MessageSquare style={{width:13,height:13}}/> Negotiate
                                        </button>
                                        <button onClick={() => farmerAction(q.id,'rejected')} style={{ flex:1, background:'#FEF2F2', color:'#EF4444', border:'1.5px solid #FECACA', borderRadius:10, padding:'9px 0', fontWeight:700, fontSize:12, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:4 }}>
                                          <XCircle style={{width:13,height:13}}/> Reject
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      ))}
                    </div>

                    {/* Responded */}
                    <div>
                      <p style={{ fontSize:12, fontWeight:700, color:'#9CA3AF', textTransform:'uppercase', marginBottom:12, letterSpacing:'0.08em', display:'flex', alignItems:'center', gap:6 }}><Send style={{width:14,height:14}} /> Farmer Responses ({responded.length})</p>
                      {responded.length===0 && <div style={{ textAlign:'center', color:'#9CA3AF', padding:'24px 0', fontSize:14 }}>No responses yet — accept or negotiate a bid above</div>}
                      {responded.map(q => {
                        const cfg = { accepted:{bg:'#F0FDF4',border:'#BBF7D0',badge:'Accepted',color:'#166534'}, rejected:{bg:'#FFF1F2',border:'#FECDD3',badge:'Rejected',color:'#991B1B'}, counter_offered:{bg:'#FFFBEB',border:'#FDE68A',badge:'Counter-Offer',color:'#713F12'} }[q.status as 'accepted'|'rejected'|'counter_offered'];
                        return (
                          <div key={q.id} style={{ border:`1.5px solid ${cfg.border}`, background:cfg.bg, borderRadius:14, padding:'12px 16px', marginBottom:10 }}>
                            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:6 }}>
                              <span style={{ fontSize:14, fontWeight:700, color:'#111' }}>{q.businessName}</span>
                              <span style={{ fontSize:11, fontWeight:800, padding:'3px 10px', borderRadius:999, background:'rgba(255,255,255,0.6)', color:cfg.color }}>{cfg.badge}</span>
                            </div>
                            {q.farmerMessage && <p style={{ fontSize:12, color:'#374151', margin:0, lineHeight:1.5, background:'rgba(255,255,255,0.6)', borderRadius:8, padding:'8px 12px' }}>{q.farmerMessage}</p>}
                            {q.status==='counter_offered' && q.items.filter(i=>i.counterPrice).map(item => (
                              <div key={item.id} style={{ display:'flex', justifyContent:'space-between', fontSize:12, padding:'3px 0', color:'#374151' }}>
                                <span>{item.vegetable}</span>
                                <span><s style={{color:'#9CA3AF',marginRight:4}}>₹{item.bidPrice}</s><strong style={{color:'#F59E0B'}}>₹{item.counterPrice}/kg</strong></span>
                              </div>
                            ))}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* ── BULK QUOTE MODAL ──────────────────────────── */}
      <AnimatePresence>
        {showModal && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setShowModal(false)}
            style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.65)', backdropFilter:'blur(6px)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
            <motion.div initial={{opacity:0,scale:0.93,y:24}} animate={{opacity:1,scale:1,y:0}} exit={{opacity:0,scale:0.93,y:24}} transition={{duration:0.28}}
              onClick={e=>e.stopPropagation()}
              style={{ background:'#fff', borderRadius:24, width:'100%', maxWidth:580, maxHeight:'92vh', overflowY:'auto', boxShadow:'0 30px 80px rgba(0,0,0,0.3)', display:'flex', flexDirection:'column' }}>

              {submitted ? (
                <div style={{ padding:40, textAlign:'center' }}>
                  <div style={{ display:'flex', justifyContent:'center', marginBottom:16 }}><CheckCircle style={{width:52,height:52,color:'#09915F'}}/></div>
                  <h2 style={{ fontSize:22, fontWeight:800, color:'#111', marginBottom:12 }}>Quote Sent to Farmers!</h2>
                  <p style={{ color:'#6B7280', fontSize:15, lineHeight:1.7, marginBottom:20 }}>
                    Your bid for <strong>{items.length} item{items.length>1?'s':''}</strong> worth <strong>₹{total.toLocaleString()}</strong> is now live.
                    Check the <strong>Farmer Dashboard</strong> below to see responses in real-time.
                  </p>
                  <a href="tel:+15551730883" style={{ display:'inline-flex', alignItems:'center', gap:8, background:'#09915F', color:'#fff', padding:'12px 28px', borderRadius:999, fontWeight:700, fontSize:15, textDecoration:'none', marginBottom:12 }}>
                    <Phone style={{width:16,height:16}}/> {SALES_PHONE}
                  </a>
                  <br/>
                  <button onClick={() => setShowModal(false)} style={{ background:'none', border:'none', color:'#9CA3AF', fontSize:14, cursor:'pointer', textDecoration:'underline' }}>Close & View Dashboard</button>
                </div>
              ) : (
                <>
                  {/* Header */}
                  <div style={{ padding:'22px 26px 18px', borderBottom:'1px solid #F0F0F0', display:'flex', justifyContent:'space-between', alignItems:'center', flexShrink:0 }}>
                    <div>
                      <h2 style={{ fontSize:19, fontWeight:800, color:'#111', margin:0 }}>Request Bulk Quote</h2>
                      <p style={{ fontSize:13, color:'#9CA3AF', marginTop:4 }}>Step {step} of 3 — {step===1?'Your Details':step===2?'Add Vegetables & Bid Prices':'Review & Submit'}</p>
                    </div>
                    <button onClick={() => setShowModal(false)} style={{ background:'#F3F4F6', border:'none', borderRadius:'50%', width:34, height:34, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                      <X style={{width:17,height:17,color:'#374151'}}/>
                    </button>
                  </div>

                  {/* Progress */}
                  <div style={{ height:3, background:'#F0F0F0', flexShrink:0 }}>
                    <motion.div animate={{ width:`${(step/3)*100}%` }} style={{ height:'100%', background:'#09915F' }} transition={{duration:0.35}} />
                  </div>

                  <div style={{ padding:'22px 26px', flex:1, overflowY:'auto' }}>
                    {/* STEP 1 */}
                    {step===1 && (
                      <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
                        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                          <div><label style={lbl}>Your Name *</label><input style={inp} placeholder="Rajesh Kumar" value={buyer.name} onChange={e=>setBuyer({...buyer,name:e.target.value})} /></div>
                          <div><label style={lbl}>Business Name *</label><input style={inp} placeholder="Hotel Grand" value={buyer.business} onChange={e=>setBuyer({...buyer,business:e.target.value})} /></div>
                        </div>
                        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                          <div><label style={lbl}>Phone *</label><input style={inp} placeholder="+91 98765 43210" value={buyer.phone} onChange={e=>setBuyer({...buyer,phone:e.target.value})} /></div>
                          <div>
                            <label style={lbl}>Delivery City *</label>
                            <select style={inp} value={buyer.city} onChange={e=>setBuyer({...buyer,city:e.target.value})}>
                              <option value="">Select city...</option>
                              {CITIES.map(c=><option key={c}>{c}</option>)}
                            </select>
                          </div>
                        </div>
                        <a href="tel:+15551730883" style={{ display:'flex', alignItems:'center', gap:12, background:'#F0FDF4', border:'1.5px solid #BBF7D0', borderRadius:12, padding:'13px 16px', textDecoration:'none' }}>
                          <div style={{ width:38, height:38, background:'#09915F', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                            <Phone style={{width:17,height:17,color:'#fff'}}/>
                          </div>
                          <div>
                            <p style={{ fontSize:11, color:'#6B7280', margin:0, fontWeight:600 }}>Prefer to talk? Call our sales team</p>
                            <p style={{ fontSize:16, color:'#09915F', margin:0, fontWeight:800 }}>{SALES_PHONE}</p>
                          </div>
                          <span style={{ marginLeft:'auto', fontSize:12, color:'#09915F', fontWeight:700, background:'#DCFCE7', padding:'4px 10px', borderRadius:999 }}>Tap to Call</span>
                        </a>
                      </div>
                    )}

                    {/* STEP 2 */}
                    {step===2 && (
                      <div>
                        <p style={{ fontSize:13, color:'#6B7280', marginBottom:14 }}>Set your <strong>bid price per kg</strong> — farmers will see this and can accept or negotiate.</p>
                        <div style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr 32px', gap:8, paddingBottom:8, borderBottom:'2px solid #F0F0F0', marginBottom:8 }}>
                          {['Vegetable','Qty (kg)','Bid ₹/kg',''].map(h=><span key={h} style={{ fontSize:10, fontWeight:700, color:'#9CA3AF', textTransform:'uppercase' }}>{h}</span>)}
                        </div>
                        <AnimatePresence>
                          {items.map(item => (
                            <motion.div key={item.id} initial={{opacity:0,y:-6}} animate={{opacity:1,y:0}} exit={{opacity:0,x:-20}}
                              style={{ display:'grid', gridTemplateColumns:'2fr 1fr 1fr 32px', gap:8, marginBottom:8, alignItems:'center' }}>
                              <select style={inp} value={item.vegetable} onChange={e=>updateItem(item.id,'vegetable',e.target.value)}>
                                {VEGETABLES.map(v=><option key={v}>{v}</option>)}
                              </select>
                              <input style={inp} type="number" min="10" value={item.quantity} onChange={e=>updateItem(item.id,'quantity',Number(e.target.value))} />
                              <div style={{position:'relative'}}>
                                <span style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#6B7280', fontSize:13 }}>₹</span>
                                <input style={{...inp, paddingLeft:24}} type="number" min="1" value={item.bidPrice} onChange={e=>updateItem(item.id,'bidPrice',Number(e.target.value))} />
                              </div>
                              <button onClick={()=>removeItem(item.id)} style={{ width:32, height:32, background:'#FEF2F2', border:'none', borderRadius:8, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', opacity:items.length===1?0.4:1 }}>
                                <Trash2 style={{width:14,height:14,color:'#EF4444'}}/>
                              </button>
                            </motion.div>
                          ))}
                        </AnimatePresence>
                        <button onClick={addItem} style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6, background:'none', border:'1.5px dashed #BBF7D0', borderRadius:10, padding:'10px 0', color:'#09915F', fontWeight:600, fontSize:14, cursor:'pointer', width:'100%', marginTop:4 }}>
                          <Plus style={{width:15,height:15}}/> Add another vegetable
                        </button>
                        <div style={{ background:'#F0FDF4', borderRadius:12, padding:'13px 16px', marginTop:14, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                          <span style={{ fontSize:14, color:'#374151', fontWeight:600 }}>Total Bid · {items.reduce((s,i)=>s+i.quantity,0)} kg</span>
                          <span style={{ fontSize:20, fontWeight:900, color:'#09915F' }}>₹{total.toLocaleString()}</span>
                        </div>
                      </div>
                    )}

                    {/* STEP 3 */}
                    {step===3 && (
                      <div>
                        <div style={{ background:'#F9FAFB', borderRadius:14, padding:18, marginBottom:16 }}>
                          <p style={{ fontSize:11, fontWeight:700, color:'#9CA3AF', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:12 }}>Business Details</p>
                          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                            {[['Name',buyer.name],['Business',buyer.business],['Phone',buyer.phone],['City',buyer.city]].map(([k,v])=>(
                              <div key={k}><span style={{ fontSize:11, color:'#9CA3AF', fontWeight:600, textTransform:'uppercase' }}>{k}</span><p style={{ fontSize:14, color:'#111', fontWeight:700, margin:'2px 0 0' }}>{v}</p></div>
                            ))}
                          </div>
                        </div>
                        <div style={{ background:'#F9FAFB', borderRadius:14, padding:18 }}>
                          <p style={{ fontSize:11, fontWeight:700, color:'#9CA3AF', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:12 }}>Vegetables & Bid Prices</p>
                          {items.map((item,i) => (
                            <div key={item.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'9px 0', borderBottom:i<items.length-1?'1px solid #E5E7EB':'none' }}>
                              <div><span style={{ fontSize:14, fontWeight:700 }}>{item.vegetable}</span><span style={{ fontSize:13, color:'#6B7280', marginLeft:8 }}>{item.quantity} kg</span></div>
                              <div style={{ textAlign:'right' }}><span style={{ fontSize:15, fontWeight:800, color:'#09915F' }}>₹{item.bidPrice}/kg</span><p style={{ fontSize:11, color:'#9CA3AF', margin:'2px 0 0' }}>= ₹{(item.quantity*item.bidPrice).toLocaleString()}</p></div>
                            </div>
                          ))}
                          <div style={{ display:'flex', justifyContent:'space-between', marginTop:12, paddingTop:12, borderTop:'2px solid #E5E7EB' }}>
                            <span style={{ fontWeight:700, color:'#111' }}>Total</span>
                            <span style={{ fontSize:18, fontWeight:900, color:'#09915F' }}>₹{total.toLocaleString()}</span>
                          </div>
                        </div>
                        <p style={{ fontSize:12, color:'#9CA3AF', marginTop:14, lineHeight:1.6 }}>Farmers will see your bid and can Accept, Reject, or send a Counter-Offer. You'll see responses instantly in the Farmer Dashboard.</p>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div style={{ padding:'14px 26px 22px', borderTop:'1px solid #F0F0F0', display:'flex', gap:10, flexShrink:0 }}>
                    {step>1 && <button onClick={()=>setStep(s=>(s-1) as 1|2|3)} style={{ flex:1, background:'#F3F4F6', color:'#374151', border:'none', borderRadius:12, padding:'13px 0', fontWeight:700, fontSize:15, cursor:'pointer' }}>← Back</button>}
                    {step<3 ? (
                      <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}} onClick={()=>setStep(s=>(s+1) as 2|3)}
                        disabled={(step===1&&(!buyer.name||!buyer.business||!buyer.phone||!buyer.city))||(step===2&&items.some(i=>!i.quantity||!i.bidPrice))}
                        style={{ flex:2, background:'#09915F', color:'#fff', border:'none', borderRadius:12, padding:'13px 0', fontWeight:700, fontSize:15, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, opacity:((step===1&&(!buyer.name||!buyer.business||!buyer.phone||!buyer.city))||(step===2&&items.some(i=>!i.quantity||!i.bidPrice)))?0.5:1 }}>
                        Continue <ChevronRight style={{width:17,height:17}}/>
                      </motion.button>
                    ) : (
                      <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}} onClick={submitQuote}
                        style={{ flex:2, background:'#09915F', color:'#fff', border:'none', borderRadius:12, padding:'13px 0', fontWeight:700, fontSize:15, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8 }}>
                        <Send style={{width:17,height:17}}/> Send to Farmers
                      </motion.button>
                    )}
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

