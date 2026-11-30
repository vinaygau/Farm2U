import { motion } from 'framer-motion';
import { Phone, ArrowRight, Zap } from 'lucide-react';
import Stats from './Stats';

interface HeroProps {
  onRequestQuote: () => void;
}

export default function Hero({ onRequestQuote }: HeroProps) {
  return (
    <section className="relative min-h-screen bg-bgDark pt-32 pb-24 px-4 sm:px-6 lg:px-8 overflow-hidden flex flex-col justify-center">
      
      {/* Background Gradients & Glows */}
      <div className="absolute inset-0 z-0 bg-gradient-to-b from-[#031B0F] via-[#020e08] to-bgDark" />
      
      {/* Grid Overlay */}
      <div className="absolute inset-0 z-0 opacity-15 bg-grid-pattern bg-[size:30px_30px]" />

      {/* Radial Gradient Glow (Right Side) */}
      <div className="absolute right-0 top-1/4 w-[600px] h-[600px] rounded-full bg-primaryGreen/10 blur-[120px] pointer-events-none z-0" />
      <div className="absolute left-[-10%] top-[40%] w-[400px] h-[400px] rounded-full bg-accentPink/5 blur-[100px] pointer-events-none z-0" />

      {/* Floating Animated Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full bg-primaryGreen/20 blur-md"
            style={{
              width: Math.random() * 40 + 20,
              height: Math.random() * 40 + 20,
              top: `${Math.random() * 80 + 10}%`,
              left: `${Math.random() * 80 + 10}%`,
            }}
            animate={{
              y: [0, -30, 0],
              x: [0, 15, 0],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: Math.random() * 5 + 5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        ))}
      </div>

      <div className="max-w-7xl mx-auto w-full relative z-10">
        
        {/* Content Box */}
        <div className="max-w-3xl flex flex-col items-center md:items-start text-center md:text-left">
          
          {/* Top Live Badge */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white font-semibold text-xs tracking-wider uppercase mb-6 md:mb-8"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-primaryGreen animate-pulse" />
            Live • 2,400+ farmers online now
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="text-white text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.08] mb-6"
          >
            Wholesale vegetables, <br />
            <span className="bg-gradient-to-r from-accentOrange to-accentPink bg-clip-text text-transparent">
              straight from the farm.
            </span>
          </motion.h1>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="text-textMuted text-lg sm:text-xl font-medium max-w-2xl leading-relaxed mb-8 md:mb-10"
          >
            The B2B procurement platform for hotels, restaurants, caterers and cloud kitchens. <br />
            <span className="text-white font-semibold flex items-center justify-center md:justify-start gap-1.5 mt-2">
              <Zap className="w-4 h-4 text-accentOrange animate-pulse" /> Live bids in 60 minutes. Cold-chain delivery next morning.
            </span>
          </motion.p>

          {/* Buttons */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col sm:flex-row items-center gap-4 w-full sm:w-auto"
          >
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={onRequestQuote}
              className="w-full sm:w-auto px-8 py-4 bg-white text-bgDark rounded-full text-base font-bold flex items-center justify-center gap-2 hover:bg-white/95 shadow-lg transition-all duration-200"
            >
              Request Bulk Quote <ArrowRight className="w-5 h-5" />
            </motion.button>

            <motion.button
              whileHover={{ scale: 1.03, backgroundColor: 'rgba(255,255,255,0.08)' }}
              whileTap={{ scale: 0.97 }}
              className="w-full sm:w-auto px-8 py-4 bg-transparent text-white border border-white/20 rounded-full text-base font-bold flex items-center justify-center gap-2 transition-all duration-200"
            >
              <Phone className="w-4 h-4 text-textMuted" /> Talk to sales
            </motion.button>
          </motion.div>

        </div>

        {/* Stats Strip Component */}
        <Stats />

      </div>
    </section>
  );
}
