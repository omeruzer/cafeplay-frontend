import { motion } from 'framer-motion';

export default function Logo({ size = 'md' }) {
  const sizes = {
    sm: { emoji: 'text-2xl', title: 'text-xl', sub: 'text-xs' },
    md: { emoji: 'text-5xl', title: 'text-3xl', sub: 'text-sm' },
    lg: { emoji: 'text-7xl', title: 'text-5xl', sub: 'text-base' },
  };
  const s = sizes[size];
  return (
    <motion.div
      className="flex flex-col items-center gap-2"
      initial={{ scale: 0, rotate: -180 }}
      animate={{ scale: 1, rotate: 0 }}
      transition={{ type: 'spring', duration: 0.8 }}
    >
      <motion.div
        className={s.emoji}
        animate={{ y: [0, -8, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        🎮
      </motion.div>
      <div className={`${s.title} font-black shimmer-text tracking-tight`}>CaféPlay</div>
      <div className={`${s.sub} text-gray-500 tracking-widest uppercase`}>Oyna · Eğlen · Kazan</div>
    </motion.div>
  );
}
