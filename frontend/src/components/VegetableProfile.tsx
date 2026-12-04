import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star, Heart, Share2, ShoppingCart, Zap, ArrowLeft,
  MapPin, Truck, Shield, RotateCcw, MessageCircle, Phone,
  Leaf, Award, Calendar, Package, AlertCircle, CheckCircle,
  ThumbsUp, Flag, GitCompare, Clock
} from 'lucide-react';

// ─── Types ────────────────────────────────────────────────────────────────────
interface FarmProduct {
  id: number;
  name: string;
  category: string;
  farmer: string;
  location: string;
  price: number;
  unit: string;
  rating: number;
  reviews: number;
  img: string;
  badge: string;
  organic: boolean;
}

interface Review {
  id: number;
  user: string;
  avatar: string;
  rating: number;
  date: string;
  comment: string;
  likes: number;
  verified: boolean;
}

interface VegetableProfileProps {
  product: FarmProduct;
  allProducts: FarmProduct[];
  onClose: () => void;
  onAddToCart: (item: { id: number; name: string; price: number; unit: string; img: string; farm: string; qty: number }) => void;
  user: { name: string; email: string } | null;
  onRequireAuth: () => void;
  onStartChatWithFarmer: (farmerId: number, name: string, farmName: string, img: string) => void;
}

