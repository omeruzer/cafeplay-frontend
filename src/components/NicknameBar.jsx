import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '../store/gameStore';

export default function NicknameBar({ onEdit }) {
  const { nickname } = useGameStore();
  const [hovered, setHovered] = useState(false);

  if (!nickname) return null;

  return (
    <motion.div
      className="fixed top-4 right-4 z-40"
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.5, type: 'spring' }}
    >
      <motion.button
        onClick={onEdit}
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
        className="flex items-center gap-2 px-3 py-2 rounded-xl"
        style={{
          background: 'rgba(15,15,46,0.9)',
          border: '1px solid rgba(168,85,247,0.3)',
          backdropFilter: 'blur(20px)',
        }}
        whileHover={{ borderColor: 'rgba(168,85,247,0.8)', boxShadow: '0 0 20px rgba(168,85,247,0.3)' }}
        whileTap={{ scale: 0.95 }}
      >
        <span className="text-sm">🎮</span>
        <span className="text-white text-sm font-semibold">{nickname}</span>
        <AnimatePresence>
          {hovered && (
            <motion.span
              initial={{ opacity: 0, width: 0 }}
              animate={{ opacity: 1, width: 'auto' }}
              exit={{ opacity: 0, width: 0 }}
              className="text-xs overflow-hidden whitespace-nowrap"
              style={{ color: '#A855F7' }}
            >
              ✏️ düzenle
            </motion.span>
          )}
        </AnimatePresence>
      </motion.button>
    </motion.div>
  );
}
