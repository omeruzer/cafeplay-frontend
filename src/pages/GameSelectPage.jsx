import { motion } from 'framer-motion';
import Background from '../components/Background';

const GAMES = {
  1: [
    { id: 'memory', name: 'Hafıza', emoji: '🃏', desc: 'Kartları eşleştir', color: '#7C3AED' },
    { id: 'wordle', name: 'Kelime Bul', emoji: '🔤', desc: '5 harfli kelime', color: '#EC4899' },
    { id: '2048', name: '2048', emoji: '🔢', desc: 'Sayıları birleştir', color: '#F59E0B' },
  ],
  2: [
    { id: 'tictactoe', name: 'Tic-Tac-Toe', emoji: '❌', desc: 'Üçünü yan getir', color: '#7C3AED' },
    { id: 'rps', name: 'Taş Kağıt Makas', emoji: '✊', desc: "En iyi 5'ten", color: '#EC4899' },
  ],
  3: [
    { id: 'trivia', name: 'Bilgi Yarışması', emoji: '🧠', desc: 'Hız + Bilgi', color: '#06B6D4' },
    { id: 'bluff', name: 'Blöf', emoji: '🎭', desc: 'Kim yalan söylüyor?', color: '#F59E0B' },
  ],
  4: [
    { id: 'trivia', name: 'Bilgi Yarışması', emoji: '🧠', desc: 'Hız + Bilgi', color: '#06B6D4' },
    { id: 'bluff', name: 'Blöf', emoji: '🎭', desc: 'Kim yalan söylüyor?', color: '#F59E0B' },
  ],
};

export default function GameSelectPage({ playerCount, onSelect, onBack }) {
  const games = GAMES[playerCount] || [];
  return (
    <div className="flex flex-col items-center justify-center min-h-svh gap-8 px-4">
      <Background />
      <motion.div
        className="text-center w-full max-w-sm"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <button
          onClick={onBack}
          className="text-gray-400 hover:text-purple-400 text-sm mb-4 block transition-colors"
        >
          ← Geri
        </button>
        <h1 className="text-3xl font-black text-white mb-1">Oyun Seç</h1>
        <p className="text-gray-400">{playerCount} kişilik modlar</p>
      </motion.div>
      <div className="flex flex-col gap-3 w-full max-w-sm">
        {games.map((game, i) => (
          <motion.button
            key={game.id}
            onClick={() => onSelect(game.id)}
            className="glass-card p-5 flex items-center gap-4 relative overflow-hidden group text-left"
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 + 0.2, type: 'spring' }}
            whileHover={{ scale: 1.02, x: 8 }}
            whileTap={{ scale: 0.98 }}
          >
            <motion.span
              className="text-4xl"
              whileHover={{ scale: 1.3, rotate: 15 }}
              transition={{ duration: 0.3 }}
            >
              {game.emoji}
            </motion.span>
            <div className="flex-1">
              <div className="text-white font-bold text-lg">{game.name}</div>
              <div className="text-gray-400 text-sm">{game.desc}</div>
            </div>
            <motion.span className="text-gray-600 group-hover:text-purple-400 transition-colors text-xl">→</motion.span>
            <div
              className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
              style={{ background: `linear-gradient(135deg, ${game.color}15, transparent)` }}
            />
          </motion.button>
        ))}
      </div>
    </div>
  );
}