// ─── Rich metadata per product ─────────────────────────────────────────────
const PRODUCT_META: Record<number, {
  description: string;
  nutrition: { label: string; value: string }[];
  storage: string;
  harvestDate: string;
  freshnessDays: number;
  discount: number;
  stock: number;
  images: string[];
  farmerBio: string;
  farmName: string;
  experience: number;
  certifications: string[];
  practices: string[];
  farmerPhone: string;
  seasonal: boolean;
}> = {
  1: {
    description: "Our Fresh Red Onions are hand-picked from the fertile red soil of Nashik — India's onion capital. Bold in flavour, firm in texture and naturally sweet when cooked. Perfect for curries, biryanis, salads and everything in between.",
    nutrition: [{ label:'Calories', value:'40 kcal' },{ label:'Carbs', value:'9.3g' },{ label:'Protein', value:'1.1g' },{ label:'Fibre', value:'1.7g' },{ label:'Vitamin C', value:'7.4mg' },{ label:'Iron', value:'0.2mg' }],
    storage: "Store in a cool, dry, well-ventilated place away from direct sunlight. Do not refrigerate. Use within 10–14 days of delivery.",
    harvestDate: "2026-07-13", freshnessDays: 14, discount: 10, stock: 240,
    images: ['/images/onions.jpg','/images/tomatoes.jpg','/images/eggs.jpg'],
    farmerBio: "Raju Kumar is a third-generation farmer from Nashik with over 18 years of experience growing premium red onions. He exports to 6 countries and follows sustainable water management practices.",
    farmName: "Raju's Red Earth Farm", experience: 18, certifications: ['FSSAI Certified','Residue-Free Certified'],
    practices: ['Drip Irrigation','Zero Chemical Pesticides','Soil Health Card holder'],
    farmerPhone: '+91 98234 56789', seasonal: false,
  },
  2: {
    description: "Farm Brown Eggs laid by free-range hens fed on organic grain and greens. Rich golden yolks, firm whites, and superior flavour. No hormones, no antibiotics — just pure, farm-fresh goodness.",
    nutrition: [{ label:'Calories', value:'155 kcal' },{ label:'Protein', value:'13g' },{ label:'Fat', value:'11g' },{ label:'Vitamin D', value:'41 IU' },{ label:'Choline', value:'294mg' },{ label:'Iron', value:'1.75mg' }],
    storage: "Refrigerate immediately upon delivery. Store in the original tray on the middle shelf of your refrigerator. Use within 21 days.",
    harvestDate: "2026-07-14", freshnessDays: 21, discount: 0, stock: 80,
    images: ['/images/eggs.jpg','/images/milk.jpg'],
    farmerBio: "Savita Devi runs a model free-range poultry farm in Pune, certified by FSSAI. Her 500+ happy hens roam 2 acres of green pasture and are fed a 100% organic diet.",
    farmName: "Savita's Happy Hens Farm", experience: 12, certifications: ['FSSAI Certified','Organic India Certified','HACCP Compliant'],
    practices: ['Free-range poultry','Organic feed only','No antibiotics ever'],
    farmerPhone: '+91 97123 45678', seasonal: false,
  },
  3: {
    description: "Premium Strawberries grown at 1,300m altitude in Mahabaleshwar's cool hills. Naturally sweet, brilliantly red, and harvested at peak ripeness. No artificial ripening — just mountain-fresh perfection.",
    nutrition: [{ label:'Calories', value:'32 kcal' },{ label:'Carbs', value:'7.7g' },{ label:'Vitamin C', value:'58.8mg' },{ label:'Fibre', value:'2g' },{ label:'Folate', value:'24µg' },{ label:'Potassium', value:'153mg' }],
    storage: "Refrigerate in the punnet without washing. Wash only before eating. Best consumed within 3–5 days of delivery.",
    harvestDate: "2026-07-14", freshnessDays: 5, discount: 15, stock: 45,
    images: ['/images/strawberries.jpg','/images/mangoes.jpg'],
    farmerBio: "Vinod Patil has been cultivating strawberries in Mahabaleshwar for 22 years. His high-altitude farm uses only organic fertilisers and natural pest control, producing berries that rival European quality.",
    farmName: "Patil Hill Orchards", experience: 22, certifications: ['Organic India Certified','GlobalGAP Certified'],
    practices: ['High-altitude natural growing','Organic fertiliser only','Handpicked at peak ripeness'],
    farmerPhone: '+91 94567 12345', seasonal: true,
  },
  4: {
    description: "Sun-Ripened Tomatoes from Hosur's warm climate — vine-ripened for maximum lycopene, natural sweetness and rich flavour. Ideal for curries, pasta sauces, soups, and fresh salads.",
    nutrition: [{ label:'Calories', value:'18 kcal' },{ label:'Carbs', value:'3.9g' },{ label:'Lycopene', value:'2.57mg' },{ label:'Vitamin C', value:'13.7mg' },{ label:'Potassium', value:'237mg' },{ label:'Fibre', value:'1.2g' }],
    storage: "Store at room temperature away from direct sunlight. Refrigerate only once fully ripe. Use within 5–7 days.",
    harvestDate: "2026-07-13", freshnessDays: 7, discount: 5, stock: 185,
    images: ['/images/tomatoes.jpg','/images/onions.jpg'],
    farmerBio: "Geetha Nair is an award-winning farmer from Hosur who switched to natural farming in 2015. Her 8-acre tomato farm uses only cow-dung compost and zero synthetic inputs.",
    farmName: "Geetha's Sunshine Farms", experience: 15, certifications: ['Natural Farming Certified','State Best Farmer Award 2024'],
    practices: ['Zero synthetic inputs','Cow-dung composting','Integrated Pest Management'],
    farmerPhone: '+91 89234 56780', seasonal: false,
  },
  5: {
    description: "Farm Fresh A2 Milk from desi Gir cows raised on open pastures in Anand. Rich in A2 beta-casein protein, naturally easy to digest and full of nutrients your family deserves.",
    nutrition: [{ label:'Calories', value:'61 kcal' },{ label:'Protein', value:'3.2g' },{ label:'Fat', value:'3.6g' },{ label:'Calcium', value:'113mg' },{ label:'Vitamin B12', value:'0.4µg' },{ label:'Phosphorus', value:'84mg' }],
    storage: "Refrigerate immediately. Boil before consumption. Use within 2–3 days of delivery.",
    harvestDate: "2026-07-15", freshnessDays: 3, discount: 0, stock: 120,
    images: ['/images/milk.jpg','/images/eggs.jpg'],
    farmerBio: "Suresh Yadav manages a herd of 60 desi Gir cows in Anand — the dairy capital of India. His cows graze freely on natural pasture, yielding premium A2 milk with exceptional taste.",
    farmName: "Yadav Gir Gaushala", experience: 20, certifications: ['FSSAI Certified','A2 Milk Certified','ISO 22000:2018'],
    practices: ['Free-grazing Gir cows','No hormones or antibiotics','Daily fresh delivery'],
    farmerPhone: '+91 96789 01234', seasonal: false,
  },
  6: {
    description: "Authentic Alphonso Mangoes from Ratnagiri — the GI-tagged king of mangoes. Saffron-coloured flesh, heavenly aroma, and unmatched sweetness. Each mango is hand-graded and tissue-paper wrapped.",
    nutrition: [{ label:'Calories', value:'60 kcal' },{ label:'Carbs', value:'15g' },{ label:'Vitamin A', value:'54µg' },{ label:'Vitamin C', value:'36.4mg' },{ label:'Fibre', value:'1.6g' },{ label:'Potassium', value:'168mg' }],
    storage: "Store at room temperature to ripen. Once ripe, refrigerate and consume within 3–4 days. Do not freeze.",
    harvestDate: "2026-07-10", freshnessDays: 10, discount: 20, stock: 30,
    images: ['/images/mangoes.jpg','/images/strawberries.jpg'],
    farmerBio: "Dinesh Kulkarni is a 3rd-generation mango orchardist in Ratnagiri with GI-tag certification for Alphonso mangoes. His 50-year-old mango trees produce the finest Hapus in India.",
    farmName: "Kulkarni Orchards, Devgad", experience: 28, certifications: ['GI Tag Certified — Alphonso Mango','APEDA Export Certified','Organic India'],
    practices: ['50+ year old trees','Zero chemical ripening','Hand-graded & tissue wrapped'],
    farmerPhone: '+91 99876 54321', seasonal: true,
  },
};

const DEFAULT_META = PRODUCT_META[1];

const MOCK_REVIEWS: Review[] = [
  { id:1, user:'Priya Sharma', avatar:'PS', rating:5, date:'12 Jul 2026', comment:'Absolutely fresh and delivered on time! The onions were firm and aromatic — exactly what I needed for my restaurant.', likes:24, verified:true },
  { id:2, user:'Amit Joshi', avatar:'AJ', rating:4, date:'10 Jul 2026', comment:'Good quality. Slightly smaller than expected but the taste was excellent. Will order again.', likes:12, verified:true },
  { id:3, user:'Sunita Verma', avatar:'SV', rating:5, date:'8 Jul 2026', comment:'Best produce I\'ve ordered online. Freshness is unbelievable. The farmer packaging was neat and hygienic.', likes:31, verified:false },
  { id:4, user:'Rahul Mehta', avatar:'RM', rating:3, date:'5 Jul 2026', comment:'Decent quality but delivery was a bit late. Product itself was fresh though.', likes:5, verified:true },
];

