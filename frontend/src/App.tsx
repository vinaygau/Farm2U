import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Leaf, ShoppingBag, ShoppingCart, Settings, MapPin, Search, 
  Package, Truck, ShieldCheck, Handshake, Heart, Utensils, 
  Sprout, CreditCard, Rocket, Star, Building2, Trash2, 
  Carrot, Apple, Milk, Layers
} from 'lucide-react';
import BusinessContent from './components/business/BusinessContent';
import VegetableProfile from './components/VegetableProfile';
import OnboardingModal from './components/OnboardingModal';
import FarmProfile from './components/FarmProfile';
import FarmerDashboard from './components/FarmerDashboard';
import ChatWidget from './components/chat/ChatWidget';
import FarmerChatWindow from './components/chat/FarmerChatWindow';
import CustomerProfileModal from './components/chat/CustomerProfileModal';
import RecipeModal from './components/chat/RecipeModal';
import SubscriptionBoxModal from './components/chat/SubscriptionBoxModal';
import { ZomatoOrderTrackingModal } from './components/ZomatoOrderTrackingModal';
import { supabase, syncGetAuthUser, syncGetProducts, syncPublishProduct, syncSignOut } from './supabaseClient';

// ── TYPES & INTERFACES ──────────────────────────────────
interface FarmProductDetails {
  id: number;
  name: string;
  category: string;
  price: number;
  unit: string;
  img: string;
  organic: boolean;
}

interface FarmDetails {
  id: number;
  name: string;
  farmer: string;
  location: string;
  distance: string;
  rating: number;
  reviews: number;
  farmingType: 'Organic' | 'Natural';
  deliveryStatus: string;
  coverImg: string;
  logo: string;
  story: string;
  practices: string[];
  certifications: string[];
  phone: string;
  products: FarmProductDetails[];
}

interface Farm {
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
  stock?: number;
}

interface Product {
  id: number;
  name: string;
  category: string;
  farm: string;
  price: number;
  unit: string;
  img: string;
  organic: boolean;
}

interface CartItem {
  id: number;
  name: string;
  price: number;
  unit: string;
  img: string;
  farm: string;
  qty: number;
}

interface MandiPrices {
  [city: string]: {
    [vegetable: string]: number;
  };
}

interface MandiHistory {
  [city: string]: {
    [vegetable: string]: number[];
  };
}

// ── STATIC DATA ─────────────────────────────────────────
const initialFarms: Farm[] = [
  { id: 1, name: "Fresh Red Onions", category: "Vegetables", farmer: "Raju Kumar", location: "Nashik, MH", price: 45, unit: "kg", rating: 4.8, reviews: 234, img: "./images/onions.jpg", badge: "FRESH TODAY", organic: false },
  { id: 2, name: "Farm Brown Eggs", category: "Dairy", farmer: "Savita Devi", location: "Pune, MH", price: 89, unit: "dozen", rating: 4.9, reviews: 512, img: "./images/eggs.jpg", badge: "FRESH TODAY", organic: true },
  { id: 3, name: "Premium Strawberries", category: "Fruits", farmer: "Vinod Patil", location: "Mahabaleshwar, MH", price: 120, unit: "250g", rating: 4.7, reviews: 189, img: "./images/strawberries.jpg", badge: "FRESH TODAY", organic: true },
  { id: 4, name: "Sun-Ripened Tomatoes", category: "Vegetables", farmer: "Geetha Nair", location: "Hosur, TN", price: 38, unit: "kg", rating: 4.6, reviews: 321, img: "./images/tomatoes.jpg", badge: "FRESH TODAY", organic: false },
  { id: 5, name: "Farm Fresh Milk", category: "Dairy", farmer: "Suresh Yadav", location: "Anand, GJ", price: 65, unit: "litre", rating: 4.9, reviews: 876, img: "./images/milk.jpg", badge: "FRESH TODAY", organic: true },
  { id: 6, name: "Alphonso Mangoes", category: "Fruits", farmer: "Dinesh Kulkarni", location: "Ratnagiri, MH", price: 350, unit: "kg", rating: 4.8, reviews: 654, img: "./images/mangoes.jpg", badge: "FRESH TODAY", organic: false },
];

const initialProducts: Product[] = [
  { id: 101, name: "Organic Spinach", category: "Vegetables", farm: "Green Valley Farm", price: 35, unit: "bunch", img: "./images/onions.jpg", organic: true },
  { id: 102, name: "Desi Eggs (12 pcs)", category: "Dairy", farm: "Happy Hens Farm", price: 89, unit: "pack", img: "./images/eggs.jpg", organic: false },
  { id: 103, name: "Fresh Strawberries", category: "Fruits", farm: "Berry Bliss Farm", price: 110, unit: "250g", img: "./images/strawberries.jpg", organic: true },
  { id: 104, name: "Cherry Tomatoes", category: "Vegetables", farm: "Sunrise Agro", price: 58, unit: "500g", img: "./images/tomatoes.jpg", organic: false },
  { id: 105, name: "A2 Cow Milk", category: "Dairy", farm: "Gir Gaushala", price: 80, unit: "litre", img: "./images/milk.jpg", organic: true },
  { id: 106, name: "Hapus Mangoes", category: "Fruits", farm: "Konkan Orchards", price: 320, unit: "kg", img: "./images/mangoes.jpg", organic: false },
  { id: 107, name: "Red Onions", category: "Vegetables", farm: "Nashik Farms", price: 42, unit: "kg", img: "./images/onions.jpg", organic: false },
  { id: 108, name: "Free Range Eggs", category: "Dairy", farm: "Nature's Nest", price: 95, unit: "dozen", img: "./images/eggs.jpg", organic: true },
];

const baseMandiPrices: MandiPrices = {
  Mumbai:    { Tomato:25, Onion:29, Potato:21, Capsicum:65, Carrot:40, Spinach:18, Cabbage:22, Cauliflower:30, Brinjal:28, Cucumber:24, BitterGourd:55, Ladyfinger:38, Peas:80, Garlic:120, Ginger:95, GreenChilli:42 },
  Delhi:     { Tomato:22, Onion:26, Potato:19, Capsicum:60, Carrot:35, Spinach:15, Cabbage:18, Cauliflower:28, Brinjal:24, Cucumber:20, BitterGourd:48, Ladyfinger:34, Peas:72, Garlic:110, Ginger:88, GreenChilli:38 },
  Bengaluru: { Tomato:28, Onion:32, Potato:24, Capsicum:70, Carrot:45, Spinach:22, Cabbage:25, Cauliflower:34, Brinjal:32, Cucumber:28, BitterGourd:60, Ladyfinger:42, Peas:88, Garlic:130, Ginger:105, GreenChilli:48 },
  Pune:      { Tomato:26, Onion:30, Potato:22, Capsicum:68, Carrot:42, Spinach:20, Cabbage:23, Cauliflower:32, Brinjal:30, Cucumber:26, BitterGourd:58, Ladyfinger:40, Peas:85, Garlic:125, Ginger:100, GreenChilli:45 },
  Hyderabad: { Tomato:24, Onion:28, Potato:20, Capsicum:62, Carrot:38, Spinach:17, Cabbage:20, Cauliflower:29, Brinjal:26, Cucumber:22, BitterGourd:52, Ladyfinger:36, Peas:76, Garlic:115, Ginger:92, GreenChilli:40 },
  Chennai:   { Tomato:27, Onion:31, Potato:23, Capsicum:66, Carrot:44, Spinach:21, Cabbage:24, Cauliflower:33, Brinjal:31, Cucumber:27, BitterGourd:56, Ladyfinger:41, Peas:84, Garlic:128, Ginger:102, GreenChilli:46 },
  Kolkata:   { Tomato:23, Onion:27, Potato:18, Capsicum:58, Carrot:36, Spinach:16, Cabbage:19, Cauliflower:27, Brinjal:23, Cucumber:21, BitterGourd:50, Ladyfinger:35, Peas:70, Garlic:108, Ginger:86, GreenChilli:37 },
  Ahmedabad: { Tomato:24, Onion:28, Potato:20, Capsicum:63, Carrot:39, Spinach:18, Cabbage:21, Cauliflower:30, Brinjal:27, Cucumber:23, BitterGourd:53, Ladyfinger:37, Peas:78, Garlic:118, Ginger:94, GreenChilli:41 },
};

const vegMeta: { [key: string]: { emoji: string; unit: string; name: string; img?: string } } = {
  Tomato: { emoji: '', unit: 'kg', name: 'Tomato', img: './images/tomatoes.jpg' },
  Onion: { emoji: '', unit: 'kg', name: 'Onion', img: './images/onions.jpg' },
  Potato: { emoji: '', unit: 'kg', name: 'Potato', img: './images/eggs.jpg' },
  Capsicum: { emoji: '', unit: 'kg', name: 'Capsicum' },
  Carrot: { emoji: '', unit: 'kg', name: 'Carrot' },
  Spinach: { emoji: '', unit: 'kg', name: 'Spinach' },
  Cabbage: { emoji: '', unit: 'kg', name: 'Cabbage' },
  Cauliflower: { emoji: '', unit: 'kg', name: 'Cauliflower' },
  Brinjal: { emoji: '', unit: 'kg', name: 'Brinjal' },
  Cucumber: { emoji: '', unit: 'kg', name: 'Cucumber' },
  BitterGourd: { emoji: '', unit: 'kg', name: 'Bitter Gourd' },
  Ladyfinger: { emoji: '', unit: 'kg', name: 'Lady Finger' },
  Peas: { emoji: '', unit: 'kg', name: 'Green Peas' },
  Garlic: { emoji: '', unit: 'kg', name: 'Garlic' },
  Ginger: { emoji: '', unit: 'kg', name: 'Ginger' },
  GreenChilli: { emoji: '', unit: 'kg', name: 'Green Chilli' },
};

const farmDetailsList: FarmDetails[] = [
  {
    id: 1,
    name: "Raju's Red Earth Farm",
    farmer: "Raju Kumar",
    location: "Nashik, MH",
    distance: "12 km",
    rating: 4.8,
    reviews: 234,
    farmingType: 'Natural',
    deliveryStatus: 'Free Delivery',
    coverImg: "./images/raju_farm.jpg",
    logo: "FARM",
    story: "Raju's family has been cultivating red onions in the black cotton soil of Nashik for three generations. By shifting to water-efficient drip irrigation and biological pest control, they deliver firm, rich onions while caring for the local watershed.",
    practices: ["Drip Irrigation", "Zero Chemical Pesticides", "Soil Health Monitoring"],
    certifications: ["FSSAI Certified", "Residue-Free"],
    phone: "+91 98234 56789",
    products: [
      { id: 1, name: "Fresh Red Onions", category: "Vegetables", price: 45, unit: "kg", img: "./images/onions.jpg", organic: false },
      { id: 104, name: "Cherry Tomatoes", category: "Vegetables", price: 58, unit: "500g", img: "./images/tomatoes.jpg", organic: false }
    ]
  },
  {
    id: 2,
    name: "Savita's Happy Hens Farm",
    farmer: "Savita Devi",
    location: "Pune, MH",
    distance: "8 km",
    rating: 4.9,
    reviews: 512,
    farmingType: 'Organic',
    deliveryStatus: 'Next Morning',
    coverImg: "./images/savita_farm.jpg",
    logo: "POULTRY",
    story: "Starting with just 20 free-range chickens, Savita has built a cooperative network supporting dozens of local women. Her pasture-raised hens feed on organic grain and wild greens, producing high-protein brown eggs with thick golden yolks.",
    practices: ["Pasture-Raised", "Antibiotic-Free", "Natural Feeds Only"],
    certifications: ["Organic India Certified", "FSSAI Certified"],
    phone: "+91 97123 45678",
    products: [
      { id: 2, name: "Farm Brown Eggs", category: "Dairy", price: 89, unit: "dozen", img: "./images/eggs.jpg", organic: true },
      { id: 108, name: "Free Range Eggs", category: "Dairy", price: 95, unit: "dozen", img: "./images/eggs.jpg", organic: true }
    ]
  },
  {
    id: 3,
    name: "Patil Hill Orchards",
    farmer: "Vinod Patil",
    location: "Mahabaleshwar, MH",
    distance: "45 km",
    rating: 4.7,
    reviews: 189,
    farmingType: 'Organic',
    deliveryStatus: 'Delivers in 2 days',
    coverImg: "./images/patil_farm.jpg",
    logo: "ORCHARD",
    story: "Tucked away in the foggy mountains of Mahabaleshwar, Vinod's orchards produce sweet, bright red strawberries. They prioritize manual weeding, organic compost, and natural spring irrigation.",
    practices: ["Spring Water Irrigation", "Manual Weeding", "Natural Compost"],
    certifications: ["APEDA Certified", "GlobalGAP Certified"],
    phone: "+91 94567 12345",
    products: [
      { id: 3, name: "Premium Strawberries", category: "Fruits", price: 120, unit: "250g", img: "./images/strawberries.jpg", organic: true },
      { id: 103, name: "Fresh Strawberries", category: "Fruits", price: 110, unit: "250g", img: "./images/strawberries.jpg", organic: true }
    ]
  },
  {
    id: 4,
    name: "Geetha's Sunshine Farms",
    farmer: "Geetha Nair",
    location: "Hosur, TN",
    distance: "30 km",
    rating: 4.6,
    reviews: 321,
    farmingType: 'Natural',
    deliveryStatus: 'Ships in 1 day',
    coverImg: "./images/nilgiri_farm.jpg",
    logo: "FARMS",
    story: "Geetha Nair operates a warm-climate farm in Hosur, utilizing cow-dung compost and zero synthetic inputs to grow firm, rich tomatoes.",
    practices: ["Zero synthetic inputs", "Cow-dung composting", "Integrated Pest Management"],
    certifications: ["Natural Farming Certified", "State Best Farmer Award 2024"],
    phone: "+91 89234 56780",
    products: [
      { id: 4, name: "Sun-Ripened Tomatoes", category: "Vegetables", price: 38, unit: "kg", img: "./images/tomatoes.jpg", organic: false }
    ]
  },
  {
    id: 5,
    name: "Yadav Gir Gaushala",
    farmer: "Suresh Yadav",
    location: "Anand, GJ",
    distance: "28 km",
    rating: 4.9,
    reviews: 876,
    farmingType: 'Natural',
    deliveryStatus: 'Free Delivery',
    coverImg: "./images/yadav_farm.jpg",
    logo: "DAIRY",
    story: "Suresh operates a gaushala dedicated to native Gir cows. Raised on open pastures without any artificial hormones, the cows produce high-quality A2 milk which is bottled and shipped within hours of milking.",
    practices: ["Free-grazing native cows", "No growth hormones", "Traceable milk processing"],
    certifications: ["A2 Milk Certified", "FSSAI Certified"],
    phone: "+91 96789 01234",
    products: [
      { id: 5, name: "Farm Fresh Milk", category: "Dairy", price: 65, unit: "litre", img: "./images/milk.jpg", organic: true },
      { id: 105, name: "A2 Cow Milk", category: "Dairy", price: 80, unit: "litre", img: "./images/milk.jpg", organic: true }
    ]
  },
  {
    id: 6,
    name: "Kulkarni Orchards, Devgad",
    farmer: "Dinesh Kulkarni",
    location: "Ratnagiri, MH",
    distance: "180 km",
    rating: 4.8,
    reviews: 654,
    farmingType: 'Natural',
    deliveryStatus: 'Delivers in 3 days',
    coverImg: "./images/mangoes.jpg",
    logo: "MANGO",
    story: "Dinesh is a third-generation Alphonso mango grower in Ratnagiri. His 50-year-old trees yield sweet, premium Hapus wrapped in paper.",
    practices: ["50+ year old trees", "Zero chemical ripening", "Hand-graded fruits"],
    certifications: ["GI Tag Certified - Alphonso", "APEDA Export Certified"],
    phone: "+91 99876 54321",
    products: [
      { id: 6, name: "Alphonso Mangoes", category: "Fruits", price: 350, unit: "kg", img: "./images/mangoes.jpg", organic: false }
    ]
  }
];

