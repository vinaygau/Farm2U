import { motion } from 'framer-motion';

const stats = [
  { value: "2400+", label: "Verified Farmers" },
  { value: "₹12 Cr+", label: "Traded Monthly" },
  { value: "32%", label: "Average Cost Saving" }
];

export default function Stats() {
  return (
    <section className="relative z-20 -mt-12 md:-mt-16 max-w-7xl mx-auto px-6">
      <div className="bg-card-dark/80 backdrop-blur-xl border border-white/10 rounded-3xl p-8 md:p-12 shadow-2xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-4 divide-y md:divide-y-0 md:divide-x divide-white/10 text-center">
          {stats.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="pt-6 md:pt-0 first:pt-0"
            >
              <h3 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-white to-white/70 mb-2">
                {stat.value}
              </h3>
              <p className="text-text-secondary font-medium tracking-wide uppercase text-sm">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
