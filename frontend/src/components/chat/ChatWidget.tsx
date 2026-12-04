import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Send, 
  Minus, 
  X, 
  Sparkles, 
  Bot, 
  Paperclip,
  Mic,
  MicOff,
  Square,
  MessageSquare,
  Globe,
  Radio,
  ShoppingCart,
  UserCheck,
  Star,
  CheckCircle,
  ArrowRight
} from 'lucide-react';
import { AI_API_BASE, sendChatMessage } from './aiAgent';
import type { ChatMessage } from './aiAgent';
import './ChatWidget.css';

interface ChatWidgetProps {
  callbacks: {
    trackOrder: (id: string) => string;
    cancelOrder: (id: string) => string;
    recommendProducts: (cat?: string, query?: string) => string;
    getMandiPrices: (city: string, veg?: string) => string;
    addToCart: (id: number, qty: number) => string;
    handoffToFarmer: (farmerId: number) => string;
  };
  activeTab?: string;
  selectedProduct?: any;
  selectedFarm?: any;
  cart?: any[];
  user?: any;
}

// Database Mock Catalog for Rich Cards
const RICH_CATALOG = [
  { id: 1, name: 'Fresh Organic Tomatoes', price: 40, unit: 'kg', farmer: 'Demo Grower', farmerId: 3, rating: 4.8, organic: true, img: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400', location: 'Local area' },
  { id: 2, name: 'Red Onions', price: 35, unit: 'kg', farmer: 'Demo Shetti', farmerId: 1, rating: 4.6, organic: false, img: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cf?w=400', location: 'Local area' },
  { id: 3, name: 'Local area Strawberries', price: 180, unit: 'box', farmer: 'Demo Hill Orchard', farmerId: 5, rating: 4.9, organic: true, img: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=400', location: 'Local area' },
  { id: 4, name: 'A2 Gir Cow Milk', price: 75, unit: 'liter', farmer: 'Gir Gaushala', farmerId: 4, rating: 5.0, organic: true, img: 'https://images.unsplash.com/photo--b2692b85b150?w=400', location: 'Gujarat' },
  { id: 5, name: 'Fresh Farm Eggs (Pack of 12)', price: 90, unit: 'pack', farmer: 'Demo Poultry', farmerId: 2, rating: 4.7, organic: true, img: 'https://images.unsplash.com/photo-1516448620398-c5f44bf9f441?w=400', location: 'Local area, MH' }
];

const RICH_FARMERS = [
  { id: 3, name: 'Demo Grower', farm: 'Demo Organic Farm', location: 'Local area, Maharashtra', practices: ['100% Organic', 'Zero Chemical', 'Solar Powered'], rating: 4.8, img: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=400' },
  { id: 5, name: 'Demo Hill Orchard', farm: 'Demo Fruit Orchards', location: 'Local area', practices: ['Drip Irrigation', 'Eco Friendly'], rating: 4.9, img: 'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=400' },
  { id: 2, name: 'Demo Poultry', farm: 'Demo Free-Range Farms', location: 'Local area, MH', practices: ['Free-Range', 'Natural Feed'], rating: 4.7, img: 'https://images.unsplash.com/photo-1589923188900-85dae523342b?w=400' }
];

export default function ChatWidget({ 
  callbacks,
  activeTab = 'shop',
  selectedProduct,
  selectedFarm,
  cart = [],
  user
}: ChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      parts: [{ text: 'Namaste! Welcome to Farm2U. I am your AI assistant. How can I help you today?' }]
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Attachment & Voice Engine States
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  
  // Voice Session Lifecycle States: 'idle' | 'listening' | 'processing' | 'speaking' | 'ended'
  const [voiceStatus, setVoiceStatus] = useState<'idle' | 'listening' | 'processing' | 'speaking' | 'ended'>('idle');
  const [liveTranscript, setLiveTranscript] = useState('');
  const [selectedLang, setSelectedLang] = useState('en-IN');
  const [isMuted, setIsMuted] = useState(false);
  const isContinuousMode = false;

  // Hardware & Network Abort References
  const isVoiceActiveRef = useRef(false);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const silenceTimerRef = useRef<any>(null);

  // Preload SpeechSynthesis Voices
  useEffect(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  // Session Context payload
  const sessionContext = {
    activeTab,
    viewingProduct: selectedProduct ? { name: selectedProduct.name, price: selectedProduct.price, unit: selectedProduct.unit, farmer: selectedProduct.farmer, rating: selectedProduct.rating } : null,
    viewingFarm: selectedFarm ? { name: selectedFarm.name, farmer: selectedFarm.farmer, location: selectedFarm.location, practices: selectedFarm.practices } : null,
    cart: cart.map(i => ({ name: i.name, qty: i.qty, price: i.price })),
    user: user ? { name: user.name, email: user.email } : null
  };

  // Full Voice Session Destruction & Hardware Microphone Release
  const destroyVoiceSession = (nextStatus: 'idle' | 'ended' = 'ended') => {
    isVoiceActiveRef.current = false;
    setVoiceStatus(nextStatus);
    setLiveTranscript('');

    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.ondataavailable = null;
      mediaRecorderRef.current.onstop = null;
      try { mediaRecorderRef.current.stop(); } catch (e) {}
    }
    mediaRecorderRef.current = null;
    audioChunksRef.current = [];

    // 1. Release Hardware Microphone Stream Tracks
    if (mediaStreamRef.current) {
      try {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      } catch (e) {
        console.error("Error stopping media tracks:", e);
      }
      mediaStreamRef.current = null;
    }

    // 2. Abort Speech Recognition
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch (e) {}
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }

    // 3. Cancel Speech Synthesis Audio Output
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    // 4. Cancel Pending AI Network Request
    if (abortControllerRef.current) {
      try { abortControllerRef.current.abort(); } catch (e) {}
      abortControllerRef.current = null;
    }

    // 5. Clear Timers
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  };

  // Keydown (Esc key) & Tab Blur Listeners
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        destroyVoiceSession('ended');
        setIsOpen(false);
      }
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        destroyVoiceSession('ended');
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', () => destroyVoiceSession('ended'));

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Auto-scroll messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, liveTranscript]);

  // Handle auto-growing textarea height
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight - 12}px`;
    }
  }, [input]);

  // Initialize Speech Recognition on Mount
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = selectedLang;

      rec.onstart = () => {
        if (isVoiceActiveRef.current) {
          setVoiceStatus('listening');
        }
      };

      rec.onresult = (event: any) => {
        if (!isVoiceActiveRef.current) return;

        let interim = '';
        let final = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            final += event.results[i][0].transcript;
          } else {
            interim += event.results[i][0].transcript;
          }
        }
        const currentText = (final || interim).trim();
        setLiveTranscript(currentText);

        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

        if (currentText.length > 2) {
          silenceTimerRef.current = setTimeout(() => {
            if (currentText.trim() && isVoiceActiveRef.current) {
              handleVoiceSubmit(currentText.trim());
              setLiveTranscript('');
            }
          }, 1500);
        }
      };

      rec.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        if (event.error !== 'no-speech' && isVoiceActiveRef.current) {
          setVoiceStatus('idle');
        }
      };

      rec.onend = () => {
        if (isVoiceActiveRef.current && !isMuted && isContinuousMode) {
          try { rec.start(); } catch (e) {}
        }
        // NOTE: We do NOT destroy voice session on rec.onend while processing or speaking!
      };

      recognitionRef.current = rec;
    }
  }, [selectedLang, isMuted]);

  // Request Microphone MediaStream Hardware
  const requestMicHardware = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      return true;
    } catch (err) {
      console.error("Microphone hardware access denied:", err);
      alert("Microphone permission was denied. Please allow microphone access in your browser settings.");
      return false;
    }
  };

  // Speak with the browser when available, otherwise use the local Windows TTS endpoint.
  const speakResponse = async (text: string) => {
    isVoiceActiveRef.current = true;
    setVoiceStatus('speaking');

    if ('speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined') {
      window.speechSynthesis.cancel();
      const cleanText = text;
      const utterance = new SpeechSynthesisUtterance(cleanText);
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        const match = voices.find(v => v.lang === selectedLang || v.lang.startsWith(selectedLang.split('-')[0])) || voices[0];
        if (match) utterance.voice = match;
      }
      utterance.lang = selectedLang;
      utterance.rate = 1.0;
      utterance.pitch = 1.0;
      utterance.onend = () => { isVoiceActiveRef.current = false; setVoiceStatus('idle'); };
      utterance.onerror = () => { isVoiceActiveRef.current = false; setVoiceStatus('idle'); };
      window.speechSynthesis.speak(utterance);
      return;
    }

    try {
      if (!AI_API_BASE) throw new Error('Spoken replies are not available in this browser. Try Chrome or Edge with speech enabled.');
      const form = new FormData();
      form.append('text', text);
      form.append('language', selectedLang);
      const response = await fetch(AI_API_BASE + '/text-to-speech', { method: 'POST', body: form });
      if (!response.ok) {
        const payload = await response.json().catch(() => ({}));
        throw new Error(payload.detail || 'Speech synthesis failed.');
      }
      const audioUrl = URL.createObjectURL(await response.blob());
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      audio.onended = () => {
        URL.revokeObjectURL(audioUrl);
        setVoiceStatus('idle');
      };
      audio.onerror = () => {
        URL.revokeObjectURL(audioUrl);
        setVoiceStatus('idle');
      };
      await audio.play();
    } catch (error) {
      console.error('Local speech synthesis failed:', error);
      setVoiceStatus('idle');
      setMessages(prev => [...prev, {
        role: 'model',
        parts: [{ text: 'I could not play the spoken reply. The text response is still available above.' }]
      }]);
    }
  };

  const startListening = async () => {
    destroyVoiceSession('idle');
    isVoiceActiveRef.current = true;

    // Native browser recognition owns the microphone on Android. Opening a
    // getUserMedia stream first can lock the device and prevent recognition.
    if (recognitionRef.current) {
      try {
        recognitionRef.current.lang = selectedLang;
        recognitionRef.current.start();
        setVoiceStatus('listening');
      } catch (error) {
        console.error('Speech recognition could not start:', error);
        setVoiceStatus('idle');
      }
      return;
    }

    const hasMic = await requestMicHardware();
    if (!hasMic || !mediaStreamRef.current) return;

    if (!AI_API_BASE) {
      destroyVoiceSession('idle');
      alert('Voice input is not supported by this browser, and no hosted speech service is configured. Try Chrome on Android or use the text assistant.');
      return;
    }

    if (typeof MediaRecorder === 'undefined') {
      destroyVoiceSession('idle');
      alert('Audio recording is not supported in this browser. Try the text assistant or a current version of Edge or Chrome.');
      return;
    }

    try {
      const mimeType = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus']
        .find(type => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(mediaStreamRef.current, mimeType ? { mimeType } : undefined);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      recorder.ondataavailable = event => {
        if (event.data.size > 0) audioChunksRef.current.push(event.data);
      };
      recorder.onstop = async () => {
        const blob = new Blob(audioChunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        audioChunksRef.current = [];
        mediaRecorderRef.current = null;
        try {
          if (blob.size < 1000) throw new Error('Recording was too short. Hold the mic and speak, then tap it again.');
          const extension = blob.type.includes('ogg') ? 'ogg' : 'webm';
          const form = new FormData();
          form.append('file', new File([blob], 'farm2u-recording.' + extension, { type: blob.type }));
          form.append('language', selectedLang);
          const response = await fetch(AI_API_BASE + '/speech-to-text', { method: 'POST', body: form });
          const payload = await response.json().catch(() => ({}));
          if (!response.ok) throw new Error(payload.detail || 'Speech recognition failed.');
          const transcription = String(payload.transcription || '').trim();
          if (!transcription) throw new Error('No speech was detected. Try again.');
          setLiveTranscript(transcription);
          await handleSend(transcription);
        } catch (error: any) {
          console.error('Local speech recognition failed:', error);
          setMessages(prev => [...prev, {
            role: 'model',
            parts: [{ text: error.message || 'Speech recognition failed. Please try again.' }]
          }]);
          setVoiceStatus('idle');
        } finally {
          mediaStreamRef.current?.getTracks().forEach(track => track.stop());
          mediaStreamRef.current = null;
          isVoiceActiveRef.current = false;
        }
      };
      recorder.start();
      setVoiceStatus('listening');
      setLiveTranscript('Recording… tap the mic again when you finish speaking.');
    } catch (error: any) {
      console.error('Audio recording could not start:', error);
      destroyVoiceSession('idle');
      alert(error.message || 'Audio recording could not start.');
    }
  };

  const handleMicToggle = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      setVoiceStatus('processing');
      setLiveTranscript('Transcribing your recording…');
      mediaRecorderRef.current.stop();
      return;
    }
    if (voiceStatus === 'listening' || voiceStatus === 'speaking' || isVoiceActiveRef.current) {
      destroyVoiceSession('idle');
    } else {
      void startListening();
    }
  };

  const toggleVoiceMode = () => {
    if (!isVoiceMode) {
      setIsVoiceMode(true);
      startListening();
    } else {
      setIsVoiceMode(false);
      destroyVoiceSession('idle');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const file = files[0];
      const allowedExtensions = ['.png', '.jpg', '.jpeg', '.webp', '.pdf', '.docx', '.csv', '.txt'];
      const fileExtension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
      
      if (!allowedExtensions.includes(fileExtension)) {
        alert("Unsupported file format! Supported types: Images (PNG/JPG/WEBP), PDF, DOCX, CSV, and TXT.");
        return;
      }

      setAttachedFile(file);
      if (file.type.startsWith('image/')) {
        setFilePreview(URL.createObjectURL(file));
      } else {
        setFilePreview(null);
      }
    }
  };

  const handleRemoveFile = () => {
    setAttachedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSend = async (userTextParam?: string) => {
    const textToSend = userTextParam || input.trim();
    if ((!textToSend && !attachedFile) || isLoading) return;

    setInput('');
    setLiveTranscript('');
    setIsLoading(true);
    setVoiceStatus('processing');

    const displaySuffix = attachedFile ? ` [Attached: ${attachedFile.name}]` : '';
    const userMsgObj: ChatMessage = { role: 'user', parts: [{ text: textToSend + displaySuffix }] };
    setMessages(prev => [...prev, userMsgObj]);

    const activeFile = attachedFile;
    handleRemoveFile();

    abortControllerRef.current = new AbortController();

    try {
      const updatedHistory = await sendChatMessage(
        messages,
        textToSend,
        callbacks,
        activeFile,
        sessionContext,
        abortControllerRef.current.signal
      );
      
      setMessages(updatedHistory);
      
      const lastMsg = updatedHistory[updatedHistory.length - 1];
      const replyText = lastMsg?.parts?.find(p => p.text)?.text || '';
      
      // Speak AI response out loud if Voice Mode is active
      if (isVoiceMode || isVoiceActiveRef.current) {
        await speakResponse(replyText);
      } else {
        setVoiceStatus('idle');
      }
    } catch (err: any) {
      if (err.name === 'AbortError') {
        console.log("Fetch request aborted cleanly.");
        return;
      }
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          role: 'model',
          parts: [{ text: err.message || err }]
        }
      ]);
      setVoiceStatus('idle');
    } finally {
      setIsLoading(false);
      abortControllerRef.current = null;
    }
  };

  const handleVoiceSubmit = (text: string) => {
    if (recognitionRef.current) {
      try { recognitionRef.current.stop(); } catch (e) {}
    }
    if (mediaRecorderRef.current?.state === 'recording') {
      try { mediaRecorderRef.current.stop(); } catch (e) {}
    }
    void handleSend(text);
  };

  const handleKeyDownTextarea = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Context-aware prompt suggestions
  const getContextSuggestions = () => {
    if (selectedProduct) {
      return [
        `Are these ${selectedProduct.name} organic?`,
        `Who is the farmer for ${selectedProduct.name}?`,
        `Add 2 ${selectedProduct.name} to cart`,
      ];
    }
    if (selectedFarm) {
      return [
        `Tell me about ${selectedFarm.name}`,
        `What farming practices do they use?`,
        `Show products from ${selectedFarm.farmer}`,
      ];
    }
    if (cart.length > 0) {
      return [
        `What items are in my cart?`,
        `How much is my total cart bill?`,
        `Help me checkout my order`,
      ];
    }
    return [
      'What vegetables are available today?',
      'Track my order #1001',
      'Show Mandi prices in Local area',
      'Suggest fresh fruits for salad'
    ];
  };

  // Detect and render Rich Cards
  const renderRichCardAddons = (text: string) => {
    const lower = text.toLowerCase();
    const matchedProducts = RICH_CATALOG.filter(p => lower.includes(p.name.toLowerCase()) || lower.includes(p.name.split(' ')[1]?.toLowerCase() || 'xyz'));
    const matchedFarmers = RICH_FARMERS.filter(f => lower.includes(f.name.toLowerCase()) || lower.includes(f.farm.toLowerCase()));
    const isCartMention = lower.includes('cart') || lower.includes('basket') || lower.includes('checkout');

    return (
      <div className="rich-card-wrapper">
        {matchedProducts.length > 0 && (
          <div className="rich-cards-scroll">
            {matchedProducts.map(prod => (
              <motion.div key={prod.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="rich-product-card">
                <img src={prod.img} alt={prod.name} className="rich-card-img" />
                <div className="rich-card-body">
                  <div className="rich-card-header">
                    <span className="rich-card-title">{prod.name}</span>
                    {prod.organic && <span className="organic-tag"><CheckCircle size={10} /> Organic</span>}
                  </div>
                  <div className="rich-card-meta">
                    <span className="rich-card-price">₹{prod.price} <small>/{prod.unit}</small></span>
                    <span className="rich-card-rating"><Star size={11} color="#f59e0b" fill="#f59e0b" /> {prod.rating}</span>
                  </div>
                  <div className="rich-card-farmer">Farmer: <strong>{prod.farmer}</strong> ({prod.location})</div>
                  <button 
                    onClick={() => {
                      callbacks.addToCart(prod.id, 1);
                      setMessages(prev => [...prev, { role: 'model', parts: [{ text: `Added 1 ${prod.name} (₹${prod.price}) to your cart!` }] }]);
                    }}
                    className="rich-card-btn"
                  >
                    <ShoppingCart size={13} /> Add to Basket
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {matchedFarmers.length > 0 && (
          <div className="rich-cards-scroll">
            {matchedFarmers.map(farmer => (
              <motion.div key={farmer.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="rich-farmer-card">
                <img src={farmer.img} alt={farmer.name} className="rich-farmer-img" />
                <div className="rich-farmer-body">
                  <div className="rich-farmer-name">{farmer.name}</div>
                  <div className="rich-farmer-sub">{farmer.farm} • {farmer.location}</div>
                  <div className="rich-farmer-badges">
                    {farmer.practices.map((p, idx) => <span key={idx} className="farmer-badge">{p}</span>)}
                  </div>
                  <button 
                    onClick={() => callbacks.handoffToFarmer(farmer.id)}
                    className="rich-farmer-btn"
                  >
                    <UserCheck size={13} /> View Farm Profile
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {isCartMention && cart.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="rich-cart-card">
            <div className="rich-cart-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><ShoppingCart size={14} /> Current Shopping Cart ({cart.length} item{cart.length > 1 ? 's' : ''})</div>
            <div className="rich-cart-list">
              {cart.map((item, idx) => (
                <div key={idx} className="rich-cart-item">
                  <span>{item.name} <small>x{item.qty}</small></span>
                  <strong>₹{item.price * item.qty}</strong>
                </div>
              ))}
            </div>
            <div className="rich-cart-total">
              <span>Total Bill:</span>
              <strong>₹{cart.reduce((acc, curr) => acc + (curr.price * curr.qty), 0)}</strong>
            </div>
            <button 
              onClick={() => callbacks.recommendProducts('checkout', '')}
              className="rich-cart-btn"
            >
              Proceed to Checkout <ArrowRight size={14} />
            </button>
          </motion.div>
        )}
      </div>
    );
  };

  // Markdown Parser
  const renderMessageText = (parts: any[]) => {
    const textPart = parts.find(p => p.text);
    if (!textPart) return null;

    const text = textPart.text;
    
    if (text.includes('|') && text.includes('\n')) {
      const lines = text.split('\n').map((l: string) => l.trim()).filter((l: string) => l !== '');
      const rows = lines.map((line: string) => {
        return line.split('|').map((cell: string) => cell.trim()).filter((cell: string, idx: number, arr: string[]) => {
          if (idx === 0 && cell === '') return false;
          if (idx === arr.length - 1 && cell === '') return false;
          return true;
        });
      });

      const tableRows = rows.filter((row: string[]) => row.length > 0 && !row.every((cell: string) => cell.includes('-') && cell.length > 0));
      
      if (tableRows.length > 1) {
        const headers = tableRows[0];
        const body = tableRows.slice(1);
        
        return (
          <div className="table-responsive" style={{ overflowX: 'auto', width: '100%', margin: '12px 0' }}>
            <table>
              <thead>
                <tr>
                  {headers.map((h: string, idx: number) => <th key={idx}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {body.map((row: string[], rIdx: number) => (
                  <tr key={rIdx}>
                    {row.map((cell: string, cIdx: number) => <td key={cIdx}>{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
    }

    let html = text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/`(.*?)`/g, '<code>$1</code>');
    html = html.replace(/^\s*-\s+(.*?)$/gm, '• $1');
    html = html.replace(/\n/g, '<br />');
    
    return (
      <>
        <span dangerouslySetInnerHTML={{ __html: html }} />
        {renderRichCardAddons(text)}
      </>
    );
  };

  return (
    <>
      {/* Hidden file input */}
      <input 
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        style={{ display: 'none' }}
        accept=".png,.jpg,.jpeg,.webp,.pdf,.docx,.csv,.txt"
      />

      {/* LEFT SIDE FLOATING BUTTON: Text AI Assistant */}
      <motion.button
        onClick={() => {
          if (isOpen && !isVoiceMode) {
            destroyVoiceSession('ended');
            setIsOpen(false);
          } else {
            setIsOpen(true);
            setIsVoiceMode(false);
            destroyVoiceSession('idle');
          }
        }}
        className="fth-chat-fab left-fab"
        title="Open Farm2U Text AI"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.92 }}
      >
        <Sparkles size={24} />
        <span className="fth-chat-fab-pulse"></span>
      </motion.button>

      {/* RIGHT SIDE FLOATING BUTTON: ChatGPT Voice Mode Assistant */}
      <motion.button
        onClick={() => {
          if (isOpen && isVoiceMode) {
            destroyVoiceSession('ended');
            setIsOpen(false);
          } else {
            setIsOpen(true);
            setIsVoiceMode(true);
            startListening();
          }
        }}
        className="fth-chat-fab right-voice-fab"
        title="Start ChatGPT Live Voice Assistant"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.92 }}
      >
        <Mic size={24} />
        <span className="fth-chat-fab-pulse voice-pulse"></span>
      </motion.button>

      {/* Main Container */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 40, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className={`fth-chat-container ${isVoiceMode ? 'voice-container-mode' : 'text-container-mode'}`}
          >
            {/* Header */}
            <div className="fth-chat-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="fth-chat-avatar">
                  <Bot size={22} color="white" />
                </div>
                <div>
                  <div className="ai-chat-title">
                    {isVoiceMode ? 'ChatGPT Voice Mode' : 'Farm2U Text AI'}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                    <span className="online-dot"></span>
                    <span className="ai-chat-subtitle">
                      {isVoiceMode ? 'Live Realtime Voice AI' : 'Context-Aware Assistant'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="fth-chat-header-actions">
                {/* Voice Mode Toggle Button */}
                <button 
                  onClick={toggleVoiceMode}
                  className={`fth-chat-header-btn ${isVoiceMode ? 'active-voice' : ''}`}
                  title={isVoiceMode ? "Switch to Text Chat" : "Switch to ChatGPT Voice Mode"}
                >
                  <Radio size={16} />
                </button>

                <button 
                  onClick={() => { destroyVoiceSession('ended'); setIsOpen(false); }} 
                  className="fth-chat-header-btn"
                  title="Minimize (Esc)"
                >
                  <Minus size={16} />
                </button>
                <button 
                  onClick={() => { destroyVoiceSession('ended'); setIsOpen(false); }} 
                  className="fth-chat-header-btn"
                  title="Close Assistant (Esc)"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* FULLSCREEN CHATGPT VOICE MODE OVERLAY */}
            {isVoiceMode ? (
              <div className="voice-mode-overlay chatgpt-style">
                {/* Top Model Badge & Language Bar */}
                <div className="chatgpt-voice-header">
                  <div className="chatgpt-model-badge">
                    <span className="chatgpt-dot"></span>
                    <span>Qwen 2.5 Voice AI</span>
                  </div>

                  <div className="lang-picker-pill">
                    <Globe size={13} />
                    <select 
                      value={selectedLang} 
                      onChange={e => setSelectedLang(e.target.value)}
                      className="lang-select"
                    >
                      <option value="en-IN">English (India)</option>
                      <option value="hi-IN">Hindi (हिंदी)</option>
                      <option value="kn-IN">Kannada (ಕನ್ನಡ)</option>
                      <option value="ta-IN">Tamil (தமிழ்)</option>
                      <option value="mr-IN">Marathi (ಮರಾಠಿ)</option>
                    </select>
                  </div>
                </div>

                {/* ChatGPT Dynamic 3D Pulsing Fluid Sphere / Orb Visualizer */}
                <div className="chatgpt-orb-container">
                  <div className={`chatgpt-fluid-orb ${voiceStatus}`}>
                    <div className="orb-ring ring-3"></div>
                    <div className="orb-ring ring-2"></div>
                    <div className="orb-ring ring-1"></div>
                    <div className="orb-core">
                      <div className="orb-glow-inner"></div>
                    </div>
                  </div>

                  <div className="chatgpt-status-text">
                    {voiceStatus === 'listening' && 'Listening... Speak naturally'}
                    {voiceStatus === 'processing' && 'Thinking & Retrieving Farm Data...'}
                    {voiceStatus === 'speaking' && 'Speaking response out loud...'}
                    {voiceStatus === 'idle' && 'Tap Orb to start talking'}
                    {voiceStatus === 'ended' && 'Conversation Ended • Tap mic to start'}
                  </div>

                  {/* Realtime Interim Subtitle Pill */}
                  {liveTranscript && (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="chatgpt-subtitle-pill"
                    >
                      "{liveTranscript}"
                    </motion.div>
                  )}
                </div>

                {/* Quick Prompts Carousel */}
                <div className="voice-mode-prompts">
                  <div className="prompts-scroll">
                    {getContextSuggestions().map((sug, i) => (
                      <button key={i} onClick={() => handleVoiceSubmit(sug)} className="voice-prompt-chip">
                        {sug}
                      </button>
                    ))}
                  </div>
                </div>

                {/* ChatGPT Floating Pill Glass Control Bar */}
                <div className="chatgpt-controls-bar">
                  <button 
                    onClick={() => setIsMuted(!isMuted)} 
                    className={`chatgpt-ctrl-btn ${isMuted ? 'muted' : ''}`}
                    title={isMuted ? "Unmute Mic" : "Mute Mic"}
                  >
                    {isMuted ? <MicOff size={18} /> : <Mic size={18} />}
                  </button>

                  {/* Main Center Microphone Sphere Trigger */}
                  <button 
                    onClick={handleMicToggle} 
                    className={`chatgpt-orb-btn ${voiceStatus === 'speaking' ? 'stop' : 'mic'} ${voiceStatus === 'listening' ? 'active' : ''}`}
                    title={voiceStatus === 'listening' || voiceStatus === 'speaking' ? "Stop Speaking & Mic (Esc)" : "Tap Orb to Speak"}
                  >
                    {voiceStatus === 'speaking' ? <Square size={20} /> : <Mic size={26} />}
                  </button>

                  <button 
                    onClick={() => {
                      setIsVoiceMode(false);
                      destroyVoiceSession('idle');
                    }} 
                    className="chatgpt-ctrl-btn" 
                    title="Switch to Text Mode"
                  >
                    <MessageSquare size={18} />
                  </button>
                </div>
              </div>
            ) : (
              /* TEXT CHAT WINDOW MODE */
              <>
                {/* Messages Feed */}
                <div className="fth-chat-messages">
                  {messages.map((msg, index) => (
                    <div key={index} className={`fth-chat-msg-row ${msg.role === 'user' ? 'user' : 'bot'}`}>
                      {msg.role === 'model' && (
                        <div className="msg-bot-avatar">
                          <Bot size={14} color="white" />
                        </div>
                      )}
                      <div className={`fth-chat-msg-bubble ${msg.role === 'user' ? 'user' : 'bot'}`}>
                        {renderMessageText(msg.parts)}
                      </div>
                    </div>
                  ))}

                  {/* Loading Typing Animation */}
                  {isLoading && (
                    <div className="fth-chat-msg-row bot">
                      <div className="msg-bot-avatar">
                        <Bot size={14} color="white" />
                      </div>
                      <div className="fth-chat-msg-bubble bot typing-bubble">
                        <span className="dot"></span>
                        <span className="dot"></span>
                        <span className="dot"></span>
                      </div>
                    </div>
                  )}

                  <div ref={messagesEndRef} />
                </div>

                {/* Context-Aware Quick Suggestions */}
                <div className="fth-chat-suggestions">
                  <div className="suggestions-scroll">
                    {getContextSuggestions().map((text, idx) => (
                      <button 
                        key={idx} 
                        onClick={() => handleSend(text)} 
                        className="suggestion-chip"
                        disabled={isLoading}
                      >
                        {text}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Pre-send File Attachment Preview */}
                {attachedFile && (
                  <div className="file-preview-bar">
                    {filePreview ? (
                      <img src={filePreview} alt="Preview" className="preview-thumbnail" />
                    ) : (
                      <Paperclip size={18} className="preview-doc-icon" />
                    )}
                    <span className="preview-filename">{attachedFile.name}</span>
                    <button onClick={handleRemoveFile} className="remove-file-btn">
                      <X size={14} />
                    </button>
                  </div>
                )}

                {/* Input Area */}
                <form onSubmit={e => { e.preventDefault(); handleSend(); }} className="fth-chat-input-area">
                  <button 
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="input-tool-btn"
                    title="Attach image, PDF, or document"
                    disabled={isLoading}
                  >
                    <Paperclip size={18} />
                  </button>

                  <textarea
                    ref={textareaRef}
                    rows={1}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDownTextarea}
                    placeholder="Ask about crops, orders, or Mandi..."
                    className="fth-chat-textarea"
                    disabled={isLoading}
                  />

                  {/* Mic Button to trigger ChatGPT Live Voice Mode */}
                  <button
                    type="button"
                    onClick={toggleVoiceMode}
                    className="input-tool-btn mic-trigger-btn"
                    title="Switch to ChatGPT Live Voice Mode"
                    disabled={isLoading}
                  >
                    <Mic size={18} />
                  </button>

                  {/* Send Button */}
                  <button
                    type="submit"
                    disabled={(!input.trim() && !attachedFile) || isLoading}
                    className="fth-chat-send-btn"
                    title="Send Message"
                  >
                    <Send size={16} />
                  </button>
                </form>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}