const recipesList = [
  {
    id: 'r1',
    name: 'Tomato Paneer Masala',
    time: '25 mins',
    difficulty: 'Easy',
    img: './images/tomatoes.jpg',
    desc: 'Rich, creamy curry made with fresh country tomatoes and organic cottage cheese paneer.',
    ingredients: [
      { id: 104, name: 'Cherry Tomatoes', price: 58, unit: '500g', farm: 'Raju Kumar' },
      { id: 105, name: 'A2 Cow Milk', price: 80, unit: 'litre', farm: 'Suresh Yadav' },
    ]
  },
  {
    id: 'r2',
    name: 'Fresh Strawberry Bowl',
    time: '10 mins',
    difficulty: 'Super Easy',
    img: './images/strawberries.jpg',
    desc: 'A delicious bowl of vine-ripened organic strawberries and natural cow milk.',
    ingredients: [
      { id: 3, name: 'Premium Strawberries', price: 120, unit: '250g', farm: 'Vinod Patil' },
      { id: 5, name: 'Farm Fresh Milk', price: 65, unit: 'litre', farm: 'Suresh Yadav' },
    ]
  }
];

const farmBoxesList = [
  {
    id: 'box1',
    name: 'Family Organic Veggie Box',
    freq: 'Every Sunday',
    price: 399,
    img: './images/onions.jpg',
    desc: 'Assorted seasonal vegetables: Onions, Tomatoes, Potatoes, Spinach, and Herbs direct from nearby Raju Kumar.',
    items: 'Onions (2kg), Tomatoes (1kg), Potatoes (2kg), Leafy Greens (2 bunches)'
  },
  {
    id: 'box2',
    name: 'Morning Dairy & Honey Starter Pack',
    freq: 'Daily / Weekly',
    price: 299,
    img: './images/milk.jpg',
    desc: 'A fresh, healthy start with raw honey and fresh cow milk delivered directly to your doorstep in glass bottles.',
    items: 'Cow Milk (2 Litres), Raw Forest Honey (250g)'
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<'shop' | 'mandi' | 'business' | 'farmer'>('shop');
  const [selectedProduct, setSelectedProduct] = useState<Farm | null>(null);
  const [selectedFarm, setSelectedFarm] = useState<FarmDetails | null>(null);
  const [activeFarmerChat, setActiveFarmerChat] = useState<{
    id: number;
    name: string;
    farmName: string;
    img: string;
  } | null>(null);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [selectedRecipeForModal, setSelectedRecipeForModal] = useState<any>(null);
  const [selectedBoxForModal, setSelectedBoxForModal] = useState<any>(null);

  const [farmsList, setFarmsList] = useState<Farm[]>(initialFarms);
  const [detailedFarmsList] = useState<FarmDetails[]>(farmDetailsList);

  const [farmerCrops, setFarmerCrops] = useState<any[]>([
    { id: 1, name: 'Fresh Red Onions', category: 'Vegetables', farmer: 'Vinayyyh12335', location: 'Nashik, MH', price: 45, unit: 'kg', rating: 4.8, reviews: 234, img: './images/onions.jpg', badge: 'FRESH TODAY', organic: false },
    { id: 4, name: 'Cherry Tomatoes', category: 'Vegetables', farmer: 'Vinayyyh12335', location: 'Nashik, MH', price: 58, unit: '500g', rating: 4.7, reviews: 104, img: './images/tomatoes.jpg', badge: 'FRESH TODAY', organic: false },
    { id: 5, name: 'Premium Strawberries', category: 'Fruits', farmer: 'Vinayyyh12335', location: 'Nashik, MH', price: 120, unit: '250g', rating: 4.9, reviews: 88, img: './images/strawberries.jpg', badge: 'POPULAR', organic: true },
  ]);

  const [farmerInventory, setFarmerInventory] = useState<any[]>([
    { id: 1, name: 'Fresh Red Onions', stock: 120, minLimit: 30, harvestDate: '2026-07-12', expiryDate: '2026-08-10', freshness: '85%', capacity: 80 },
    { id: 4, name: 'Cherry Tomatoes', stock: 12, minLimit: 20, harvestDate: '2026-07-14', expiryDate: '2026-07-28', freshness: '45%', capacity: 15 },
    { id: 5, name: 'Premium Strawberries', stock: 85, minLimit: 15, harvestDate: '2026-07-15', expiryDate: '2026-07-22', freshness: '95%', capacity: 65 },
  ]);

  const [farmerOrders, setFarmerOrders] = useState<any[]>([
    { id: 'F2U-9402', customer: 'Priya Reddy', items: 'Fresh Red Onions (5 kg)', total: 225, date: 'Today, 10:15 AM', status: 'New', shippingPartner: 'Delhivery' },
    { id: 'F2U-9381', customer: 'Arjun Kulkarni', items: 'Cherry Tomatoes (2 kg), Onions (10 kg)', total: 566, date: 'Yesterday', status: 'Accepted', shippingPartner: 'Shadowfax' },
    { id: 'F2U-9204', customer: 'Sunita Menon', items: 'Premium Strawberries (2 units)', total: 240, date: '14 Jul 2026', status: 'Delivered', shippingPartner: 'Delhivery' },
  ]);

  const [activeOrders, setActiveOrders] = useState([
    { id: "1001", items: "Fresh Red Onions x2kg", status: "Shipped", location: "5 km away (Near Hebbal Flyover)", eta: "15 minutes", amount: 90 },
    { id: "1002", items: "Premium Strawberries x1 pack, Farm Fresh Milk x2 litres", status: "Processing at Patil Hill Orchards", location: "Harvesting crop", eta: "Tomorrow morning", amount: 250 },
    { id: "1003", items: "Farm Brown Eggs x1 dozen", status: "Delivered", location: "Delivered at doorstep", eta: "Delivered today at 11:30 AM", amount: 89 }
  ]);

  const aiCallbacks = {
    trackOrder: (orderId: string) => {
      const order = activeOrders.find(o => o.id === orderId);
      if (order) {
        return `Order #${orderId} is currently [${order.status}]. Details: ${order.items}. Location: ${order.location}. ETA: ${order.eta}.`;
      }
      return `Order #${orderId} not found in our records. Please make sure the ID is correct (available mock IDs: 1001, 1002, 1003).`;
    },
    cancelOrder: (orderId: string) => {
      const order = activeOrders.find(o => o.id === orderId);
      if (order) {
        if (order.status === 'Cancelled') {
          return `Order #${orderId} is already cancelled.`;
        }
        if (order.status === 'Shipped' || order.status === 'Delivered') {
          return `Cannot cancel Order #${orderId} because its current status is [${order.status}]. Cancellations are only permitted for Pending or Processing orders.`;
        }
        setActiveOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: 'Cancelled', location: 'N/A', eta: 'N/A' } : o));
        showToast(`Order #${orderId} has been successfully cancelled.`);
        return `Success: Order #${orderId} has been cancelled. Refund will be processed back to your original payment mode within 24 hours.`;
      }
      return `Order #${orderId} not found.`;
    },
    recommendProducts: (category?: string, query?: string) => {
      let results = farmsList;
      if (category && category !== 'all') {
        results = results.filter(f => f.category.toLowerCase() === category.toLowerCase());
      }
      if (query) {
        results = results.filter(f => f.name.toLowerCase().includes(query.toLowerCase()) || f.farmer.toLowerCase().includes(query.toLowerCase()));
      }
      if (results.length > 0) {
        return results.map(f => `- [ID: ${f.id}] ${f.name} by grower ${f.farmer} (₹${f.price}/${f.unit}, rating: ${f.rating})`).join('\n');
      }
      return `No matching fresh items found in our catalog currently.`;
    },
    getMandiPrices: (city: string, vegetable?: string) => {
      const cityData = mandiPrices[city];
      if (!cityData) {
        return `We currently do not track mandi indices in ${city}. Available cities: Bengaluru, Mumbai, Pune, Delhi, Hyderabad, Chennai, Ahmedabad, Kolkata.`;
      }
      if (vegetable) {
        const rate = cityData[vegetable];
        const meta = vegMeta[vegetable];
        if (rate !== undefined) {
          return `Live Mandi price of ${vegetable} in ${city} is ₹${rate} per ${meta?.unit || 'kg'}. Our direct-from-farm price is about 20% cheaper than middleman retail.`;
        }
        return `${vegetable} rate is not available for ${city}.`;
      }
      return Object.entries(cityData).map(([v, price]) => `- ${v}: ₹${price}/kg`).join('\n');
    },
    addToCart: (productId: number, qty: number) => {
      const product = farmsList.find(f => f.id === productId);
      if (product) {
        addToCart(product.id, product.name, product.price, product.unit, product.img, product.farmer, qty);
        return `Added ${qty} unit(s) of [${product.name}] to your basket successfully.`;
      }
      return `Product ID ${productId} not found in our store catalog.`;
    },
    handoffToFarmer: (farmerId: number) => {
      const farm = detailedFarmsList.find(f => f.id === farmerId) || detailedFarmsList[0];
      setActiveFarmerChat({
        id: farm.id,
        name: farm.farmer,
        farmName: farm.name,
        img: farm.logo
      });
      return `Transferring your conversation to farmer ${farm.farmer} of ${farm.name}...`;
    }
  };
  
  const [user, setUser] = useState<{ name: string; email: string; role?: 'customer' | 'farmer' } | null>(null);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [onboardingMode, setOnboardingMode] = useState<'welcome' | 'signin' | 'signup' | 'forgot' | 'reset'>('welcome');
  const [authModalError, setAuthModalError] = useState('');

  const handleFarmerPortalClick = () => {
    if (!user) {
      setOnboardingMode('signup');
      setIsOnboardingOpen(true);
      showToast('Please sign in or create an account to access the Farmer Portal');
      return;
    }
    setActiveTab('farmer');
    if (user.role === 'farmer') {
      showToast(`Welcome to Seller Central Hub, ${user.name}!`);
    } else {
      showToast('Please complete your Farm Store Registration to enter Seller Central');
    }
  };

  const handleUpdateUserRole = (newRole: 'customer' | 'farmer') => {
    const updatedUser = { ...(user || { name: 'Farmer User', email: 'farmer@farm2u.com' }), role: newRole };
    setUser(updatedUser);
    localStorage.setItem('f2u_user', JSON.stringify(updatedUser));
    if (newRole === 'farmer') {
      showToast('Farmer Profile created successfully! Welcome to your Seller Hub.');
    }
  };


  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('f2u_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [placedOrder, setPlacedOrder] = useState<{
    id: string;
    items: CartItem[];
    total: number;
    address: string;
    slot: string;
    paymentMethod: string;
    date: string;
  } | null>(null);
  const [checkoutAddress, setCheckoutAddress] = useState('402, Green Park Residency, Indiranagar, Bengaluru');
  const [checkoutType, setCheckoutType] = useState<'Home' | 'Work' | 'Other'>('Home');
  const [checkoutSlot, setCheckoutSlot] = useState('⚡ Instant Express (15-25 Mins)');
  const [checkoutPayment, setCheckoutPayment] = useState('Cash / Pay on Delivery');
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [toast, setToast] = useState<{ msg: string; show: boolean; icon: string }>({ msg: '', show: false, icon: '' });
  const [couponCode, setCouponCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState('');
  const [discountSavings, setDiscountSavings] = useState(0);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.id !== id));
    showToast('Item removed from cart');
  };

  const applyCoupon = () => {
    const code = couponCode.trim().toUpperCase();
    if (code === 'FARM20') {
      const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
      setDiscountSavings(subtotal * 0.2);
      setAppliedPromo('FARM20');
      showToast('Coupon FARM20 applied! 20% discount!');
    } else if (code === 'FRESH10') {
      const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
      setDiscountSavings(subtotal * 0.1);
      setAppliedPromo('FRESH10');
      showToast('Coupon FRESH10 applied! 10% discount!');
    } else if (code) {
      showToast('Invalid Coupon Code');
    }
  };

  useEffect(() => {
    if (appliedPromo === 'FARM20') {
      const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
      setDiscountSavings(subtotal * 0.2);
    } else if (appliedPromo === 'FRESH10') {
      const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
      setDiscountSavings(subtotal * 0.1);
    } else {
      setDiscountSavings(0);
    }
  }, [cart, appliedPromo]);

  const farmsRailRef = useRef<HTMLDivElement>(null);
  const scrollFarms = (direction: 'left' | 'right') => {
    if (farmsRailRef.current) {
      const { scrollLeft } = farmsRailRef.current;
      const offset = direction === 'left' ? -320 : 320;
      farmsRailRef.current.scrollTo({ left: scrollLeft + offset, behavior: 'smooth' });
    }
  };


  // ── SHOP STATES ────────────────────────────────────────
  const [shopCategory, setShopCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [location, setLocation] = useState('Bengaluru, KA');

  // Stats Counters
  const [stats, setStats] = useState({ farmers: 0, products: 0, ontime: 0, cities: 0 });

  // ── MANDI STATES ───────────────────────────────────────
  const [mandiCity, setMandiCity] = useState('Mumbai');
  const [mandiSearch, setMandiSearch] = useState('');
  const [mandiSort, setMandiSort] = useState<'name' | 'price' | 'change'>('name');
  const [mandiPrices, setMandiPrices] = useState<MandiPrices>(() => {
    const prices: MandiPrices = {};
    Object.keys(baseMandiPrices).forEach(city => {
      prices[city] = {};
      Object.keys(baseMandiPrices[city]).forEach(veg => {
        const base = baseMandiPrices[city][veg];
        prices[city][veg] = base + (Math.random() - 0.5) * base * 0.1;
      });
    });
    return prices;
  });
  const [mandiHistory, setMandiHistory] = useState<MandiHistory>(() => {
    const history: MandiHistory = {};
    Object.keys(baseMandiPrices).forEach(city => {
      history[city] = {};
      Object.keys(baseMandiPrices[city]).forEach(veg => {
        const base = baseMandiPrices[city][veg];
        history[city][veg] = Array.from({ length: 12 }, () => base * (0.9 + Math.random() * 0.25));
      });
    });
    return history;
  });
  const [lastUpdatedSecs, setLastUpdatedSecs] = useState(0);
  const [flashRows, setFlashRows] = useState<{ [key: string]: 'up' | 'down' | null }>({});

  // Bulk Quote Modal State
  const [quoteVeg, setQuoteVeg] = useState<string | null>(null);
  const [quoteQty, setQuoteQty] = useState('');
  const [quoteBuyerName, setQuoteBuyerName] = useState('');
  const [quoteBuyerPhone, setQuoteBuyerPhone] = useState('');
  const [quoteDeliveryCity, setQuoteDeliveryCity] = useState('Mumbai');

  // ── EFFECTS ────────────────────────────────────────────
  // Persist Cart
  useEffect(() => {
    localStorage.setItem('f2u_cart', JSON.stringify(cart));
  }, [cart]);

  // Toast Timer
  const toastTimeoutRef = useRef<number | null>(null);
  const showToast = (msg: string, icon = '') => {
    setToast({ msg, show: true, icon });
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    toastTimeoutRef.current = setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 2500);
  };

  // Stats Animation on Mount
  useEffect(() => {
    const duration = 1200;
    const steps = 60;
    const intervalTime = duration / steps;
    let step = 0;

    const timer = setInterval(() => {
      step++;
      setStats({
        farmers: Math.min(Math.floor((12500 / steps) * step), 12500),
        products: Math.min(Math.floor((850 / steps) * step), 850),
        ontime: Math.min(Math.floor((95 / steps) * step), 95),
        cities: Math.min(Math.floor((4 / steps) * step), 4),
      });
      if (step >= steps) clearInterval(timer);
    }, intervalTime);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function loadProducts() {
      const synced = await syncGetProducts(farmsList);
      setFarmsList(synced);
    }
    loadProducts();

    const supabaseClient = supabase;
    if (!supabaseClient) {
      localStorage.removeItem('f2u_user');
      return;
    }

    let active = true;
    let profileRequest = 0;
    const { data: { subscription } } = supabaseClient.auth.onAuthStateChange((event, session) => {
      if (!session?.user) {
        setUser(null);
        localStorage.removeItem('f2u_user');
        return;
      }

      if (event === 'PASSWORD_RECOVERY') {
        setOnboardingMode('reset');
        setAuthModalError('');
        setIsOnboardingOpen(true);
        window.history.replaceState({}, document.title, window.location.pathname);
      }

      const request = ++profileRequest;
      queueMicrotask(() => {
        void syncGetAuthUser(session.user).then(authUser => {
          if (!active || request !== profileRequest) return;
          const loggedInUser = {
            name: authUser.name,
            email: authUser.email,
            role: authUser.role === 'farmer' ? 'farmer' as const : 'customer' as const
          };
          setUser(loggedInUser);
          localStorage.setItem('f2u_user', JSON.stringify(loggedInUser));
        });
      });
    });

    const callbackUrl = new URL(window.location.href);
    const oauthError = callbackUrl.searchParams.get('error_description') || callbackUrl.searchParams.get('error');
    if (oauthError) {
      setOnboardingMode('signin');
      setAuthModalError(oauthError.replace(/\+/g, ' '));
      setIsOnboardingOpen(true);
      window.history.replaceState({}, document.title, callbackUrl.pathname);
    }

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  // Mandi Price Engine Loop (Every 5 seconds)
  useEffect(() => {
    const priceInterval = setInterval(() => {
      setMandiPrices(prevPrices => {
        const nextPrices = JSON.parse(JSON.stringify(prevPrices)) as MandiPrices;
        const nextHistory = JSON.parse(JSON.stringify(mandiHistory)) as MandiHistory;
        const nextFlash: { [key: string]: 'up' | 'down' | null } = {};

        Object.keys(baseMandiPrices).forEach(city => {
          Object.keys(baseMandiPrices[city]).forEach(veg => {
            const base = baseMandiPrices[city][veg];
            const prevVal = nextPrices[city][veg];
            const changePct = (Math.random() - 0.5) * base * 0.03;
            const newVal = Math.max(base * 0.6, Math.min(base * 1.4, prevVal + changePct));

            nextPrices[city][veg] = newVal;
            nextHistory[city][veg].push(newVal);
            if (nextHistory[city][veg].length > 12) nextHistory[city][veg].shift();

            if (city === mandiCity && Math.abs(changePct) > base * 0.008) {
              nextFlash[veg] = changePct > 0 ? 'up' : 'down';
            }
          });
        });

        setMandiHistory(nextHistory);
        setFlashRows(nextFlash);
        setLastUpdatedSecs(0);

        // Clear flashes after 600ms
        setTimeout(() => setFlashRows({}), 600);

        return nextPrices;
      });
    }, 5000);

    return () => clearInterval(priceInterval);
  }, [mandiCity, mandiHistory]);

  // Mandi Last Updated Seconds counter
  useEffect(() => {
    const counter = setInterval(() => {
      setLastUpdatedSecs(prev => prev + 1);
    }, 1000);
    return () => clearInterval(counter);
  }, []);

  // ── STATE ACTIONS ──────────────────────────────────────
  function addToCart(id: number, name: string, price: number, unit: string, img: string, farm: string, qty: number = 1) {
    if (!user) {
      setOnboardingMode('signup');
      setIsOnboardingOpen(true);
      showToast('Please sign in or register to add items to cart');
      return;
    }
    setCart(prev => {
      const idx = prev.findIndex(item => item.id === id);
      if (idx > -1) {
        const next = [...prev];
        next[idx].qty += qty;
        return next;
      }
      return [...prev, { id, name, price, unit, img, farm, qty }];
    });
    showToast(`${name} added to cart`);
  }

  const changeQty = (id: number, delta: number) => {
    setCart(prev => {
      const idx = prev.findIndex(item => item.id === id);
      if (idx === -1) return prev;
      const next = [...prev];
      next[idx].qty += delta;
      if (next[idx].qty <= 0) {
        return next.filter(item => item.id !== id);
      }
      return next;
    });
  };

  const toggleWishlist = (id: number) => {
    if (!user) {
      setOnboardingMode('signup');
      setIsOnboardingOpen(true);
      showToast('Please sign in or register to save to wishlist');
      return;
    }
    setWishlist(prev => {
      const included = prev.includes(id);
      if (included) {
        showToast('Removed from wishlist');
        return prev.filter(wId => wId !== id);
      }
      showToast('Added to wishlist');
      return [...prev, id];
    });
  };

  const getMandiChange = (city: string, veg: string) => {
    if (!mandiPrices[city] || !mandiHistory[city] || !mandiHistory[city][veg]) return 0;
    const current = mandiPrices[city][veg];
    const hist = mandiHistory[city][veg];
    if (!hist || hist.length === 0) return 0;
    const avg = hist.reduce((a, b) => a + b, 0) / hist.length;
    if (!avg || isNaN(avg)) return 0;
    return ((current - avg) / avg) * 100;
  };

  // ── RENDER SVG SPARKLINE ──────────────────────────────
  const renderSparkline = (data: number[], change: number) => {
    if (!data || data.length === 0) return null;
    const w = 90, h = 36;
    const min = Math.min(...data), max = Math.max(...data);
    const range = max - min || 1;
    const points = data.map((val, idx) => {
      const x = (idx / (Math.max(1, data.length - 1))) * w;
      const y = h - ((val - min) / range) * (h - 8) - 4;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    const strokeColor = change < -2 ? '#dc2626' : change > 2 ? '#16a34a' : '#9ca3af';

    return (
      <svg className="sparkline" viewBox="0 0 90 36" preserveAspectRatio="none">
        <polyline points={points} fill="none" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  };

  // Filter & Sort Mandi Table
  const filterMandiVegs = () => {
    const cityData = baseMandiPrices[mandiCity];
    if (!cityData) return [];
    let list = Object.keys(cityData);
    if (mandiSearch) {
      list = list.filter(v => vegMeta[v]?.name.toLowerCase().includes(mandiSearch.toLowerCase()));
    }
    if (mandiSort === 'price') {
      list.sort((a, b) => (mandiPrices[mandiCity]?.[b] || 0) - (mandiPrices[mandiCity]?.[a] || 0));
    } else if (mandiSort === 'change') {
      list.sort((a, b) => getMandiChange(mandiCity, a) - getMandiChange(mandiCity, b));
    } else {
      list.sort((a, b) => (vegMeta[a]?.name || '').localeCompare(vegMeta[b]?.name || ''));
    }
    return list;
  };

  // Calculate Mandi Stats Summary
  const currentMandiList = Object.keys(baseMandiPrices[mandiCity] || {});
  let mandiDropVeg = '', mandiDropVal = 0;
  let mandiRiseVeg = '', mandiRiseVal = 0;
  let stableCount = 0;
  let totalChange = 0;

  currentMandiList.forEach(veg => {
    const ch = getMandiChange(mandiCity, veg);
    totalChange += ch;
    if (ch < mandiDropVal) { mandiDropVal = ch; mandiDropVeg = veg; }
    if (ch > mandiRiseVal) { mandiRiseVal = ch; mandiRiseVeg = veg; }
    if (Math.abs(ch) <= 2) stableCount++;
  });
  const avgMandiChange = currentMandiList.length > 0 ? totalChange / currentMandiList.length : 0;

  // Modal Estimate Price Calculate
  const getBulkQuoteEstimate = () => {
    if (!quoteVeg) return 'Enter quantity above';
    const qty = parseFloat(quoteQty);
    if (!qty || isNaN(qty) || qty < 50) return 'Minimum 50 kg for bulk pricing';
    const price = mandiPrices[mandiCity][quoteVeg];
    const discount = qty >= 500 ? 0.12 : qty >= 200 ? 0.08 : qty >= 100 ? 0.05 : 0;
    const finalVal = qty * price * (1 - discount);
    return `₹${finalVal.toFixed(0)}${discount ? ` (${(discount * 100).toFixed(0)}% bulk discount)` : ''}`;
  };

  const submitBulkQuote = () => {
    if (!user) {
      setQuoteVeg(null);
      setOnboardingMode('signup');
      setIsOnboardingOpen(true);
      showToast('Please sign in or register to submit a bulk quote');
      return;
    }
    if (!quoteBuyerName || !quoteBuyerPhone || !quoteQty) {
      showToast('Please fill all fields');
      return;
    }
    setQuoteVeg(null);
    showToast(`Quote request sent for ${quoteQty}kg of ${quoteVeg}! We'll contact you shortly.`);
  };

  // ── RENDER ─────────────────────────────────────────────
  const [isB2bPortalActive, setIsB2bPortalActive] = useState(false);

  return (
    <div className="app-container">
      {/* Navbar (Hidden when B2B Portal or Farmer Dashboard is Active) */}
      {!((activeTab === 'business' && isB2bPortalActive) || activeTab === 'farmer') && (
        <nav className="navbar">
        <div className="nav-inner">
          <div className="nav-logo" onClick={() => setActiveTab('shop')} style={{ cursor: 'pointer' }}>
            <div className="nav-logo-icon"><Leaf size={20} color="var(--primary)" /></div>
            <div className="nav-logo-text">Farm Fresh Direct</div>
          </div>


          <div className="nav-links">
            <button className={`nav-link ${activeTab === 'shop' ? 'active' : ''}`} onClick={() => setActiveTab('shop')}>Shop</button>
            <button className={`nav-link ${activeTab === 'mandi' ? 'active' : ''}`} onClick={() => setActiveTab('mandi')}>Mandi</button>
            <button className={`nav-link ${activeTab === 'business' ? 'active' : ''}`} onClick={() => setActiveTab('business')}>Business</button>
          </div>
          <div className="nav-actions">
            <button className="nav-icon-btn" onClick={() => setIsCartOpen(true)} title="Shopping Basket">
              <ShoppingCart size={18} />
              {cart.length > 0 && <span className="cart-badge">{cart.reduce((s, i) => s + i.qty, 0)}</span>}
            </button>
            <button className="nav-icon-btn" onClick={() => showToast('Settings widget loaded')} title="Settings"><Settings size={18} /></button>
            {user ? (
              /* WHEN AUTHENTICATED: Show ONLY Profile Icon/Avatar with Dropdown Menu (No standalone Sign out / Sign in / Sign up) */
              <div style={{ position: 'relative' }} ref={profileMenuRef}>
                <button
                  onClick={() => setIsProfileMenuOpen(prev => !prev)}
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: '50%',
                    background: 'var(--primary)',
                    color: '#fff',
                    fontWeight: 900,
                    fontSize: 14,
                    border: '2px solid #ffffff',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'transform 0.15s ease',
                  }}
                  title={`${user.name} - Profile & Account Menu`}
                >
                  {user.name[0]?.toUpperCase() || 'U'}
                </button>

                <AnimatePresence>
                  {isProfileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.15 }}
                      style={{
                        position: 'absolute',
                        right: 0,
                        top: 46,
                        width: 240,
                        background: '#FFFFFF',
                        borderRadius: 16,
                        boxShadow: '0 12px 32px rgba(0,0,0,0.15)',
                        border: '1px solid #E2E8F0',
                        padding: '8px',
                        zIndex: 1000,
                      }}
                    >
                      {/* User Info Header */}
                      <div style={{ padding: '8px 12px 10px', borderBottom: '1px solid #F1F5F9', marginBottom: 4 }}>
                        <div style={{ fontWeight: 900, fontSize: 13, color: '#0F172A', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {user.name}
                        </div>
                        <div style={{ fontSize: 11, color: '#64748B', marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {user.email || 'user@farm2u.com'}
                        </div>
                        <span style={{ display: 'inline-block', marginTop: 6, fontSize: 9, fontWeight: 900, background: user.role === 'farmer' ? '#FFF1F2' : '#DCFCE7', color: user.role === 'farmer' ? '#DC2626' : '#166534', padding: '2px 8px', borderRadius: 99, textTransform: 'uppercase' }}>
                          {user.role === 'farmer' ? '🌾 Verified Farmer' : '🛒 Farm Customer'}
                        </span>
                      </div>

                      {/* Dropdown Menu Items */}
                      <button
                        onClick={() => { setIsProfileMenuOpen(false); setIsProfileModalOpen(true); }}
                        style={{ width: '100%', background: 'none', border: 'none', padding: '9px 12px', borderRadius: 10, textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#334155', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}
                        onMouseEnter={e => (e.currentTarget.style.background = '#F8FAFC')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                      >
                        ⚙️ Account Settings
                      </button>

                      {user.role === 'farmer' ? (
                        <button
                          onClick={() => { setIsProfileMenuOpen(false); setActiveTab('farmer'); }}
                          style={{ width: '100%', background: 'none', border: 'none', padding: '9px 12px', borderRadius: 10, textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#DC2626', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}
                          onMouseEnter={e => (e.currentTarget.style.background = '#FFF1F2')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                        >
                          🌿 Seller Portal
                        </button>
                      ) : (
                        <button
                          onClick={() => { setIsProfileMenuOpen(false); setOnboardingMode('signup'); setIsOnboardingOpen(true); }}
                          style={{ width: '100%', background: 'none', border: 'none', padding: '9px 12px', borderRadius: 10, textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#166534', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}
                          onMouseEnter={e => (e.currentTarget.style.background = '#F0FDF4')}
                          onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                        >
                          🚜 Join as Farmer
                        </button>
                      )}

                      <div style={{ height: 1, background: '#F1F5F9', margin: '4px 0' }} />

                      {/* Logout Button inside Menu */}
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          void syncSignOut();
                          localStorage.removeItem('f2u_user');
                          setUser(null);
                          showToast('Logged out successfully');
                        }}
                        style={{ width: '100%', background: 'none', border: 'none', padding: '9px 12px', borderRadius: 10, textAlign: 'left', fontSize: 12, fontWeight: 800, color: '#DC2626', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 10 }}
                        onMouseEnter={e => (e.currentTarget.style.background = '#FFF1F2')}
                        onMouseLeave={e => (e.currentTarget.style.background = 'none')}
                      >
                        🚪 Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              /* WHEN UNAUTHENTICATED: Show Log in & Sign up Buttons */
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <button
                  className="btn-signin"
                  style={{ background: 'transparent', color: '#0F172A', border: '1px solid #CBD5E1', padding: '7px 14px', borderRadius: 10, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
                  onClick={() => { setOnboardingMode('signin'); setIsOnboardingOpen(true); }}
                >
                  Log in
                </button>
                <button
                  className="btn-signin"
                  style={{ background: 'var(--primary)', color: '#fff', border: 'none', padding: '7px 14px', borderRadius: 10, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
                  onClick={() => { setOnboardingMode('signup'); setIsOnboardingOpen(true); }}
                >
                  Sign up
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>
      )}

      {/* ── FARMER DASHBOARD TAB ───────────────────────────── */}
      {activeTab === 'farmer' && (
        <FarmerDashboard
          user={user}
          onRequireAuth={() => { setOnboardingMode('signup'); setIsOnboardingOpen(true); }}
          onLogout={() => {
            void syncSignOut();
            localStorage.removeItem('f2u_user');
            setUser(null);
            showToast('🚪 Logged out successfully');
            setActiveTab('shop');
          }}
          onAddProduce={(newCrop) => {
            setFarmerCrops(prev => [newCrop, ...prev]);
            setFarmsList(prev => [{
              id: newCrop.id || Date.now(),
              name: newCrop.name,
              farmer: newCrop.farmer || user?.name || 'Green Valley Farm',
              location: newCrop.location || 'Bengaluru, KA',
              price: newCrop.price,
              unit: newCrop.unit,
              rating: 5.0,
              reviews: 1,
              category: (newCrop.category || 'vegetables').toLowerCase() as any,
              img: newCrop.img || './images/onions.jpg',
              badge: 'DIRECT FROM FARM',
              organic: newCrop.organic ?? true,
              stock: 100,
            }, ...prev]);
            showToast(`✨ "${newCrop.name}" is now LIVE on the Customer Shop!`);
            syncPublishProduct(newCrop);
          }}
          mandiPrices={mandiPrices}
          mandiHistory={mandiHistory}
          baseMandiPrices={baseMandiPrices}
          vegMeta={vegMeta}
          getMandiChange={getMandiChange}
          renderSparkline={renderSparkline}
          onUpdateUserRole={handleUpdateUserRole}
          onGoToShop={() => setActiveTab('shop')}
          crops={farmerCrops}
          setCrops={setFarmerCrops}
          inventory={farmerInventory}
          setInventory={setFarmerInventory}
          orders={farmerOrders}
          setOrders={setFarmerOrders}
        />
      )}

      {/* ── BUSINESS TAB ──────────────────────────────────── */}
      {activeTab === 'business' && (
        <BusinessContent onTabChange={setActiveTab} onPortalStateChange={setIsB2bPortalActive} />
      )}

      {/* ── SHOP TAB ──────────────────────────────────────── */}
      {activeTab === 'shop' && (
        <>
          {/* Hero */}
          <section className="hero">
            <div className="hero-inner">
              <h1 className="hero-title">Fresh from the farm,<br />delivered in minutes.</h1>
              <p className="hero-subtitle">Order produce, dairy, and pantry staples from local growers near you.</p>
              <div className="search-bar">
                <div className="search-location">
                  <span className="search-location-icon"><MapPin size={16} color="var(--primary)" /></span>
                  <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Your location" />
                </div>
                <div className="search-product">
                  <span className="search-product-icon"><Search size={16} color="var(--gray-400)" /></span>
                  <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search for tomatoes, eggs, honey..." />
                </div>
                <button className="btn-search" onClick={() => showToast(`Searching for "${searchQuery}" in ${location}`)}>Search</button>
              </div>
            </div>
          </section>

          {/* Explore Farms Horizontally Scrollable Rail */}
          <section className="section" style={{ paddingBottom: 0, background: '#fff' }}>
            <div className="section-inner" style={{ position: 'relative' }}>
              <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <div>
                  <div className="section-eyebrow" style={{ color: 'var(--primary)', fontWeight: 800, letterSpacing: '0.08em' }}>DIRECT FROM GROWERS</div>
                  <h2 className="section-title" style={{ margin: 0, fontSize: 24, fontWeight: 850 }}>Explore Fresh Farms Nearby</h2>
                </div>
                {/* Scroll buttons */}
                <div style={{ display: 'flex', gap: 10 }}>
                  <button onClick={() => scrollFarms('left')} style={{ width: 42, height: 42, borderRadius: '50%', border: '1px solid #E2E8F0', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.06)', transition: 'all 0.2s', outline: 'none' }} className="carousel-nav-btn" title="Scroll Left">
                    <span style={{ fontSize: 18, fontWeight: 'bold', color: '#4A5568' }}>←</span>
                  </button>
                  <button onClick={() => scrollFarms('right')} style={{ width: 42, height: 42, borderRadius: '50%', border: '1px solid #E2E8F0', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', boxShadow: '0 4px 10px rgba(0,0,0,0.06)', transition: 'all 0.2s', outline: 'none' }} className="carousel-nav-btn" title="Scroll Right">
                    <span style={{ fontSize: 18, fontWeight: 'bold', color: '#4A5568' }}>→</span>
                  </button>
                </div>
              </div>

              {/* Scroll Container */}
              <div
                ref={farmsRailRef}
                style={{
                  display: 'flex',
                  gap: 24,
                  overflowX: 'auto',
                  scrollSnapType: 'x mandatory',
                  scrollBehavior: 'smooth',
                  padding: '4px 4px 20px',
                  scrollbarWidth: 'none',
                }}
                className="farms-rail-container"
              >
                <style>{`
                  .farms-rail-container::-webkit-scrollbar { display: none; }
                  .farm-rail-card { flex-shrink: 0; width: 310px; height: 310px; scroll-snap-align: start; background: #fff; border-radius: 24px; border: 1px solid #F1F5F9; overflow: hidden; cursor: pointer; transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1); display: flex; flex-direction: column; box-shadow: 0 4px 20px rgba(0,0,0,0.02); }
                  .farm-rail-card:hover { transform: translateY(-8px); box-shadow: 0 20px 40px rgba(232,48,58,0.12); border-color: var(--primary-light); }
                  .farm-rail-card:hover img { transform: scale(1.06); }
                  .farm-rail-card:hover .visit-farm-btn { background: var(--primary) !important; color: #fff !important; border-color: var(--primary) !important; }
                  .carousel-nav-btn:hover { background: var(--primary) !important; border-color: var(--primary) !important; }
                  .carousel-nav-btn:hover span { color: #fff !important; }
                  @keyframes pulse-green {
                    0% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.7); }
                    70% { transform: scale(1); box-shadow: 0 0 0 5px rgba(16, 185, 129, 0); }
                    100% { transform: scale(0.95); box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
                  }
                  .pulse-dot { width: 7px; height: 7px; border-radius: 50%; background-color: #10B981; display: inline-block; animation: pulse-green 2s infinite; }
                `}</style>
                {detailedFarmsList.map(farm => (
                  <div key={farm.id} className="farm-rail-card" onClick={() => setSelectedFarm(farm)}>
                    {/* Cover image (occupies top 43% of the card height for square layout) */}
                    <div style={{ height: 135, position: 'relative', overflow: 'hidden', background: '#031B0F' }}>
                      <img
                        src={farm.coverImg}
                        alt={farm.name}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85, transition: 'transform 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)' }}
                      />
                      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.4) 0%, transparent 60%)' }} />
                      
                      {/* Left Badge: Farming Type */}
                      <span style={{ position: 'absolute', top: 12, left: 12, background: farm.farmingType === 'Organic' ? 'var(--green-accent)' : '#F59E0B', color: '#fff', fontSize: 10, fontWeight: 800, padding: '3px 8px', borderRadius: 999, textTransform: 'uppercase', letterSpacing: '0.04em', boxShadow: '0 4px 10px rgba(0,0,0,0.15)' }}>
                        {farm.farmingType}
                      </span>
                      
                      {/* Right Badge: Delivery/Status (Glassmorphic) */}
                      <span style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(15, 23, 42, 0.65)', color: '#fff', fontSize: 10, fontWeight: 700, padding: '3px 8px', borderRadius: 999, backdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.15)' }}>
                        {farm.deliveryStatus}
                      </span>
                    </div>

                    {/* Content (occupies bottom 57% of square layout) */}
                    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', flex: 1 }}>
                      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 10 }}>
                        <div style={{ width: 38, height: 38, borderRadius: 10, background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 800, boxShadow: '0 2px 6px rgba(0,0,0,0.04)', flexShrink: 0, border: '1px solid #F1F5F9', color: 'var(--primary)' }}>
                          {farm.logo}
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <h4 style={{ fontSize: 15, fontWeight: 800, color: '#0F172A', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {farm.name}
                          </h4>
                          <p style={{ fontSize: 11, color: '#64748B', margin: '2px 0 0', fontWeight: 600 }}>
                            Grower: {farm.farmer}
                          </p>
                        </div>
                      </div>

                      {/* Location & Rating row (compact, single line) */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: '#475569', marginBottom: 8, fontWeight: 500 }}>
                        <span>{farm.location} · <strong style={{ color: 'var(--primary)' }}>{farm.distance}</strong></span>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 2, background: '#FEF9C3', borderRadius: 6, padding: '2px 6px', color: '#854D0E', fontWeight: 700 }}>
                          <Star size={12} fill="#854D0E" color="#854D0E" />
                          <span>{farm.rating}</span>
                        </div>
                      </div>

                      {/* Availability status dot */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: 11, fontWeight: 700, color: '#10B981' }}>
                        <span className="pulse-dot"></span>
                        <span>Serving Today</span>
                      </div>

                      <button
                        onClick={(e) => { e.stopPropagation(); setSelectedFarm(farm); }}
                        className="visit-farm-btn"
                        style={{ width: '100%', marginTop: 'auto', background: '#FFF0F1', color: 'var(--primary)', border: '1px solid #FFD6D8', padding: '9px 0', borderRadius: 12, fontWeight: 700, fontSize: 13, cursor: 'pointer', transition: 'all 0.25s', textAlign: 'center', outline: 'none' }}
                      >
                        Visit Farm →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Categories */}
          <div className="categories-section">
            <div className="categories-inner">
              {[
                { id: 'all', icon: <Layers size={14} />, label: 'All' },
                { id: 'vegetables', icon: <Carrot size={14} />, label: 'Vegetables' },
                { id: 'fruits', icon: <Apple size={14} />, label: 'Fruits' },
                { id: 'dairy', icon: <Milk size={14} />, label: 'Dairy' },
                { id: 'recipes', icon: <Utensils size={14} />, label: 'Recipes' },
                { id: 'boxes', icon: <Package size={14} />, label: 'Farm Boxes' },
              ].map(cat => (
                <div
                  key={cat.id}
                  className={`cat-pill ${shopCategory === cat.id ? 'active' : ''}`}
                  onClick={() => setShopCategory(cat.id)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <span className="cat-pill-icon">{cat.icon}</span>
                  <span className="cat-pill-label">{cat.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Features Strip */}
          <div className="features-strip">
            <div className="features-grid">
              <div className="feature-item">
                <div className="feature-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Truck size={24} color="var(--primary)" /></div>
                <div>
                  <div className="feature-title">Free Delivery</div>
                  <div className="feature-desc">On orders over ₹499</div>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Leaf size={24} color="var(--primary)" /></div>
                <div>
                  <div className="feature-title">100% Fresh</div>
                  <div className="feature-desc">Harvested today, at your door</div>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ShieldCheck size={24} color="var(--primary)" /></div>
                <div>
                  <div className="feature-title">Secure Payments</div>
                  <div className="feature-desc">UPI, Cards & COD accepted</div>
                </div>
              </div>
              <div className="feature-item">
                <div className="feature-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Handshake size={24} color="var(--primary)" /></div>
                <div>
                  <div className="feature-title">Direct from Farmers</div>
                  <div className="feature-desc">No middlemen, better prices</div>
                </div>
              </div>
            </div>
          </div>

          {/* Farms near you */}
          <section className="section" style={{ background: '#fff' }}>
            <div className="section-inner">
              <div className="section-header">
                <div>
                  <div className="section-eyebrow">TRENDING NEAR YOU</div>
                  <h2 className="section-title" style={{ marginBottom: 0 }}>Trending Local Farms</h2>
                </div>
                <button className="view-all-link" onClick={() => showToast('Loading all farms...')}>View all →</button>
              </div>

              <div className="farms-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 24 }}>
                <style>{`
                  .premium-farm-card { background: #fff; border-radius: 24px; border: 1px solid #F1F5F9; overflow: hidden; cursor: pointer; transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1); display: flex; flex-direction: column; box-shadow: 0 4px 20px rgba(0,0,0,0.02); position: relative; height: 310px; }
                  .premium-farm-card:hover { transform: translateY(-6px); box-shadow: 0 16px 36px rgba(232,48,58,0.08); border-color: var(--primary-light); }
                  .premium-farm-card:hover img { transform: scale(1.05); }
                  .premium-btn-add { background: #FFF0F1; color: var(--primary); border: 1px solid #FFD6D8; padding: 7px 14px; borderRadius: 8px; fontWeight: 700; fontSize: 13px; cursor: pointer; transition: all 0.2s; outline: none; }
                  .premium-btn-add:hover { background: var(--primary) !important; color: #fff !important; border-color: var(--primary) !important; }
                `}</style>
                {farmsList
                  .filter(f => shopCategory === 'all' || f.category.toLowerCase() === shopCategory)
                  .filter(f => !searchQuery || f.name.toLowerCase().includes(searchQuery.toLowerCase()))
                  .map(farm => (
                    <div key={farm.id} className="premium-farm-card" onClick={() => setSelectedProduct(farm)}>
                      {/* Image cover section */}
                      <div style={{ height: 125, position: 'relative', overflow: 'hidden', background: '#031B0F' }}>
                        <img src={farm.img} alt={farm.name} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85, transition: 'transform 0.4s' }} />
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.4) 0%, transparent 60%)' }} />
                        
                        {/* Fresh Badge */}
                        <span style={{ position: 'absolute', top: 10, left: 10, background: farm.organic ? 'var(--green-accent)' : 'var(--primary)', color: '#fff', fontSize: 9, fontWeight: 800, padding: '3px 8px', borderRadius: 999, textTransform: 'uppercase', letterSpacing: '0.04em', boxShadow: '0 2px 6px rgba(0,0,0,0.1)' }}>
                          {farm.organic ? 'Organic' : farm.badge}
                        </span>

                        {/* Wishlist button */}
                        <div
                          className="wishlist-btn"
                          style={{ position: 'absolute', top: 8, right: 8, width: 30, height: 30, borderRadius: '50%', background: 'rgba(255,255,255,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, cursor: 'pointer', transition: 'all 0.2s', backdropFilter: 'blur(4px)' }}
                          onClick={(e) => { e.stopPropagation(); toggleWishlist(farm.id); }}
                        >
                          <Heart size={14} fill={wishlist.includes(farm.id) ? '#EF4444' : 'none'} color={wishlist.includes(farm.id) ? '#EF4444' : '#64748B'} />
                        </div>
                      </div>

                      {/* Content block */}
                      <div style={{ padding: 14, display: 'flex', flexDirection: 'column', flex: 1 }}>
                        <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginBottom: 8 }}>
                          <div style={{ width: 32, height: 32, borderRadius: 8, background: '#F8FAFC', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, boxShadow: '0 2px 6px rgba(0,0,0,0.04)', flexShrink: 0, border: '1px solid #F1F5F9', color: 'var(--primary)' }}>
                            <Package size={16} />
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <h4 style={{ fontSize: 14, fontWeight: 800, color: '#0F172A', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {farm.name}
                            </h4>
                            <p style={{ fontSize: 11, color: '#64748B', margin: '1px 0 0', fontWeight: 600 }}>
                              {farm.farmer}
                            </p>
                          </div>
                        </div>

                        <p style={{ fontSize: 11, color: '#475569', margin: '0 0 8px 0', fontWeight: 500 }}>
                          {farm.location}
                        </p>

                        {/* Availability status dot */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: 11, fontWeight: 700, color: '#10B981' }}>
                          <span className="pulse-dot"></span>
                          <span>Serving Today</span>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 11, color: '#64748B', borderTop: '1px solid #F1F5F9', paddingTop: 10, marginTop: 'auto', fontWeight: 600 }}>
                          <div>
                            <div style={{ fontSize: 15, fontWeight: 900, color: 'var(--primary)' }}>₹{farm.price}<span style={{ fontSize: 10, color: '#64748B', fontWeight: 500 }}>/{farm.unit}</span></div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 2, color: '#F59E0B', marginTop: 1 }}>
                              <Star size={12} fill="#F59E0B" color="#F59E0B" />
                              <strong style={{ color: '#0F172A' }}>{farm.rating}</strong>
                            </div>
                          </div>
                          
                          <button
                            className="premium-btn-add"
                            onClick={(e) => { e.stopPropagation(); addToCart(farm.id, farm.name, farm.price, farm.unit, farm.img, farm.farmer); }}
                          >
                            Add +
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </section>

          {/* Fresh Picks */}
          <section className="section">
            <div className="section-inner">
              {shopCategory === 'recipes' ? (
                <>
                  <div className="section-header">
                    <div>
                      <div className="section-eyebrow" style={{ color: '#e8303a' }}>KITCHEN INTEGRATION</div>
                      <h2 className="section-title" style={{ marginBottom: 0 }}>Farm-to-Table Recipes</h2>
                    </div>
                  </div>
                  <div className="products-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 24 }}>
                    {recipesList.map(recipe => {
                      const totalCost = recipe.ingredients.reduce((s, i) => s + i.price, 0);
                      return (
                        <div key={recipe.id} style={{ background: '#fff', borderRadius: 20, border: '1px solid #ECECEC', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 4px 16px rgba(0,0,0,0.04)' }}>
                          <div style={{ height: 160, position: 'relative', overflow: 'hidden' }}>
                            <img src={recipe.img} alt={recipe.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            <span style={{ position: 'absolute', top: 12, left: 12, background: 'var(--primary)', color: '#fff', fontSize: 10, fontWeight: 700, padding: '4px 10px', borderRadius: 999 }}>
                              {recipe.time} · {recipe.difficulty}
                            </span>
                          </div>
                          <div style={{ padding: 18, flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                            <h4 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--gray-800)' }}>{recipe.name}</h4>
                            <p style={{ margin: 0, fontSize: 12, color: 'var(--gray-600)', lineHeight: 1.5 }}>{recipe.desc}</p>
                            
                            <div style={{ borderTop: '1px solid #F0F0F0', paddingTop: 12, marginTop: 'auto' }}>
                              <p style={{ margin: '0 0 6px', fontSize: 11, fontWeight: 800, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Ingredients (Local Farms)</p>
                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14 }}>
                                {recipe.ingredients.map(ing => (
                                  <span key={ing.id} style={{ fontSize: 11, background: 'var(--gray-50)', border: '1px solid var(--gray-200)', borderRadius: 6, padding: '3px 8px', color: 'var(--gray-800)' }}>
                                    {ing.name} ({ing.unit})
                                  </span>
                                ))}
                              </div>
                              <button 
                                onClick={() => setSelectedRecipeForModal(recipe)}
                                className="btn-signin"
                                style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px 0', borderRadius: 12 }}
                              >
                                <Utensils size={14} /> Get Ingredients (₹{totalCost})
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              ) : shopCategory === 'boxes' ? (
                <>
                  <div className="section-header">
                    <div>
                      <div className="section-eyebrow" style={{ color: '#e8303a' }}>FARM SUBSCRIPTIONS</div>
                      <h2 className="section-title" style={{ marginBottom: 0 }}>Fresh Weekly Subscriptions</h2>
                    </div>
                  </div>
                  <div className="products-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 24 }}>
                    {farmBoxesList.map(box => (
                      <div key={box.id} style={{ background: '#fff', borderRadius: 20, border: '1px solid #ECECEC', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 4px 16px rgba(0,0,0,0.04)' }}>
                        <div style={{ height: 160, position: 'relative', overflow: 'hidden' }}>
                          <img src={box.img} alt={box.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <span style={{ position: 'absolute', top: 12, left: 12, background: '#D97706', color: '#fff', fontSize: 10, fontWeight: 700, padding: '4px 10px', borderRadius: 999 }}>
                            {box.freq}
                          </span>
                        </div>
                        <div style={{ padding: 18, flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                          <h4 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--gray-800)' }}>{box.name}</h4>
                          <p style={{ margin: 0, fontSize: 12, color: 'var(--gray-600)', lineHeight: 1.5 }}>{box.desc}</p>
                          <div style={{ fontSize: 11, background: '#FFFDF0', border: '1px solid #FDE047', borderRadius: 10, padding: '8px 12px', color: '#854D0E', lineHeight: 1.4 }}>
                            <strong>Inside this box:</strong> {box.items}
                          </div>
                          <div style={{ marginTop: 'auto', borderTop: '1px solid #F0F0F0', paddingTop: 12 }}>
                            <button 
                              onClick={() => setSelectedBoxForModal(box)}
                              className="btn-signin"
                              style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '10px 0', borderRadius: 12, background: '#D97706' }}
                            >
                              <Package size={14} /> Subscribe (₹{box.price}/box)
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <div className="section-header">
                    <div>
                      <div className="section-eyebrow" style={{ color: '#e8303a' }}>FRESH PICKS</div>
                      <h2 className="section-title" style={{ marginBottom: 0 }}>Popular right now</h2>
                    </div>
                    <button className="view-all-link" onClick={() => showToast('Loading all products...')}>See all →</button>
                  </div>
                  <div className="products-grid">
                    {initialProducts
                      .filter(p => shopCategory === 'all' || p.category.toLowerCase() === shopCategory)
                      .map(p => (
                        <div key={p.id} className="product-card" style={{ cursor: 'pointer' }} onClick={() => {
                          const dummyFarm: Farm = {
                            id: p.id,
                            name: p.name,
                            category: p.category,
                            farmer: "Farmer from " + p.farm,
                            location: "Nashik, MH",
                            price: p.price,
                            unit: p.unit,
                            rating: 4.7,
                            reviews: 84,
                            img: p.img,
                            badge: "FRESH TODAY",
                            organic: p.organic
                          };
                          setSelectedProduct(dummyFarm);
                        }}>
                          <div className="product-card-img">
                            <img src={p.img} alt={p.name} />
                            {p.organic && <span className="organic-tag">Organic</span>}
                          </div>
                          <div className="product-card-body">
                            <div className="product-card-name">{p.name}</div>
                            <div className="product-card-farm">{p.farm}</div>
                            <div className="product-card-footer">
                              <div className="product-price">₹{p.price} <small>/ {p.unit}</small></div>
                              <button className="btn-plus" onClick={(e) => { e.stopPropagation(); addToCart(p.id, p.name, p.price, p.unit, p.img, p.farm); }}>+</button>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </>
              )}
            </div>
          </section>

          {/* How It Works */}
          <div className="how-it-works">
            <div className="how-inner">
              <h2 className="how-title">How Farm Fresh Direct Works</h2>
              <p className="how-subtitle">From your local farm to your kitchen in 4 simple steps</p>
              <div className="steps-grid">
                <div className="step-card">
                  <div className="step-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><MapPin size={24} color="var(--primary)" /></div>
                  <div className="step-number">1</div>
                  <div className="step-title">Set Your Location</div>
                  <div className="step-desc">Enter your delivery address to discover verified farms within your area.</div>
                </div>
                <div className="step-card">
                  <div className="step-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ShoppingCart size={24} color="var(--primary)" /></div>
                  <div className="step-number">2</div>
                  <div className="step-title">Browse & Add to Cart</div>
                  <div className="step-desc">Shop by category, filter by organic or price, and add items from multiple farms.</div>
                </div>
                <div className="step-card">
                  <div className="step-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CreditCard size={24} color="var(--primary)" /></div>
                  <div className="step-number">3</div>
                  <div className="step-title">Pay Securely</div>
                  <div className="step-desc">Checkout with UPI, card, wallet, or cash on delivery — all fully encrypted.</div>
                </div>
                <div className="step-card">
                  <div className="step-icon" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Rocket size={24} color="var(--primary)" /></div>
                  <div className="step-number">4</div>
                  <div className="step-title">Get it Delivered</div>
                  <div className="step-desc">Track your order in real time. Fresh produce at your door, guaranteed.</div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats strip */}
          <div className="stats-strip">
            <div className="stats-grid">
              <div>
                <div className="stat-number">{stats.farmers >= 1000 ? `${(stats.farmers / 1000).toFixed(1)}K` : stats.farmers}+</div>
                <div className="stat-label">Verified Farmers</div>
              </div>
              <div>
                <div className="stat-number">{stats.products}+</div>
                <div className="stat-label">Products Available</div>
              </div>
              <div>
                <div className="stat-number">{stats.ontime}%</div>
                <div className="stat-label">% On-Time Delivery</div>
              </div>
              <div>
                <div className="stat-number">{stats.cities}+</div>
                <div className="stat-label">Cities Covered</div>
              </div>
            </div>
          </div>

          {/* Testimonials */}
          <div className="testimonials">
            <div className="testimonials-inner">
              <h2 className="testimonials-title">What Our Customers Say</h2>
              <div className="testimonials-grid">
                <div className="testimonial-card">
                  <div className="testimonial-stars" style={{ display: 'flex', gap: 2 }}>{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} fill="#F59E0B" color="#F59E0B" />)}</div>
                  <p className="testimonial-text">"The vegetables are so fresh! I got spinach that was literally harvested that morning. Tastes completely different from supermarket produce."</p>
                  <div className="testimonial-author">
                    <div className="author-avatar">PR</div>
                    <div>
                      <div className="author-name">Priya Reddy</div>
                      <div className="author-loc">Bengaluru</div>
                    </div>
                  </div>
                </div>
                <div className="testimonial-card">
                  <div className="testimonial-stars" style={{ display: 'flex', gap: 2 }}>{Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} fill="#F59E0B" color="#F59E0B" />)}</div>
                  <p className="testimonial-text">"As a restaurant owner, I save nearly 30% compared to the wholesale market AND get fresher produce. The subscription model is fantastic."</p>
                  <div className="testimonial-author">
                    <div className="author-avatar">AK</div>
                    <div>
                      <div className="author-name">Arjun Kulkarni</div>
                      <div className="author-loc">Pune</div>
                    </div>
                  </div>
                </div>
                <div className="testimonial-card">
                  <div className="testimonial-stars" style={{ display: 'flex', gap: 2 }}>{Array.from({ length: 4 }).map((_, i) => <Star key={i} size={14} fill="#F59E0B" color="#F59E0B" />)}</div>
                  <p className="testimonial-text">"Being able to contact the farmer directly and know exactly where my food comes from gives me such peace of mind. Love this platform!"</p>
                  <div className="testimonial-author">
                    <div className="author-avatar">SM</div>
                    <div>
                      <div className="author-name">Sunita Menon</div>
                      <div className="author-loc">Mumbai</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* CTA */}
          <div className="farmer-cta">
            <div className="farmer-cta-inner">
              <h2>Are you a farmer? Start selling today.</h2>
              <p>Join 12,500+ verified farmers already earning 40% more by selling directly to customers. Free registration, simple dashboard, no middlemen.</p>
              <div className="cta-buttons">
                <button className="btn-white" onClick={handleFarmerPortalClick} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Sprout size={14} /> Join as Farmer</button>
                <button className="btn-outline-white" onClick={() => setActiveTab('business')} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Building2 size={14} /> Business Portal</button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* ── MANDI TAB ─────────────────────────────────────── */}
      {activeTab === 'mandi' && (
        /* Mandi Tab View */
        <div style={{ background: 'var(--gray-50)', minHeight: 'calc(100vh - 72px)' }}>
          {/* Mandi Hero */}
          <section className="mandi-hero">
            <div className="mandi-hero-inner">
              <div className="live-badge">
                <span className="live-dot"></span>
                LIVE · UPDATED EVERY 5S
              </div>
              <h1 className="mandi-title">Farm Fresh Mandi Index</h1>
              <p className="mandi-subtitle">
                Transparent daily wholesale prices for 16+ vegetables across 8 Indian cities. Powered by verified farmers on Farm Fresh Direct.
              </p>
              <div className="hero-stats">
                <div className="hero-stat-card">
                  <div className="stat-label-hero">Today's Index</div>
                  <div className="stat-value-hero">
                    <span>{avgMandiChange >= 0 ? '+' : ''}{avgMandiChange.toFixed(1)}%</span>
                    <span className={`stat-delta ${avgMandiChange >= 0 ? 'positive' : ''}`}>
                      {avgMandiChange >= 0 ? '▲' : '▼'} {avgMandiChange.toFixed(1)}%
                    </span>
                  </div>
                  <div className="stat-delta-label">avg vs 30-day</div>
                </div>
                <div className="hero-stat-card">
                  <div className="stat-label-hero">Cities Tracked</div>
                  <div className="stat-value-hero">8</div>
                </div>
                <div className="hero-stat-card">
                  <div className="stat-label-hero">Vegetables</div>
                  <div className="stat-value-hero">16+</div>
                </div>
              </div>
            </div>
          </section>

          {/* Mandi Cities List & Search */}
          <div className="filter-row">
            <div className="filter-row-inner">
              {Object.keys(baseMandiPrices).map(city => (
                <button
                  key={city}
                  className={`city-chip ${mandiCity === city ? 'active' : ''}`}
                  onClick={() => setMandiCity(city)}
                >
                  {city}
                </button>
              ))}
              <div className="search-veg">
                <Search size={16} color="#9ca3af" />
                <input
                  type="text"
                  value={mandiSearch}
                  onChange={(e) => setMandiSearch(e.target.value)}
                  placeholder="Search vegetable..."
                />
              </div>
            </div>
          </div>

          {/* Table index section */}
          <div className="table-section">
            {/* Quick Summary Cards */}
            <div className="summary-cards">
              <div className="summary-card">
                <div className="summary-card-label">Biggest Drop</div>
                <div className="summary-card-value">{vegMeta[mandiDropVeg]?.name || '—'}</div>
                <div className="summary-card-sub" style={{ color: '#dc2626', fontWeight: 600 }}>
                  ▼ {mandiDropVal.toFixed(1)}%
                </div>
              </div>
              <div className="summary-card">
                <div className="summary-card-label">Biggest Rise</div>
                <div className="summary-card-value">{vegMeta[mandiRiseVeg]?.name || '—'}</div>
                <div className="summary-card-sub" style={{ color: '#16a34a', fontWeight: 600 }}>
                  ▲ +{mandiRiseVal.toFixed(1)}%
                </div>
              </div>
              <div className="summary-card">
                <div className="summary-card-label">Avg. Price Change</div>
                <div className="summary-card-value">{avgMandiChange >= 0 ? '+' : ''}{avgMandiChange.toFixed(1)}%</div>
                <div className="summary-card-sub">across all vegetables</div>
              </div>
              <div className="summary-card">
                <div className="summary-card-label">Stable Prices</div>
                <div className="summary-card-value">{stableCount}</div>
                <div className="summary-card-sub">within ±2% range</div>
              </div>
            </div>

            {/* Table title header */}
            <div className="table-header-row">
              <div>
                <h3 className="table-title">{mandiCity} Wholesale Prices</h3>
                <div className="table-subtitle">Live mandi prices — tap any row for full chart</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                <div className="last-updated">
                  <span className="last-updated-dot"></span>
                  Last updated: <span>{lastUpdatedSecs === 0 ? 'just now' : `${lastUpdatedSecs}s ago`}</span>
                </div>
                <div className="sort-controls">
                  <button className={`sort-btn ${mandiSort === 'name' ? 'active' : ''}`} onClick={() => setMandiSort('name')}>A–Z</button>
                  <button className={`sort-btn ${mandiSort === 'price' ? 'active' : ''}`} onClick={() => setMandiSort('price')}>Price ↓</button>
                  <button className={`sort-btn ${mandiSort === 'change' ? 'active' : ''}`} onClick={() => setMandiSort('change')}>Change</button>
                </div>
              </div>
            </div>

            {/* Price Table */}
            <div className="price-table">
              <div className="table-head">
                <div className="th">Vegetable</div>
                <div className="th">Wholesale Price</div>
                <div className="th">Change</div>
                <div className="th">Trend</div>
                <div className="th">Action</div>
              </div>
              <div>
                {filterMandiVegs().map(veg => {
                  const price = mandiPrices[mandiCity][veg];
                  const change = getMandiChange(mandiCity, veg);
                  const meta = vegMeta[veg];
                  const changeStr = (change >= 0 ? '+' : '') + change.toFixed(1) + '%';
                  const badgeClass = change < -2 ? 'negative' : change > 2 ? 'positive' : 'neutral';
                  const indicator = change < -2 ? '▼' : change > 2 ? '▲' : '—';
                  const flash = flashRows[veg];

                  return (
                    <div
                      key={veg}
                      className={`table-row ${flash === 'up' ? 'flash-up-row' : flash === 'down' ? 'flash-down-row' : ''}`}
                      onClick={() => setQuoteVeg(veg)}
                    >
                      <div className="veg-cell">
                        <div className="veg-emoji" style={{ overflow: 'hidden', padding: 0 }}>
                          {meta.img ? (
                            <img src={meta.img} alt={meta.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          ) : (
                            meta.emoji
                          )}
                        </div>
                        <div>
                          <div className="veg-name">{meta.name}</div>
                          <div className="veg-unit">per {meta.unit}</div>
                        </div>
                      </div>
                      <div className="price-cell">
                        <div className="price-val">₹{price.toFixed(0)}</div>
                        <div className="price-unit">/ {meta.unit}</div>
                      </div>
                      <div className="change-cell">
                        <span className={`change-badge ${badgeClass}`}>{indicator} {changeStr}</span>
                      </div>
                      <div className="trend-cell">
                        {renderSparkline(mandiHistory[mandiCity][veg], change)}
                      </div>
                      <div className="action-cell">
                        <button
                          className="btn-bulk"
                          onClick={(e) => {
                            e.stopPropagation();
                            setQuoteVeg(veg);
                          }}
                        >
                          Bulk quote
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer>
        <div className="footer-inner">
          <div className="footer-top">
            <div>
              <div className="footer-brand-name" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Leaf size={18} color="var(--primary)" /> Farm Fresh Direct</div>
              <p className="footer-desc">Connecting local farmers directly with customers. Fresher produce, better prices, zero middlemen.</p>
              <div className="social-links">
                <div className="social-btn" style={{ fontSize: 11, fontWeight: 800 }}>FB</div>
                <div className="social-btn" style={{ fontSize: 11, fontWeight: 800 }}>IG</div>
                <div className="social-btn" style={{ fontSize: 11, fontWeight: 800 }}>X</div>
              </div>
            </div>
            <div>
              <div className="footer-col-title">Quick Links</div>
              <div className="footer-links">
                <button className="footer-link" onClick={() => setActiveTab('shop')}>Shop Now</button>
                <button className="footer-link" onClick={() => setActiveTab('mandi')}>Mandi Index</button>
                <a href="#business" className="footer-link" onClick={() => showToast('Redirecting...')}>B2B Wholesale</a>
                <a href="#farmers" className="footer-link" onClick={() => showToast('Redirecting...')}>Farmer Portal</a>
              </div>
            </div>
            <div>
              <div className="footer-col-title">Categories</div>
              <div className="footer-links">
                <button className="footer-link" onClick={() => setShopCategory('vegetables')}>Vegetables</button>
                <button className="footer-link" onClick={() => setShopCategory('fruits')}>Fruits</button>
                <button className="footer-link" onClick={() => setShopCategory('dairy')}>Dairy</button>
                <button className="footer-link" onClick={() => setShopCategory('all')}>All Products</button>
              </div>
            </div>
            <div>
              <div className="footer-col-title">Support</div>
              <div className="footer-links">
                <a href="#help" className="footer-link" onClick={() => showToast('Loading FAQ Help Center')}>Help Center</a>
                <a href="#track" className="footer-link" onClick={() => showToast('Tracking panel')}>Track Order</a>
                <a href="#contact" className="footer-link" onClick={() => showToast('Customer support chat opened')}>Contact Us</a>
              </div>
            </div>
          

</div>
            <div className="footer-bottom">
            <span>© 2026 Farm Fresh Direct. All rights reserved.</span>
            <span>Made for India's farmers</span>
          </div>
        </div>
      </footer>

      {/* Cart Drawer */}
      <div className={`cart-overlay ${isCartOpen ? 'open' : ''}`} onClick={() => setIsCartOpen(false)} />
      <div className={`cart-drawer ${isCartOpen ? 'open' : ''}`}>
        <div className="cart-drawer-header">
          <span className="cart-drawer-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><ShoppingCart size={18} /> Your Basket ({cart.reduce((s, i) => s + i.qty, 0)} items)</span>
          <button className="cart-close-btn" style={{ cursor: 'pointer', background: 'none', border: '1px solid #E2E8F0', outline: 'none' }} onClick={() => setIsCartOpen(false)}>✕</button>
        </div>
        
        <div className="cart-items">
          {cart.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--gray-400)' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}><ShoppingBag size={48} color="var(--gray-300)" /></div>
              <p style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--gray-800)' }}>Your basket is empty</p>
              <p style={{ fontSize: '0.82rem', marginTop: 4 }}>Add fresh organic produce from nearby farms!</p>
            </div>
          ) : (
            cart.map(item => {
              const deliveryEstimate = item.price >= 80 ? "Delivered in 20-30 min" : "Next Morning Delivery";
              return (
                <div key={item.id} className="cart-item">
                  <img className="cart-item-img" src={item.img} alt={item.name} style={{ cursor: 'pointer' }} onClick={() => {
                    setIsCartOpen(false);
                    const dummyFarm = initialFarms.find(f => f.id === item.id) || {
                      id: item.id,
                      name: item.name,
                      category: 'Vegetables',
                      farmer: 'Farmer from ' + item.farm,
                      location: 'Nashik, MH',
                      price: item.price,
                      unit: item.unit,
                      rating: 4.8,
                      reviews: 234,
                      img: item.img,
                      badge: 'FRESH TODAY',
                      organic: true
                    };
                    setSelectedProduct(dummyFarm);
                  }} />
                  <div className="cart-item-info">
                    <div className="cart-item-name" style={{ cursor: 'pointer' }} onClick={() => {
                      setIsCartOpen(false);
                      const dummyFarm = initialFarms.find(f => f.id === item.id) || {
                        id: item.id,
                        name: item.name,
                        category: 'Vegetables',
                        farmer: 'Farmer from ' + item.farm,
                        location: 'Nashik, MH',
                        price: item.price,
                        unit: item.unit,
                        rating: 4.8,
                        reviews: 234,
                        img: item.img,
                        badge: 'FRESH TODAY',
                        organic: true
                      };
                      setSelectedProduct(dummyFarm);
                    }}>{item.name}</div>
                    <div className="cart-item-farm" style={{ margin: '2px 0 6px 0', fontSize: '12px', color: '#64748B' }}>
                      Origin: <span style={{ fontWeight: 700, color: '#334155' }}>{item.farm}</span> · {item.unit}
                    </div>
                    
                    <div className="cart-item-controls" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <button className="qty-btn" onClick={() => changeQty(item.id, -1)} style={{ cursor: 'pointer' }}>−</button>
                        <span className="qty-num">{item.qty}</span>
                        <button className="qty-btn" onClick={() => changeQty(item.id, 1)} style={{ cursor: 'pointer' }}>+</button>
                      </div>

                      {/* Remove Trash Bin */}
                      <button 
                        onClick={() => removeFromCart(item.id)} 
                        style={{ background: 'none', border: 'none', color: '#94A3B8', cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 4, outline: 'none' }}
                        title="Remove item"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    
                    {/* Delivery Estimate */}
                    <div style={{ fontSize: '10px', fontWeight: 700, color: 'var(--primary)', marginTop: 8 }}>
                      {deliveryEstimate}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between', paddingLeft: 8 }}>
                    <div style={{ fontSize: '14px', fontWeight: 800, color: '#0F172A' }}>
                      ₹{(item.price * item.qty).toFixed(0)}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {cart.length > 0 && (
          <>
            {/* Promo Codes & Price Breakdown */}
            <div style={{ padding: '16px 20px', borderTop: '1px solid #E2E8F0', background: '#F8FAFC' }}>
              <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
                <input 
                  type="text" 
                  style={{ flex: 1, border: '1px solid #CBD5E1', borderRadius: 10, padding: '8px 12px', fontSize: 13, background: '#fff', outline: 'none' }} 
                  placeholder="Enter Coupon (FARM20, FRESH10)" 
                  value={couponCode} 
                  onChange={(e) => setCouponCode(e.target.value)} 
                />
                <button 
                  style={{ background: 'var(--primary)', color: '#fff', border: 'none', padding: '8px 16px', borderRadius: 10, fontWeight: 700, fontSize: 13, cursor: 'pointer' }}
                  onClick={applyCoupon}
                >
                  Apply
                </button>
              </div>

              {appliedPromo && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--primary)', fontWeight: 700, marginBottom: 8 }}>
                  <span>Promo code applied ({appliedPromo})</span>
                  <span>-₹{discountSavings.toFixed(0)}</span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#64748B', marginBottom: 8 }}>
                <span>Basket Subtotal</span>
                <span style={{ fontWeight: 600, color: '#1E293B' }}>₹{cart.reduce((s, i) => s + i.price * i.qty, 0).toFixed(0)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#64748B', marginBottom: 8 }}>
                <span>Delivery Partner Fee</span>
                <span>
                  {cart.reduce((s, i) => s + i.price * i.qty, 0) >= 499 ? (
                    <span style={{ color: 'var(--green-accent)', fontWeight: 700 }}>FREE</span>
                  ) : (
                    <span style={{ fontWeight: 600, color: '#1E293B' }}>₹40</span>
                  )}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#64748B', marginBottom: 4 }}>
                <span>Platform Governance Fee</span>
                <span style={{ fontWeight: 600, color: '#1E293B' }}>₹5</span>
              </div>
              
              {discountSavings > 0 && (
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--green-accent)', fontWeight: 700, marginTop: 8, borderTop: '1px dashed #E2E8F0', paddingTop: 8 }}>
                  <span>Total Savings</span>
                  <span>-₹{discountSavings.toFixed(0)}</span>
                </div>
              )}
            </div>

            {/* Sticky checkout footer */}
            <div className="cart-footer" style={{ padding: '20px', background: '#fff' }}>
              <div className="cart-total" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <span className="cart-total-label" style={{ fontSize: 15, fontWeight: 800, color: '#475569' }}>Grand Total</span>
                <span className="cart-total-amount" style={{ fontSize: 20, fontWeight: 900, color: 'var(--primary)' }}>
                  ₹{(
                    cart.reduce((s, i) => s + i.price * i.qty, 0) +
                    (cart.reduce((s, i) => s + i.price * i.qty, 0) >= 499 ? 0 : 40) +
                    5 -
                    discountSavings
                  ).toFixed(0)}
                </span>
              </div>
              
              <button 
                className="btn-checkout" 
                onClick={() => {
                  setIsCartOpen(false);
                  if (!user) {
                    setOnboardingMode('signup');
                    setIsOnboardingOpen(true);
                    showToast('Please sign in or register to checkout');
                    return;
                  }
                  setIsCheckoutOpen(true);
                }}
              >
                Proceed to Checkout →
              </button>
            </div>
          </>
        )}
      </div>

      {/* Bulk Quote Modal */}
      {quoteVeg && (
        <div className="modal-overlay open" onClick={() => setQuoteVeg(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><ShoppingCart size={18} /> Request Bulk Quote</div>
              <button className="modal-close" onClick={() => setQuoteVeg(null)}>✕</button>
            </div>
            <div className="modal-veg-info">
              <div>
                <div className="modal-veg-name">{vegMeta[quoteVeg]?.name}</div>
                <div className="modal-veg-price">
                  Current wholesale: <strong>₹{mandiPrices[mandiCity][quoteVeg]?.toFixed(0)}/{vegMeta[quoteVeg]?.unit}</strong>
                </div>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="qtyInput">Quantity (kg)</label>
                <input
                  className="form-input"
                  type="number"
                  id="qtyInput"
                  min="50"
                  value={quoteQty}
                  onChange={(e) => setQuoteQty(e.target.value)}
                  placeholder="Min. 50 kg"
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="deliveryCity">Delivery City</label>
                <select
                  className="form-select"
                  id="deliveryCity"
                  value={quoteDeliveryCity}
                  onChange={(e) => setQuoteDeliveryCity(e.target.value)}
                >
                  {Object.keys(baseMandiPrices).map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label" htmlFor="buyerName">Your Name</label>
                <input
                  className="form-input"
                  type="text"
                  id="buyerName"
                  value={quoteBuyerName}
                  onChange={(e) => setQuoteBuyerName(e.target.value)}
                  placeholder="Full name"
                />
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="buyerPhone">Phone</label>
                <input
                  className="form-input"
                  type="tel"
                  id="buyerPhone"
                  value={quoteBuyerPhone}
                  onChange={(e) => setQuoteBuyerPhone(e.target.value)}
                  placeholder="+91 XXXXX XXXXX"
                />
              </div>
            </div>
            <div className="price-estimate">
              <div className="price-estimate-label">Estimated Total (at current mandi rate)</div>
              <div className="price-estimate-value">{getBulkQuoteEstimate()}</div>
            </div>
            <button className="btn-submit" onClick={submitBulkQuote}>Send Bulk Quote Request</button>
          </div>
        </div>
      )}

      {/* Vegetable Profile Overlay */}
      <AnimatePresence>
        {selectedProduct && (
          <VegetableProfile
            product={selectedProduct}
            allProducts={farmsList}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={(item) => addToCart(item.id, item.name, item.price, item.unit, item.img, item.farm, item.qty)}
            user={user}
            onRequireAuth={() => { setOnboardingMode('signup'); setIsOnboardingOpen(true); }}
            onStartChatWithFarmer={(id, name, farmName, img) => {
              setSelectedProduct(null);
              setActiveFarmerChat({ id, name, farmName, img });
            }}
          />
        )}
      </AnimatePresence>

      {/* Farm Profile Overlay */}
      <AnimatePresence>
        {selectedFarm && (
          <FarmProfile
            farm={selectedFarm}
            allFarms={detailedFarmsList}
            onClose={() => setSelectedFarm(null)}
            onSelectFarm={setSelectedFarm}
            onAddToCart={(item) => addToCart(item.id, item.name, item.price, item.unit, item.img, item.farm, item.qty)}
            user={user}
            onRequireAuth={() => { setOnboardingMode('signup'); setIsOnboardingOpen(true); }}
            onStartChatWithFarmer={(id, name, farmName, img) => {
              setSelectedFarm(null);
              setActiveFarmerChat({ id, name, farmName, img });
            }}
          />
        )}
      </AnimatePresence>

      {/* Onboarding & Registration Flow Modal */}
      <AnimatePresence>
        {isOnboardingOpen && (
          <OnboardingModal
            initialMode={onboardingMode}
            initialError={authModalError}
            onClose={() => setIsOnboardingOpen(false)}
            onSuccess={(loggedUser) => {
              localStorage.setItem('f2u_user', JSON.stringify(loggedUser));
              setUser(loggedUser);
              showToast(`Welcome, ${loggedUser.name}!`);
            }}
          />
        )}
      </AnimatePresence>
      {/* ── CHECKOUT MODAL (Blinkit / Zepto / Instamart Workflow) ── */}
      <AnimatePresence>
        {isCheckoutOpen && (
          <div className="modal-overlay open" onClick={() => setIsCheckoutOpen(false)}>
            <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 640, borderRadius: 24, padding: 32 }}>
              <div className="modal-header" style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: 16, marginBottom: 20 }}>
                <div className="modal-title" style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 18, fontWeight: 900 }}>
                  <ShoppingBag size={22} color="var(--primary)" /> Checkout & Delivery
                </div>
                <button className="modal-close" onClick={() => setIsCheckoutOpen(false)}>✕</button>
              </div>

              {/* Delivery Address Section */}
              <div style={{ background: '#F8FAFC', borderRadius: 16, padding: 20, marginBottom: 20, border: '1px solid #E2E8F0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, fontSize: 14, color: '#1E293B' }}>
                    <MapPin size={16} color="var(--primary)" /> Delivery Location
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    {(['Home', 'Work', 'Other'] as const).map(t => (
                      <button key={t} onClick={() => setCheckoutType(t)} style={{
                        border: 'none', padding: '4px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700, cursor: 'pointer',
                        background: checkoutType === t ? 'var(--primary)' : '#E2E8F0',
                        color: checkoutType === t ? '#fff' : '#64748B'
                      }}>{t}</button>
                    ))}
                  </div>
                </div>
                <textarea 
                  value={checkoutAddress} 
                  onChange={e => setCheckoutAddress(e.target.value)} 
                  rows={2} 
                  style={{ width: '100%', borderRadius: 10, border: '1px solid #CBD5E1', padding: '10px 12px', fontSize: 13, resize: 'none', background: '#fff', outline: 'none', boxSizing: 'border-box' }}
                />
              </div>

              {/* Delivery Speed Slot Selection */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 10 }}>Delivery Speed</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {[
                    { title: '⚡ Instant Express', time: '15-25 Mins', desc: 'Direct from nearest partner farm hub' },
                    { title: '🌅 Morning Slot', time: 'Tomorrow 7 AM - 10 AM', desc: 'Fresh morning harvest delivery' },
                  ].map(slot => (
                    <div 
                      key={slot.title}
                      onClick={() => setCheckoutSlot(slot.title)}
                      style={{
                        border: checkoutSlot === slot.title ? '2px solid var(--primary)' : '1px solid #E2E8F0',
                        background: checkoutSlot === slot.title ? '#FEF2F2' : '#fff',
                        borderRadius: 14, padding: 14, cursor: 'pointer', transition: 'all 0.2s'
                      }}
                    >
                      <div style={{ fontWeight: 800, fontSize: 13, color: '#0F172A', marginBottom: 4 }}>{slot.title}</div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary)' }}>{slot.time}</div>
                      <div style={{ fontSize: 10, color: '#64748B', marginTop: 4 }}>{slot.desc}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Grouped Order Items Preview */}
              <div style={{ marginBottom: 20, background: '#F8FAFC', borderRadius: 16, padding: 16, border: '1px solid #E2E8F0' }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 10 }}>Order Items ({cart.length})</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 120, overflowY: 'auto' }}>
                  {cart.map(item => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                      <span style={{ color: '#334155' }}><strong>{item.qty}x</strong> {item.name} <span style={{ fontSize: 11, color: '#94A3B8' }}>({item.farm})</span></span>
                      <strong style={{ color: '#0F172A' }}>₹{(item.price * item.qty).toFixed(0)}</strong>
                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Mode Options */}
              <div style={{ marginBottom: 24 }}>
                <label style={{ fontSize: 11, fontWeight: 800, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 10 }}>Payment Mode</label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[
                    'Cash / Pay on Delivery',
                    'UPI / QR Code',
                    'Credit / Debit Card',
                    'Net Banking / Wallet'
                  ].map(pm => (
                    <div 
                      key={pm}
                      onClick={() => setCheckoutPayment(pm)}
                      style={{
                        border: checkoutPayment === pm ? '2px solid var(--primary)' : '1px solid #E2E8F0',
                        background: checkoutPayment === pm ? '#FEF2F2' : '#fff',
                        borderRadius: 12, padding: '12px 14px', cursor: 'pointer', fontSize: 12, fontWeight: 700,
                        color: checkoutPayment === pm ? 'var(--primary)' : '#334155',
                        display: 'flex', alignItems: 'center', gap: 8
                      }}
                    >
                      <div style={{ width: 14, height: 14, borderRadius: '50%', border: checkoutPayment === pm ? '4px solid var(--primary)' : '2px solid #CBD5E1' }} />
                      {pm}
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: 12 }}>
                <button 
                  onClick={() => setIsCheckoutOpen(false)} 
                  style={{ flex: 1, border: '1px solid #CBD5E1', background: '#F1F5F9', color: '#475569', padding: '14px', borderRadius: 14, fontWeight: 700, fontSize: 14, cursor: 'pointer' }}
                >
                  Cancel
                </button>
                <button 
                  onClick={() => {
                    const orderId = `F2U-ORD-${Math.floor(10000 + Math.random() * 90000)}`;
                    const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
                    const grandTotal = subtotal + (subtotal >= 499 ? 0 : 40) + 5 - discountSavings;
                    
                    // 1. Deduct inventory & update stock status in Customer Storefront
                    setFarmsList(prev => prev.map(p => {
                      const cartMatch = cart.find(ci => ci.name.toLowerCase().includes(p.name.toLowerCase()) || p.name.toLowerCase().includes(ci.name.toLowerCase()));
                      if (cartMatch) {
                        const newStock = Math.max(0, (p.stock ?? 50) - cartMatch.qty);
                        return { ...p, stock: newStock, badge: newStock === 0 ? 'Out of Stock' : p.badge };
                      }
                      return p;
                    }));

                    setFarmerInventory(prev => prev.map(inv => {
                      const cartMatch = cart.find(ci => ci.name.toLowerCase().includes(inv.name.toLowerCase()) || inv.name.toLowerCase().includes(ci.name.toLowerCase()));
                      if (cartMatch) {
                        const newStock = Math.max(0, inv.stock - cartMatch.qty);
                        return { ...inv, stock: newStock };
                      }
                      return inv;
                    }));

                    // 2. Create and push new Order to Farmer Orders Ledger
                    const newFarmerOrder = {
                      id: orderId,
                      customer: user?.name || 'Vinay Customer',
                      items: cart.map(c => `${c.name} (${c.qty} ${c.unit})`).join(', '),
                      total: grandTotal,
                      date: 'Just Now',
                      status: 'New' as const,
                      shippingPartner: 'Express Delivery (15-25 Mins)'
                    };
                    setFarmerOrders(prev => [newFarmerOrder, ...prev]);

                    // 3. Set placed order to launch Zomato Live Tracking Modal
                    setPlacedOrder({
                      id: orderId,
                      items: [...cart],
                      total: grandTotal,
                      address: checkoutAddress,
                      slot: checkoutSlot,
                      paymentMethod: checkoutPayment,
                      date: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    });

                    setIsCheckoutOpen(false);
                    setCart([]);
                    localStorage.removeItem('f2u_cart');
                    showToast('🎉 Order Placed Successfully! Sent to Farmer Dashboard');
                  }}
                  style={{ flex: 2, background: 'var(--primary)', color: '#fff', border: 'none', padding: '14px', borderRadius: 14, fontWeight: 900, fontSize: 15, cursor: 'pointer', boxShadow: '0 4px 16px rgba(225, 29, 72, 0.3)' }}
                >
                  Place Order (₹{(
                    cart.reduce((s, i) => s + i.price * i.qty, 0) +
                    (cart.reduce((s, i) => s + i.price * i.qty, 0) >= 499 ? 0 : 40) +
                    5 -
                    discountSavings
                  ).toFixed(0)}) →
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* ── ZOMATO-STYLE LIVE ORDER TRACKING MODAL ── */}
      <AnimatePresence>
        {placedOrder && (
          <ZomatoOrderTrackingModal
            order={{
              ...placedOrder,
              status: farmerOrders.find(o => o.id === placedOrder.id)?.status || 'New'
            }}
            onClose={() => setPlacedOrder(null)}
          />
        )}
      </AnimatePresence>

      {/* Farmer Direct Chat Window */}
      <AnimatePresence>
        {activeFarmerChat && (
          <FarmerChatWindow
            farmerId={activeFarmerChat.id}
            farmerName={activeFarmerChat.name}
            farmName={activeFarmerChat.farmName}
            farmerImg={activeFarmerChat.img}
            onClose={() => setActiveFarmerChat(null)}
          />
        )}
      </AnimatePresence>

      {/* Customer Profile settings modal */}
      {isProfileModalOpen && user && (
        <CustomerProfileModal
          userName={user.name}
          onClose={() => setIsProfileModalOpen(false)}
        />
      )}
      {/* Recipe ingredients customizer modal */}
      <AnimatePresence>
        {selectedRecipeForModal && (
          <RecipeModal
            recipe={selectedRecipeForModal}
            onClose={() => setSelectedRecipeForModal(null)}
            onAddIngredients={(selectedIngs) => {
              setSelectedRecipeForModal(null);
              selectedIngs.forEach(ing => {
                addToCart(ing.id, ing.name, ing.price, ing.unit, ing.id === 104 ? './images/tomatoes.jpg' : ing.id === 105 ? './images/milk.jpg' : ing.id === 3 ? './images/strawberries.jpg' : './images/milk.jpg', ing.farm, 1);
              });
              showToast(`Added ${selectedIngs.length} recipe item(s) to basket!`);
            }}
          />
        )}
      </AnimatePresence>

      {/* Subscription box customizer modal */}
      <AnimatePresence>
        {selectedBoxForModal && (
          <SubscriptionBoxModal
            box={selectedBoxForModal}
            onClose={() => setSelectedBoxForModal(null)}
            onSubscribe={(customName, frequency, day) => {
              setSelectedBoxForModal(null);
              // Adding customized subscription pack directly to cart
              addToCart(selectedBoxForModal.id, customName, selectedBoxForModal.price, `subscription (${frequency} on ${day})`, selectedBoxForModal.img, 'Cooperative Farms Subscription', 1);
              showToast(`Subscribed: ${selectedBoxForModal.name} (${frequency})!`);
            }}
          />
        )}
      </AnimatePresence>
      {/* Toast Notification */}
      <div className={`toast ${toast.show ? 'show' : ''}`}>
        {toast.icon} {toast.msg}
      </div>

      {/* AI Chat Assistant */}
      <ChatWidget 
        callbacks={aiCallbacks} 
        activeTab={activeTab}
        selectedProduct={selectedProduct}
        selectedFarm={selectedFarm}
        cart={cart}
        user={user}
      />
    </div>
  );
}

