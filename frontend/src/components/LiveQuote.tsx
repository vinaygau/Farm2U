import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingDown, Clock, MessageSquare, Award } from 'lucide-react';

export default function LiveQuote() {
  const [bestBid, setBestBid] = useState(25.0);
  const [bidsReceived, setBidsReceived] = useState(12);
  const [timeLeft, setTimeLeft] = useState(59);
  const [winningSupplier, setWinningSupplier] = useState('Om Sai Farms, Local area');

  // Simulate real-time bidding ticks
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          // Reset countdown
          setBidsReceived(4);
          setBestBid(28.5);
          setWinningSupplier('Ganesh Agri Co.');
          return 59;
        }
        return prev - 1;
      });

      // Randomly update bids occasionally
      if (Math.random() > 0.6) {
        setBestBid((prev) => {
          const delta = (Math.random() - 0.7) * 0.4; // bias downwards
          const next = Math.max(22.2, prev + delta);
          return parseFloat(next.toFixed(1));
        });
        setBidsReceived((prev) => prev + 1);
        
        const suppliers = [
          'Om Sai Farms, Local area',
          'Krishna Organic Hub, Local area',
          'Balaji Agro Traders',
          'Vigneshwara Farmers Group',
          'Sahyadri Farms Producer Co.'
        ];
        setWinningSupplier(suppliers[Math.floor(Math.random() * suppliers.length)]);
      }
    }, 2000);

    return () => clearInterval(timer);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 100 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 60, damping: 15, delay: 0.8 }}
      className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[92%] max-w-4xl z-40 bg-cardDark/85 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl p-4 md:p-6"
    >
      {/* Background Glow */}
      <div className="absolute inset-0 bg-gradient-to-r from-primaryGreen/5 to-accentPink/5 rounded-2xl pointer-events-none" />

      <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        
        {/* Col 1: Header / Product Info */}
        <div className="lg:col-span-3 flex items-center justify-between lg:justify-start lg:flex-col lg:items-start gap-2 border-b lg:border-b-0 lg:border-r border-white/10 pb-4 lg:pb-0 lg:pr-6">
          <div>
            <div className="flex items-center gap-1.5 text-primaryGreen font-bold text-xs tracking-wider uppercase mb-1">
              <span className="w-2 h-2 rounded-full bg-primaryGreen animate-pulse" />
              Live Quote
            </div>
            <h4 className="text-white font-extrabold text-xl md:text-2xl">Tomato</h4>
          </div>
          <div className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-white font-semibold text-sm">
            500 kg
          </div>
        </div>

        {/* Col 2: Live Bids & Supplier Metrics */}
        <div className="lg:col-span-6 grid grid-cols-3 gap-2 md:gap-4 text-center">
          <div className="bg-white/5 border border-white/5 rounded-xl p-2.5">
            <span className="block text-[10px] md:text-xs text-textMuted font-medium uppercase mb-0.5">Current Best</span>
            <AnimatePresence mode="wait">
              <motion.span
                key={bestBid}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                className="text-lg md:text-xl font-black text-white"
              >
                ₹{bestBid.toFixed(1)}<span className="text-xs font-normal text-textMuted">/kg</span>
              </motion.span>
            </AnimatePresence>
          </div>

          <div className="bg-white/5 border border-white/5 rounded-xl p-2.5">
            <span className="block text-[10px] md:text-xs text-textMuted font-medium uppercase mb-0.5">Bids Received</span>
            <span className="text-lg md:text-xl font-black text-primaryGreen flex items-center justify-center gap-1">
              <MessageSquare className="w-4 h-4 text-primaryGreen/60" /> {bidsReceived}
            </span>
          </div>

          <div className="bg-white/5 border border-white/5 rounded-xl p-2.5">
            <span className="block text-[10px] md:text-xs text-textMuted font-medium uppercase mb-0.5">Winning Supplier</span>
            <span className="text-xs md:text-sm font-bold text-white block truncate mt-1 flex items-center justify-center gap-1">
              <Award className="w-3.5 h-3.5 text-accentOrange shrink-0" />
              {winningSupplier.split(',')[0]}
            </span>
          </div>
        </div>

        {/* Col 3: Timer & AI Prediction */}
        <div className="lg:col-span-3 flex flex-col gap-2">
          {/* Progress bar countdown */}
          <div className="bg-white/5 border border-white/5 rounded-xl p-3 flex flex-col gap-1.5 justify-between">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-textMuted flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-textMuted/60" /> Bidding closes
              </span>
              <span className="text-accentPink">{timeLeft}s</span>
            </div>
            <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
              <motion.div 
                className="bg-gradient-to-r from-primaryGreen to-accentPink h-full"
                animate={{ width: `${(timeLeft / 59) * 100}%` }}
                transition={{ duration: 1, ease: 'linear' }}
              />
            </div>
          </div>

          {/* AI price predictor alert */}
          <div className="flex items-center gap-2 bg-accentOrange/10 border border-accentOrange/20 rounded-xl px-3 py-2 text-[10px] md:text-xs text-accentOrange font-medium">
            <TrendingDown className="w-4 h-4 shrink-0 animate-bounce" />
            <span>AI predicts prices drop 4% tomorrow</span>
          </div>
        </div>

      </div>
    </motion.div>
  );
}
