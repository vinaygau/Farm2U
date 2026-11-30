import { motion } from 'framer-motion';

interface StatItemProps {
  value: string;
  label: string;
  delay: number;
}

function StatItem({ value, label, delay }: StatItemProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-center md:items-start text-center md:text-left"
    >
      <span className="text-4xl md:text-5xl font-black text-white tracking-tight mb-2">
        {value}
      </span>
      <span className="text-sm font-semibold text-textMuted uppercase tracking-wider">
        {label}
      </span>
    </motion.div>
  );
}

export default function Stats() {
  const statList = [
    { value: '2,400+', label: 'Verified Farmers', delay: 0.1 },
    { value: '₹12 Cr+', label: 'Traded Monthly', delay: 0.25 },
    { value: '32%', label: 'Avg. Cost Saving', delay: 0.4 },
  ];

  return (
    <div className="border-t border-white/10 py-12 md:py-16 mt-16 md:mt-24">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-12">
        {statList.map((stat, i) => (
          <StatItem 
            key={i}
            value={stat.value} 
            label={stat.label} 
            delay={stat.delay} 
          />
        ))}
      </div>
    </div>
  );
}
