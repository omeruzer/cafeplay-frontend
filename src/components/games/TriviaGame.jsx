import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { socket } from '../../socket/socket';
import Background from '../Background';

const ANSWER_TIME = 15;

export default function TriviaGame({ state, players, mySocketId, roomCode }) {
  const [selected, setSelected] = useState(null);
  const [timeLeft, setTimeLeft] = useState(ANSWER_TIME);
  const [scorePopup, setScorePopup] = useState(null);
  const timerRef = useRef(null);

  const currentQ = state.questions?.[state.currentRound];

  useEffect(() => {
    setSelected(null);
    setTimeLeft(ANSWER_TIME);
  }, [state.currentRound]);

  useEffect(() => {
    if (selected !== null) {
      clearInterval(timerRef.current);
      return;
    }
    timerRef.current = setInterval(() => setTimeLeft(t => Math.max(0, t - 1)), 1000);
    return () => clearInterval(timerRef.current);
  }, [state.currentRound, selected]);

  const answer = (index) => {
    if (selected !== null) return;
    setSelected(index);
    clearInterval(timerRef.current);

    const isCorrect = index === currentQ.answer;
    if (isCorrect) {
      const elapsed = ANSWER_TIME - timeLeft;
      const bonus = Math.max(0, Math.floor((ANSWER_TIME - elapsed) * 10));
      setScorePopup(`+${100 + bonus}`);
      setTimeout(() => setScorePopup(null), 1500);
    }

    socket.emit('trivia:answer', { code: roomCode, answerIndex: index });
  };

  const timerPercent = (timeLeft / ANSWER_TIME) * 100;
  const timerColor = timeLeft > 10 ? '#10B981' : timeLeft > 5 ? '#F59E0B' : '#EF4444';

  if (!currentQ) return null;

  return (
    <div className="flex flex-col items-center justify-center min-h-svh gap-5 px-4 py-8">
      <Background />

      {/* Header */}
      <motion.div
        className="w-full max-w-sm"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Round dots */}
        <div className="flex justify-center gap-2 mb-4">
          {state.questions?.map((_, i) => (
            <motion.div
              key={i}
              className="rounded-full"
              style={{
                width: i === state.currentRound ? 24 : 8,
                height: 8,
                background:
                  i < state.currentRound
                    ? '#7C3AED'
                    : i === state.currentRound
                    ? '#A855F7'
                    : '#374151',
              }}
              animate={i === state.currentRound ? { scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 1, repeat: i === state.currentRound ? Infinity : 0 }}
            />
          ))}
        </div>

        {/* Timer bar */}
        <div className="w-full h-2 bg-gray-800 rounded-full overflow-hidden mb-1">
          <motion.div
            className="h-full rounded-full"
            style={{ background: timerColor, boxShadow: `0 0 10px ${timerColor}` }}
            animate={{ width: `${timerPercent}%` }}
            transition={{ duration: 0.5, ease: 'linear' }}
          />
        </div>
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span>
            Soru {state.currentRound + 1}/{state.questions?.length}
          </span>
          <motion.span
            style={{ color: timerColor }}
            animate={timeLeft <= 5 ? { scale: [1, 1.3, 1] } : {}}
            transition={{ duration: 0.5, repeat: timeLeft <= 5 ? Infinity : 0 }}
            className="font-bold"
          >
            {timeLeft}s
          </motion.span>
        </div>
      </motion.div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={state.currentRound}
          className="glass-card p-6 w-full max-w-sm text-center"
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: -20 }}
          transition={{ type: 'spring', duration: 0.5 }}
        >
          <p className="text-white font-semibold text-lg leading-snug">{currentQ.question}</p>
        </motion.div>
      </AnimatePresence>

      {/* Score popup */}
      <AnimatePresence>
        {scorePopup && (
          <motion.div
            className="fixed text-4xl font-black pointer-events-none"
            style={{
              color: '#10B981',
              textShadow: '0 0 20px #10B981',
              top: '40%',
              left: '50%',
              transform: 'translateX(-50%)',
              zIndex: 100,
            }}
            initial={{ opacity: 1, y: 0, scale: 0.5 }}
            animate={{ opacity: 0, y: -100, scale: 1.5 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.2 }}
          >
            {scorePopup}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Answers */}
      <div className="grid grid-cols-2 gap-3 w-full max-w-sm">
        {currentQ.options.map((opt, i) => {
          const isSelected = selected === i;
          const isCorrect = i === currentQ.answer;
          const revealed = selected !== null;

          return (
            <motion.button
              key={`${state.currentRound}-${i}`}
              onClick={() => answer(i)}
              disabled={selected !== null}
              className="glass-card p-4 text-sm font-semibold text-center relative overflow-hidden"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{
                opacity: 1,
                scale: revealed && !isCorrect && !isSelected ? 0.95 : 1,
                background: revealed
                  ? isCorrect
                    ? 'rgba(16,185,129,0.3)'
                    : isSelected
                    ? 'rgba(239,68,68,0.3)'
                    : 'rgba(15,15,46,0.5)'
                  : undefined,
              }}
              transition={{ delay: i * 0.05, type: 'spring' }}
              whileHover={!revealed ? { scale: 1.05, boxShadow: '0 0 20px rgba(168,85,247,0.4)' } : {}}
              whileTap={!revealed ? { scale: 0.95 } : {}}
              style={{
                border: `1px solid ${
                  revealed
                    ? isCorrect
                      ? '#10B981'
                      : isSelected
                      ? '#EF4444'
                      : 'rgba(255,255,255,0.1)'
                    : 'rgba(168,85,247,0.3)'
                }`,
              }}
            >
              {revealed && isCorrect && (
                <motion.div
                  className="absolute inset-0 rounded-xl"
                  initial={{ scale: 0, opacity: 1 }}
                  animate={{ scale: 2, opacity: 0 }}
                  style={{ background: 'radial-gradient(circle, #10B98155, transparent)' }}
                  transition={{ duration: 0.6 }}
                />
              )}
              {revealed && isSelected && !isCorrect && (
                <motion.div
                  animate={{ x: [-5, 5, -5, 5, 0] }}
                  transition={{ duration: 0.4 }}
                  className="absolute inset-0"
                />
              )}
              <span
                className={
                  revealed
                    ? isCorrect
                      ? 'text-green-400'
                      : isSelected
                      ? 'text-red-400'
                      : 'text-gray-500'
                    : 'text-white'
                }
              >
                {opt}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Scores row */}
      <motion.div className="flex gap-3 flex-wrap justify-center" layout>
        {players.map((p, i) => (
          <motion.div
            key={i}
            className="flex flex-col items-center gap-1 px-3 py-2 rounded-xl"
            style={{
              background:
                p.socketId === mySocketId
                  ? 'rgba(124,58,237,0.2)'
                  : 'rgba(255,255,255,0.05)',
              border: `1px solid ${
                p.socketId === mySocketId
                  ? 'rgba(168,85,247,0.4)'
                  : 'rgba(255,255,255,0.1)'
              }`,
            }}
            layout
          >
            <span className="text-lg">{['🥇', '🥈', '🥉', '🏅'][i]}</span>
            <span className="text-white text-xs font-medium">{p.nickname}</span>
            <motion.span
              className="text-purple-400 font-bold text-sm"
              key={state.scores?.[p.socketId]}
              initial={{ scale: 1.5, color: '#10B981' }}
              animate={{ scale: 1, color: '#A855F7' }}
              transition={{ duration: 0.3 }}
            >
              {state.scores?.[p.socketId] || 0}
            </motion.span>
          </motion.div>
        ))}
      </motion.div>

      {state.answeredCount !== undefined && (
        <p className="text-gray-500 text-sm">
          {state.answeredCount}/{players.length} cevapladı
        </p>
      )}
    </div>
  );
}