export default function VegetableProfile({ product, allProducts, onClose, onAddToCart, user, onRequireAuth, onStartChatWithFarmer }: VegetableProfileProps) {
  const meta = PRODUCT_META[product.id] || DEFAULT_META;
  const [qty, setQty] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [pinCode, setPinCode] = useState('');
  const [pinResult, setPinResult] = useState<'available'|'unavailable'|null>(null);
  const [activeImg, setActiveImg] = useState(0);
  const [activeTab, setActiveTab] = useState<'details'|'nutrition'|'reviews'>('details');
  const [cartAdded, setCartAdded] = useState(false);
  const [shared, setShared] = useState(false);
  const [showReport, setShowReport] = useState(false);

  const discountedPrice = meta.discount > 0 ? Math.round(product.price * (1 - meta.discount/100)) : product.price;
  const daysLeft = meta.freshnessDays;
  const freshnessColor = daysLeft <= 3 ? '#EF4444' : daysLeft <= 7 ? '#F59E0B' : '#09915F';

  const checkAuth = () => {
    if (!user) {
      onRequireAuth();
      return false;
    }
    return true;
  };

  const handleAddToCart = () => {
    onAddToCart({ id: product.id, name: product.name, price: discountedPrice, unit: product.unit, img: product.img, farm: meta.farmName, qty });
    setCartAdded(true);
    setTimeout(() => setCartAdded(false), 2000);
  };

  const checkPin = () => {
    if (pinCode.length === 6) {
      setPinResult(['400001','110001','560001','411001','500001','600001'].some(p => pinCode.startsWith(p.slice(0,3))) ? 'available' : 'unavailable');
    }
  };

  const related = allProducts.filter(p => p.id !== product.id && (p.category === product.category || p.farmer === product.farmer)).slice(0, 4);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{ position: 'fixed', inset: 0, zIndex: 1100, background: '#F8FAFC', overflowY: 'auto' }}
    >
      {/* ── TOP NAV ─────────────────────────────────────────── */}
      <div style={{ position: 'sticky', top: 0, zIndex: 100, background: 'rgba(255,255,255,0.96)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #E5E7EB', padding: '12px 24px', display: 'flex', alignItems: 'center', gap: 16 }}>
        {/* Circular back button with hover/tap animations */}
        <motion.button 
          onClick={onClose}
          whileHover={{ scale: 1.08, backgroundColor: '#F3F4F6', borderColor: '#9CA3AF' }}
          whileTap={{ scale: 0.94 }}
          style={{ width: 40, height: 40, borderRadius: '50%', background: '#fff', border: '1px solid #D1D5DB', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.05)', flexShrink: 0, transition: 'background-color 0.2s, border-color 0.2s', outline: 'none' }}
          title="Back to Shop"
        >
          <ArrowLeft style={{ width: 18, height: 18, color: '#374151' }} />
        </motion.button>

        {/* Flex Spacer */}
        <div style={{ flex: 1 }} />
        <div style={{ display:'flex', gap:8 }}>
          <IconBtn onClick={() => { if (checkAuth()) setWishlisted(w=>!w); }} title="Wishlist">
            <Heart style={{width:17,height:17}} fill={wishlisted?'#EF4444':'none'} color={wishlisted?'#EF4444':'#374151'} />
          </IconBtn>
          <IconBtn onClick={() => { setShared(true); setTimeout(()=>setShared(false),2000); }} title="Share">
            {shared ? <CheckCircle style={{width:17,height:17,color:'#09915F'}}/> : <Share2 style={{width:17,height:17}}/>}
          </IconBtn>
          <IconBtn onClick={() => {}} title="Compare"><GitCompare style={{width:17,height:17}}/></IconBtn>
        </div>
      </div>

      {/* ── MAIN CONTENT ────────────────────────────────────── */}
      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '28px 20px 60px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 32 }} className="vp-grid">
          <style>{`
            @media(min-width:900px){ .vp-grid{ grid-template-columns: 1fr 1fr !important; } }
            .vp-tab { background:none; border:none; padding:10px 20px; font-size:14px; font-weight:600; cursor:pointer; border-bottom:2px solid transparent; color:#6B7280; transition:all 0.2s; }
            .vp-tab.active { color:#09915F; border-bottom-color:#09915F; }
            .vp-tab:hover { color:#09915F; }
            .card { background:#fff; border-radius:20px; border:1px solid #E5E7EB; overflow:hidden; }
            .pin-input:focus { outline:none; border-color:#09915F; }
            .qty-btn { background:#F3F4F6; border:none; width:36px; height:36px; border-radius:10px; font-size:18px; font-weight:700; cursor:pointer; display:flex; align-items:center; justify-content:center; color:#374151; }
            .qty-btn:hover { background:#E5E7EB; }
            .breadcrumb-link:hover { color: #09915F; text-decoration: underline; }
          `}</style>

          {/* ── LEFT: Images ──────────────────────────────── */}
          <div>
            <div className="card" style={{ padding: 0 }}>
              {/* Main Image */}
              <div style={{ position:'relative', borderRadius:'20px 20px 0 0', overflow:'hidden', background:'#F0F0F0', height: 360 }}>
                <motion.img key={activeImg} initial={{opacity:0,scale:1.04}} animate={{opacity:1,scale:1}} transition={{duration:0.3}}
                  src={meta.images[activeImg] || product.img} alt={product.name}
                  style={{ width:'100%', height:'100%', objectFit:'cover' }} />

                {/* Badges */}
                <div style={{ position:'absolute', top:16, left:16, display:'flex', flexDirection:'column', gap:8 }}>
                  {product.organic && <span style={{ background:'#09915F', color:'#fff', fontSize:11, fontWeight:800, padding:'4px 12px', borderRadius:999, display:'flex', alignItems:'center', gap:4 }}><Leaf style={{width:11,height:11}}/> ORGANIC</span>}
                  {meta.discount>0 && <span style={{ background:'#EF4444', color:'#fff', fontSize:11, fontWeight:800, padding:'4px 12px', borderRadius:999 }}>{meta.discount}% OFF</span>}
                  {meta.seasonal && <span style={{ background:'#F59E0B', color:'#fff', fontSize:11, fontWeight:800, padding:'4px 12px', borderRadius:999, display:'flex', alignItems:'center', gap:4 }}><Leaf style={{width:11,height:11}}/> SEASONAL</span>}
                </div>

                {/* Freshness */}
                <div style={{ position:'absolute', top:16, right:16, background:'rgba(0,0,0,0.55)', borderRadius:10, padding:'6px 12px', backdropFilter:'blur(6px)' }}>
                  <span style={{ color:freshnessColor, fontSize:12, fontWeight:700 }}>● Fresh for {daysLeft} more days</span>
                </div>
              </div>

              {/* Thumbnails */}
              {meta.images.length > 1 && (
                <div style={{ display:'flex', gap:10, padding:'14px 16px', background:'#FAFAFA', borderTop:'1px solid #F0F0F0' }}>
                  {meta.images.map((img, i) => (
                    <div key={i} onClick={() => setActiveImg(i)} style={{ width:64, height:64, borderRadius:10, overflow:'hidden', border:`2px solid ${activeImg===i?'#09915F':'#E5E7EB'}`, cursor:'pointer', flexShrink:0 }}>
                      <img src={img} alt="" style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* ── Delivery Info card ── */}
            <div className="card" style={{ padding:20, marginTop:16 }}>
              <p style={{ fontSize:13, fontWeight:700, color:'#374151', margin:'0 0 14px', textTransform:'uppercase', letterSpacing:'0.06em' }}>Delivery & Returns</p>
              {[
                { icon:<Truck style={{width:17,height:17,color:'#09915F'}}/>, text:'Free delivery on orders above ₹299' },
                { icon:<Clock style={{width:17,height:17,color:'#3B82F6'}}/>, text:'Estimated delivery: Tomorrow by 7 AM' },
                { icon:<RotateCcw style={{width:17,height:17,color:'#F59E0B'}}/>, text:'Easy 24-hour returns for quality issues' },
                { icon:<Shield style={{width:17,height:17,color:'#8B5CF6'}}/>, text:'100% Fresh guarantee or full refund' },
              ].map((item,i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'9px 0', borderBottom:i<3?'1px solid #F5F5F5':'none' }}>
                  <div style={{ width:34, height:34, background:'#F9FAFB', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>{item.icon}</div>
                  <span style={{ fontSize:13, color:'#374151' }}>{item.text}</span>
                </div>
              ))}
            </div>

            {/* ── PIN Check ── */}
            <div className="card" style={{ padding:20, marginTop:16 }}>
              <p style={{ fontSize:13, fontWeight:700, color:'#374151', margin:'0 0 12px', display:'flex', alignItems:'center', gap:6 }}><MapPin style={{width:15,height:15,color:'#09915F'}}/> Check Delivery Availability</p>
              <div style={{ display:'flex', gap:10 }}>
                <input className="pin-input" value={pinCode} onChange={e => { setPinCode(e.target.value.replace(/\D/g,'').slice(0,6)); setPinResult(null); }}
                  placeholder="Enter 6-digit PIN code" maxLength={6}
                  style={{ flex:1, border:'1.5px solid #E5E7EB', borderRadius:10, padding:'10px 14px', fontSize:14, color:'#111' }} />
                <button onClick={checkPin} style={{ background:'#09915F', color:'#fff', border:'none', borderRadius:10, padding:'10px 18px', fontWeight:700, fontSize:14, cursor:'pointer' }}>Check</button>
              </div>
              <AnimatePresence>
                {pinResult && (
                  <motion.div initial={{opacity:0,y:-6}} animate={{opacity:1,y:0}} style={{ marginTop:10, display:'flex', alignItems:'center', gap:8, fontSize:13, fontWeight:600, color:pinResult==='available'?'#09915F':'#EF4444' }}>
                    {pinResult==='available' ? <><CheckCircle style={{width:16,height:16}}/> Delivery available! Arrives tomorrow by 7 AM</> : <><AlertCircle style={{width:16,height:16}}/> Sorry, delivery not available to this PIN code yet.</>}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* ── RIGHT: Details ────────────────────────────── */}
          <div>
            {/* Category */}
            <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:10 }}>
              <span style={{ fontSize:12, fontWeight:700, color:'#09915F', background:'#E0F7EB', padding:'4px 12px', borderRadius:999 }}>{product.category}</span>
              {product.organic && <span style={{ fontSize:12, fontWeight:700, color:'#fff', background:'#09915F', padding:'4px 12px', borderRadius:999, display:'flex', alignItems:'center', gap:4 }}><Leaf style={{width:11,height:11}}/> Organic</span>}
              {meta.seasonal && <span style={{ fontSize:12, fontWeight:700, color:'#92400E', background:'#FEF3C7', padding:'4px 12px', borderRadius:999, display:'inline-flex', alignItems:'center', gap:4 }}><Leaf style={{width:11,height:11}}/> Seasonal Pick</span>}
            </div>

            <h1 style={{ fontSize:'clamp(1.6rem,3vw,2.2rem)', fontWeight:800, color:'#111', lineHeight:1.2, margin:'0 0 10px' }}>{product.name}</h1>

            {/* Rating Row */}
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
              <div style={{ display:'flex', alignItems:'center', gap:4, background:'#FEF9C3', borderRadius:8, padding:'4px 10px' }}>
                {[1,2,3,4,5].map(s => <Star key={s} style={{width:14,height:14}} fill={s<=Math.round(product.rating)?'#F59E0B':'none'} color={s<=Math.round(product.rating)?'#F59E0B':'#E5E7EB'}/>)}
                <span style={{ fontSize:13, fontWeight:800, color:'#92400E', marginLeft:4 }}>{product.rating}</span>
              </div>
              <span style={{ fontSize:13, color:'#6B7280' }}>{product.reviews.toLocaleString()} verified reviews</span>
              <span style={{ fontSize:13, color:'#09915F', fontWeight:600 }}>●  {meta.stock} in stock</span>
            </div>

            {/* Harvest & Freshness */}
            <div style={{ display:'flex', gap:10, marginBottom:20 }}>
              <div style={{ display:'flex', alignItems:'center', gap:6, background:'#F0FDF4', border:'1px solid #BBF7D0', borderRadius:10, padding:'8px 14px', fontSize:12, fontWeight:600, color:'#166534' }}>
                <Calendar style={{width:14,height:14}}/> Harvested {meta.harvestDate}
              </div>
              <div style={{ display:'flex', alignItems:'center', gap:6, background:'#FFF7ED', border:'1px solid #FED7AA', borderRadius:10, padding:'8px 14px', fontSize:12, fontWeight:600, color:'#92400E' }}>
                <Package style={{width:14,height:14}}/> Fresh for {daysLeft} days
              </div>
            </div>

            {/* Price */}
            <div style={{ background:'linear-gradient(135deg,#F0FDF4,#ECFDF5)', border:'1px solid #BBF7D0', borderRadius:16, padding:'18px 20px', marginBottom:20 }}>
              <div style={{ display:'flex', alignItems:'flex-end', gap:12, marginBottom:6 }}>
                <span style={{ fontSize:36, fontWeight:900, color:'#09915F', lineHeight:1 }}>₹{discountedPrice}</span>
                <span style={{ fontSize:16, color:'#6B7280', marginBottom:4 }}>/{product.unit}</span>
                {meta.discount>0 && <>
                  <span style={{ fontSize:18, color:'#9CA3AF', textDecoration:'line-through', marginBottom:4 }}>₹{product.price}</span>
                  <span style={{ fontSize:14, fontWeight:800, color:'#EF4444', background:'#FEE2E2', padding:'3px 10px', borderRadius:999, marginBottom:4 }}>Save {meta.discount}%</span>
                </>}
              </div>
              <p style={{ fontSize:12, color:'#6B7280', margin:0 }}>Inclusive of all taxes · Free delivery above ₹299</p>
            </div>

            {/* Qty Selector */}
            <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:16 }}>
              <span style={{ fontSize:14, fontWeight:600, color:'#374151' }}>Quantity:</span>
              <div style={{ display:'flex', alignItems:'center', gap:10, background:'#F9FAFB', border:'1.5px solid #E5E7EB', borderRadius:12, padding:'4px 8px' }}>
                <button className="qty-btn" onClick={() => setQty(q => Math.max(1,q-1))}>−</button>
                <span style={{ fontSize:16, fontWeight:800, color:'#111', minWidth:28, textAlign:'center' }}>{qty}</span>
                <button className="qty-btn" onClick={() => setQty(q => Math.min(10,q+1))}>+</button>
              </div>
              <span style={{ fontSize:13, color:'#6B7280' }}>{product.unit} each</span>
            </div>

            {/* Total */}
            <div style={{ fontSize:14, color:'#374151', marginBottom:20, fontWeight:600 }}>
              Total: <span style={{ color:'#09915F', fontWeight:900, fontSize:16 }}>₹{(discountedPrice*qty).toLocaleString()}</span>
            </div>

            {/* CTA Buttons */}
            <div style={{ display:'flex', flexDirection:'column', gap:10, marginBottom:20 }}>
              <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}} onClick={handleAddToCart}
                style={{ background: cartAdded?'#166534':'#09915F', color:'#fff', border:'none', borderRadius:14, padding:'15px 0', fontWeight:700, fontSize:16, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:10, transition:'background 0.2s' }}>
                {cartAdded ? <><CheckCircle style={{width:20,height:20}}/> Added to Cart!</> : <><ShoppingCart style={{width:20,height:20}}/> Add to Cart</>}
              </motion.button>
              <motion.button whileHover={{scale:1.02}} whileTap={{scale:0.98}}
                onClick={() => { checkAuth(); }}
                style={{ background:'linear-gradient(135deg,#FF8C00,#FF6B35)', color:'#fff', border:'none', borderRadius:14, padding:'15px 0', fontWeight:700, fontSize:16, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:10 }}>
                <Zap style={{width:20,height:20}}/> Buy Now
              </motion.button>
              <div style={{ display:'flex', gap:10 }}>
                <button onClick={() => { if (checkAuth()) setWishlisted(w=>!w); }} style={{ flex:1, background:wishlisted?'#FEE2E2':'#F3F4F6', border:`1.5px solid ${wishlisted?'#FECACA':'#E5E7EB'}`, borderRadius:12, padding:'11px 0', fontWeight:600, fontSize:14, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, color:wishlisted?'#EF4444':'#374151' }}>
                  <Heart style={{width:16,height:16}} fill={wishlisted?'#EF4444':'none'} color={wishlisted?'#EF4444':'#374151'}/> {wishlisted?'Saved':'Wishlist'}
                </button>
                <button onClick={() => { if (checkAuth()) setShowReport(true); }} style={{ flex:1, background:'#F3F4F6', border:'1.5px solid #E5E7EB', borderRadius:12, padding:'11px 0', fontWeight:600, fontSize:14, cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', gap:8, color:'#374151' }}>
                  <Flag style={{width:16,height:16}}/> Report Issue
                </button>
              </div>
            </div>

            {/* ── TABS ──────────────────────────────────────── */}
            <div className="card" style={{ marginBottom:16 }}>
              <div style={{ display:'flex', borderBottom:'1px solid #F0F0F0' }}>
                {(['details','nutrition','reviews'] as const).map(t => (
                  <button key={t} className={`vp-tab${activeTab===t?' active':''}`} onClick={() => setActiveTab(t)}>
                    {t==='details'?'Details':t==='nutrition'?'Nutrition':' Reviews ('+MOCK_REVIEWS.length+')'}
                  </button>
                ))}
              </div>

              <div style={{ padding:20 }}>
                <AnimatePresence mode="wait">
                  {activeTab==='details' && (
                    <motion.div key="details" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:0.2}}>
                      <p style={{ fontSize:14, color:'#374151', lineHeight:1.8, margin:'0 0 18px' }}>{meta.description}</p>
                      <div style={{ background:'#FFFBEB', border:'1px solid #FDE68A', borderRadius:12, padding:'14px 16px' }}>
                        <p style={{ fontSize:12, fontWeight:700, color:'#92400E', margin:'0 0 6px', textTransform:'uppercase', letterSpacing:'0.06em', display:'flex', alignItems:'center', gap:6 }}><Package style={{width:14,height:14}}/> Storage Instructions</p>
                        <p style={{ fontSize:13, color:'#374151', margin:0, lineHeight:1.6 }}>{meta.storage}</p>
                      </div>
                    </motion.div>
                  )}
                  {activeTab==='nutrition' && (
                    <motion.div key="nutrition" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:0.2}}>
                      <p style={{ fontSize:12, color:'#6B7280', margin:'0 0 14px' }}>Per 100g serving</p>
                      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                        {meta.nutrition.map(n => (
                          <div key={n.label} style={{ background:'#F9FAFB', borderRadius:12, padding:'12px 16px', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                            <span style={{ fontSize:13, color:'#6B7280', fontWeight:600 }}>{n.label}</span>
                            <span style={{ fontSize:14, fontWeight:800, color:'#09915F' }}>{n.value}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                  {activeTab==='reviews' && (
                    <motion.div key="reviews" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:0.2}}>
                      {/* Rating summary */}
                      <div style={{ display:'flex', alignItems:'center', gap:20, marginBottom:20, padding:'16px', background:'#F9FAFB', borderRadius:14 }}>
                        <div style={{ textAlign:'center' }}>
                          <div style={{ fontSize:48, fontWeight:900, color:'#09915F', lineHeight:1 }}>{product.rating}</div>
                          <div style={{ display:'flex', gap:2, justifyContent:'center', margin:'6px 0' }}>
                            {[1,2,3,4,5].map(s=><Star key={s} style={{width:14,height:14}} fill={s<=Math.round(product.rating)?'#F59E0B':'none'} color={s<=Math.round(product.rating)?'#F59E0B':'#E5E7EB'}/>)}
                          </div>
                          <div style={{ fontSize:12, color:'#6B7280' }}>{product.reviews.toLocaleString()} reviews</div>
                        </div>
                        <div style={{ flex:1 }}>
                          {[5,4,3,2,1].map(s => {
                            const pct = s===5?60:s===4?25:s===3?10:s===2?3:2;
                            return (
                              <div key={s} style={{ display:'flex', alignItems:'center', gap:8, marginBottom:4 }}>
                                <span style={{ fontSize:12, color:'#6B7280', width:8 }}>{s}</span>
                                <Star style={{width:11,height:11}} fill="#F59E0B" color="#F59E0B"/>
                                <div style={{ flex:1, height:6, background:'#E5E7EB', borderRadius:999 }}>
                                  <div style={{ width:`${pct}%`, height:'100%', background:'#F59E0B', borderRadius:999 }}/>
                                </div>
                                <span style={{ fontSize:12, color:'#6B7280', width:28 }}>{pct}%</span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                      {/* Review cards */}
                      {MOCK_REVIEWS.map(r => (
                        <div key={r.id} style={{ borderBottom:'1px solid #F0F0F0', padding:'16px 0' }}>
                          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
                            <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                              <div style={{ width:36, height:36, background:'linear-gradient(135deg,#09915F,#4ADE80)', borderRadius:'50%', display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:800, color:'#fff' }}>{r.avatar}</div>
                              <div>
                                <p style={{ fontSize:14, fontWeight:700, color:'#111', margin:0 }}>{r.user}</p>
                                <div style={{ display:'flex', gap:6, alignItems:'center' }}>
                                  <div style={{ display:'flex' }}>
                                    {[1,2,3,4,5].map(s=><Star key={s} style={{width:11,height:11}} fill={s<=r.rating?'#F59E0B':'none'} color={s<=r.rating?'#F59E0B':'#E5E7EB'}/>)}
                                  </div>
                                  {r.verified && <span style={{ fontSize:10, color:'#09915F', fontWeight:700, background:'#E0F7EB', padding:'2px 6px', borderRadius:999, display:'inline-flex', alignItems:'center', gap:3 }}><CheckCircle style={{width:10,height:10}}/> Verified Buy</span>}
                                </div>
                              </div>
                            </div>
                            <span style={{ fontSize:12, color:'#9CA3AF' }}>{r.date}</span>
                          </div>
                          <p style={{ fontSize:13, color:'#374151', margin:'0 0 10px', lineHeight:1.6 }}>{r.comment}</p>
                          <button style={{ background:'none', border:'none', fontSize:12, color:'#6B7280', cursor:'pointer', display:'flex', alignItems:'center', gap:4 }}>
                            <ThumbsUp style={{width:13,height:13}}/> Helpful ({r.likes})
                          </button>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>

        {/* ── FARMER PROFILE ─────────────────────────────────── */}
        <div className="card" style={{ padding:24, marginTop:24 }}>
          <p style={{ fontSize:13, fontWeight:700, color:'#9CA3AF', textTransform:'uppercase', letterSpacing:'0.08em', margin:'0 0 18px', display:'flex', alignItems:'center', gap:6 }}><Award style={{width:14,height:14}}/> About the Farmer</p>
          <div style={{ display:'grid', gridTemplateColumns:'1fr', gap:20 }} className="farmer-grid-inner">
            <style>{`@media(min-width:700px){.farmer-grid-inner{grid-template-columns:auto 1fr auto !important}}`}</style>
            {/* Avatar */}
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:12 }}>
              <div style={{ width:88, height:88, borderRadius:'50%', background:'linear-gradient(135deg,#09915F,#4ADE80)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:28, fontWeight:900, color:'#fff', border:'4px solid #E0F7EB' }}>
                {product.farmer.split(' ').map(n=>n[0]).join('')}
              </div>
              <div style={{ textAlign:'center' }}>
                <p style={{ fontWeight:800, fontSize:16, color:'#111', margin:0 }}>{product.farmer}</p>
                <p style={{ fontSize:13, color:'#6B7280', margin:'3px 0 0' }}>{meta.farmName}</p>
                <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:4, marginTop:4 }}>
                  <MapPin style={{width:12,height:12,color:'#9CA3AF'}}/><span style={{ fontSize:12, color:'#9CA3AF' }}>{product.location}</span>
                </div>
              </div>
            </div>
            {/* Bio */}
            <div>
              <p style={{ fontSize:14, color:'#374151', lineHeight:1.7, margin:'0 0 14px' }}>{meta.farmerBio}</p>
              <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:12 }}>
                <span style={{ fontSize:12, fontWeight:600, color:'#374151', background:'#F3F4F6', padding:'5px 12px', borderRadius:999, display:'flex', alignItems:'center', gap:4 }}><Award style={{width:12,height:12,color:'#F59E0B'}}/> {meta.experience} yrs experience</span>
                {meta.certifications.map(c => <span key={c} style={{ fontSize:12, fontWeight:600, color:'#09915F', background:'#E0F7EB', padding:'5px 12px', borderRadius:999, display:'inline-flex', alignItems:'center', gap:4 }}><CheckCircle style={{width:11,height:11}}/> {c}</span>)}
              </div>
              <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                {meta.practices.map(p => <span key={p} style={{ fontSize:12, color:'#374151', background:'#F9FAFB', border:'1px solid #E5E7EB', padding:'4px 10px', borderRadius:999 }}>• {p}</span>)}
              </div>
            </div>
            {/* Contact */}
            <div style={{ display:'flex', flexDirection:'column', gap:10, minWidth:160 }}>
              <a href={user ? `tel:${meta.farmerPhone}` : '#'}
                onClick={(e) => { if (!user) { e.preventDefault(); onRequireAuth(); } }}
                style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8, background:'#09915F', color:'#fff', borderRadius:12, padding:'11px 16px', fontWeight:700, fontSize:13, textDecoration:'none' }}
              >
                <Phone style={{width:15,height:15}}/> Call Farmer
              </a>
              <button onClick={() => { if (checkAuth()) onStartChatWithFarmer(product.id, product.farmer, meta.farmName, '/images/avatar.jpg'); }} style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:8, background:'#F0FDF4', border:'1.5px solid #BBF7D0', color:'#09915F', borderRadius:12, padding:'11px 16px', fontWeight:700, fontSize:13, cursor:'pointer' }}>
                <MessageCircle style={{width:15,height:15}}/> Chat Now
              </button>
              <p style={{ fontSize:11, color:'#9CA3AF', textAlign:'center', margin:0, display:'flex', alignItems:'center', justifyContent:'center', gap:4 }}><Phone style={{width:11,height:11}}/> {meta.farmerPhone}</p>
            </div>
          </div>
        </div>

        {/* ── RELATED PRODUCTS ───────────────────────────────── */}
        {related.length > 0 && (
          <div style={{ marginTop:32 }}>
            <h2 style={{ fontSize:20, fontWeight:800, color:'#111', margin:'0 0 16px' }}>Similar Products</h2>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:16 }}>
              {related.map(p => (
                <motion.div key={p.id} whileHover={{y:-4,boxShadow:'0 12px 32px rgba(0,0,0,0.10)'}} className="card" style={{ overflow:'hidden', cursor:'pointer', transition:'box-shadow 0.2s' }}>
                  <div style={{ height:150, overflow:'hidden', background:'#F0F0F0' }}>
                    <img src={p.img} alt={p.name} style={{ width:'100%', height:'100%', objectFit:'cover' }} />
                  </div>
                  <div style={{ padding:'14px 16px' }}>
                    <p style={{ fontSize:14, fontWeight:700, color:'#111', margin:'0 0 4px' }}>{p.name}</p>
                    <p style={{ fontSize:12, color:'#6B7280', margin:'0 0 10px' }}>{p.farmer || p.location}</p>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                      <span style={{ fontSize:16, fontWeight:900, color:'#09915F' }}>₹{p.price}<span style={{ fontSize:12, fontWeight:400, color:'#9CA3AF' }}>/{p.unit}</span></span>
                      {p.organic && <span style={{ fontSize:10, fontWeight:700, color:'#09915F', background:'#E0F7EB', padding:'3px 8px', borderRadius:999 }}>Organic</span>}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* ── REPORT MODAL ────────────────────────────────────── */}
      <AnimatePresence>
        {showReport && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={() => setShowReport(false)}
            style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', zIndex:1200, display:'flex', alignItems:'center', justifyContent:'center', padding:16 }}>
            <motion.div initial={{scale:0.94,y:16}} animate={{scale:1,y:0}} onClick={e=>e.stopPropagation()}
              style={{ background:'#fff', borderRadius:20, padding:28, maxWidth:400, width:'100%', boxShadow:'0 20px 60px rgba(0,0,0,0.2)' }}>
              <h3 style={{ fontSize:18, fontWeight:800, margin:'0 0 6px' }}>Report an Issue</h3>
              <p style={{ fontSize:13, color:'#6B7280', margin:'0 0 16px' }}>Help us improve quality for everyone.</p>
              {['Wrong product delivered','Quality not as described','Damaged packaging','Expired/Stale product','Other issue'].map(opt => (
                <div key={opt} style={{ display:'flex', alignItems:'center', gap:10, padding:'10px 0', borderBottom:'1px solid #F5F5F5', cursor:'pointer' }}>
                  <div style={{ width:18, height:18, borderRadius:'50%', border:'2px solid #E5E7EB' }} />
                  <span style={{ fontSize:14, color:'#374151' }}>{opt}</span>
                </div>
              ))}
              <div style={{ display:'flex', gap:10, marginTop:18 }}>
                <button onClick={() => setShowReport(false)} style={{ flex:1, background:'#F3F4F6', border:'none', borderRadius:12, padding:'12px 0', fontWeight:600, fontSize:14, cursor:'pointer' }}>Cancel</button>
                <button onClick={() => setShowReport(false)} style={{ flex:1, background:'#EF4444', color:'#fff', border:'none', borderRadius:12, padding:'12px 0', fontWeight:700, fontSize:14, cursor:'pointer' }}>Submit Report</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ─── Helper: icon button ───────────────────────────────────────────────────────
function IconBtn({ children, onClick, title }: { children: React.ReactNode; onClick: () => void; title: string }) {
  return (
    <button onClick={onClick} title={title} style={{ background:'#F3F4F6', border:'1px solid #E5E7EB', borderRadius:10, width:38, height:38, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', color:'#374151' }}>
      {children}
    </button>
  );
}
