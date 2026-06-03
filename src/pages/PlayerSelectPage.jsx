import { motion } from 'framer-motion';
import Background from '../components/Background';
import Logo from '../components/Logo';

const PLAYER_OPTIONS = [
  { count: 1, label: '1 Kişi', emoji: '🎮', desc: 'Solo macera', color: '#7C3AED' },
  { count: 2, label: '2 Kişi', emoji: '⚔️', desc: 'Düello', color: '#EC4899' },
  { count: 3, label: '3 Kişi', emoji: '🔥', desc: 'Üçlü çatışma', color: '#F59E0B' },
  { count: 4, label: '4 Kişi', emoji: '🎉', desc: 'Tam kadro', color: '#06B6D4' },
];

export default function PlayerSelectPage({ onSelect }) {
  return (
    <div className="flex flex-col items-center justify-center min-h-svh gap-8 px-4">
      <Background />
      <Logo size="sm" />
      <motion.div
        className="text-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        <h1 className="text-3xl font-black text-white mb-1">Kaç Kişisiniz?</h1>
        <p className="text-gray-400">Oyuncu sayısını seç</p>
      </motion.div>
      <div className="grid grid-cols-2 gap-4 w-full max-w-sm">
        {PLAYER_OPTIONS.map((opt, i) => (
          <motion.button
            key={opt.count}
            onClick={() => onSelect(opt.count)}
            className="glass-card p-6 text-center relative overflow-hidden group"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 + 0.3, type: 'spring' }}
            whileHover={{ scale: 1.05, boxShadow: `0 0 30px ${opt.color}66` }}
            whileTap={{ scale: 0.95 }}
            style={{ borderColor: `${opt.color}44` }}
          >
            <motion.div
              className="text-4xl mb-2"
              whileHover={{ rotate: [0, -10, 10, 0], scale: 1.2 }}
              transition={{ duration: 0.4 }}
            >
              {opt.emoji}
            </motion.div>
            <div className="text-white font-bold text-lg">{opt.label}</div>
            <div className="text-gray-400 text-xs mt-1">{opt.desc}</div>
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: `radial-gradient(circle at center, ${opt.color}22, transparent 70%)` }}
            />
          </motion.button>
        ))}
      </div>
    </div>
  );
}
