import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { socket } from '../socket/socket';
import { useGameStore } from '../store/gameStore';
import TicTacToe from '../components/games/TicTacToe';
import TriviaGame from '../components/games/TriviaGame';
import Confetti from '../components/Confetti';
import Background from '../components/Background';

const MEDALS = ['🏆', '🥈', '🥉'];

export default function GamePage({ gameType, initialState, players, onFinish }) {
  const { nickname, room, setRoom, setPlayers } = useGameStore();
  const [gameState, setGameState] = useState(initialState);
  const [lastScores, setLastScores] = useState(null); // son oyun skorları
  const [totalScores, setTotalScores] = useState({}); // kümülatif
  const mySocketId = socket.id;
  const isOwner = room?.players[0]?.nickname === nickname;
  const totalScoresRef = useRef({});

  useEffect(() => {
    socket.on('tictactoe:state', (state) => setGameState(state));

    socket.on('trivia:state', (state) => setGameState(s => ({ ...s, ...state })));

    socket.on('trivia:round', ({ round, question, scores: s }) => {
      setGameState(prev => ({
        ...prev,
        currentRound: round,
        questions: prev.questions?.map((q, i) => i === round ? question : q),
        scores: s,
        answers: {},
      }));
    });

    socket.on('game:finished', ({ scores: s }) => {
      // Kümülatife ekle
      const updated = { ...totalScoresRef.current };
      s.forEach(({ nickname: n, score }) => {
        updated[n] = (updated[n] || 0) + score;
      });
      totalScoresRef.current = updated;
      setTotalScores({ ...updated });
      setLastScores(s);
    });

    socket.on('game:started', ({ gameType: gt, state, players: pl }) => {
      setPlayers(pl);
      setGameState(state);
      setLastScores(null); // yeni oyun başladı, skor ekranını kapat
    });

    socket.on('room:updated', (updatedRoom) => {
      setRoom(updatedRoom);
      setPlayers(updatedRoom.players);
    });

    return () => {
      socket.off('tictactoe:state');
      socket.off('trivia:state');
      socket.off('trivia:round');
      socket.off('game:finished');
      socket.off('game:started');
      socket.off('room:updated');
    };
  }, []);

  const restartGame = () => {
    socket.emit('room:start', { code: room.code }, ({ error: e }) => {
      if (e) console.error(e);
    });
  };

  // Skor ekranı
  if (lastScores) {
    const sortedTotal = Object.entries(totalScores)
      .map(([n, s]) => ({ nickname: n, score: s }))
      .sort((a, b) => b.score - a.score);

    const sortedLast = [...lastScores].sort((a, b) => b.score - a.score);
    const myNickname = nickname;
    const isWinner = sortedTotal[0]?.nickname === myNickname;

    return (
      <div className="flex flex-col items-center justify-center min-h-svh gap-5 px-4 py-8">
        <Background />
        <Confetti trigger={true} />

        <motion.div
          className="text-center"
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', duration: 0.7 }}
        >
          <motion.div
            className="text-5xl mb-2"
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            🎉
          </motion.div>
          <h1 className="text-3xl font-black shimmer-text">Tur Bitti!</h1>
        </motion.div>

        {/* Son tur */}
        <motion.div
          className="w-full max-w-sm"
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <p className="text-gray-400 text-sm mb-2 text-center uppercase tracking-wider">Son Tur</p>
          <div className="glass-card p-4">
            {sortedLast.map((s, i) => (
              <motion.div
                key={i}
                className="flex items-center justify-between py-2.5 border-b last:border-0"
                style={{ borderColor: 'rgba(168,85,247,0.1)' }}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 + i * 0.1 }}
              >
                <span className={i === 0 ? 'text-yellow-400 font-semibold' : 'text-gray-300'}>
                  {MEDALS[i] || '  '} {s.nickname}
                </span>
                <motion.span
                  className="font-bold"
                  style={{ color: i === 0 ? '#F59E0B' : '#A855F7' }}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5 + i * 0.1, type: 'spring' }}
                >
                  +{s.score}
                </motion.span>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Toplam skor */}
        <motion.div
          className="w-full max-w-sm"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
        >
          <p className="text-gray-400 text-sm mb-2 text-center uppercase tracking-wider">Toplam Skor</p>
          <div className="glass-card p-4">
            {sortedTotal.map((s, i) => (
              <motion.div
                key={i}
                className="flex items-center justify-between py-2.5 border-b last:border-0"
                style={{ borderColor: 'rgba(168,85,247,0.1)' }}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
              >
                {i === 0 ? (
                  // Winner card with special styling
                  <>
                    <span className="font-bold flex items-center gap-2">
                      <motion.span
                        animate={{ rotate: [0, -10, 10, 0] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        👑
                      </motion.span>
                      <span className="shimmer-text">{s.nickname}</span>
                    </span>
                    <motion.span
                      className="font-black text-lg shimmer-text"
                      animate={{ scale: [1, 1.1, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      {s.score} puan
                    </motion.span>
                  </>
                ) : (
                  <>
                    <span className="text-white">
                      {MEDALS[i] || '  '} {s.nickname}
                    </span>
                    <span className="font-bold text-purple-400">{s.score} puan</span>
                  </>
                )}
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.div
          className="flex flex-col gap-3 w-full max-w-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          {isOwner ? (
            <motion.button
              onClick={restartGame}
              className="btn-primary text-lg py-4"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              🔄 Tekrar Oyna
            </motion.button>
          ) : (
            <p className="text-gray-400 text-center text-sm">
              Oda sahibinin yeni oyun başlatması bekleniyor...
            </p>
          )}
          <motion.button
            onClick={onFinish}
            className="glass-card py-3 text-gray-300 font-medium text-center hover:border-purple-500 transition-colors"
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
          >
            Ana Menüye Dön
          </motion.button>
        </motion.div>
      </div>
    );
  }

  const currentRoom = useGameStore.getState().room;

  if (gameType === 'tictactoe') {
    return (
      <TicTacToe
        state={gameState}
        players={players}
        mySocketId={mySocketId}
        roomCode={currentRoom?.code}
      />
    );
  }

  if (gameType === 'trivia') {
    return (
      <TriviaGame
        state={gameState}
        players={players}
        mySocketId={mySocketId}
        roomCode={currentRoom?.code}
      />
    );
  }

  return (
    <div className="flex items-center justify-center min-h-svh">
      <Background />
      <p className="text-gray-400">Bu oyun henüz geliştirilmedi.</p>
    </div>
  );
}
