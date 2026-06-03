import { useState } from 'react';
import { motion } from 'framer-motion';
import { useGameStore } from '../store/gameStore';
import Background from '../components/Background';
import Logo from '../components/Logo';

export default function NicknamePage({ onDone }) {
  const [value, setValue] = useState('');
  const setNickname = useGameStore(s => s.setNickname);

  const submit = (e) => {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    setNickname(trimmed);
    onDone();
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-svh gap-10 px-4">
      <Background />
      <Logo size="lg" />
      <motion.form
        onSubmit={submit}
        className="flex flex-col gap-4 w-full max-w-sm"
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.5 }}
      >
        <motion.input
          className="glass-card px-5 py-4 text-white placeholder-gray-500 text-center text-lg focus:outline-none"
          style={{ border: '1px solid rgba(168,85,247,0.4)' }}
          placeholder="Takma adını gir..."
          value={value}
          onChange={e => setValue(e.target.value)}
          maxLength={20}
          autoFocus
          whileFocus={{ boxShadow: '0 0 30px rgba(168,85,247,0.5)', borderColor: '#A855F7' }}
        />
        <motion.button
          type="submit"
          disabled={!value.trim()}
          className="btn-primary text-lg py-4 disabled:opacity-40 disabled:cursor-not-allowed"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          Oyuna Gir 🚀
        </motion.button>
      </motion.form>
    </div>
  );
}
