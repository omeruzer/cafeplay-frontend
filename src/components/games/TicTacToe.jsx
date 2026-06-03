import { motion, AnimatePresence } from 'framer-motion';
import { socket } from '../../socket/socket';
import Background from '../Background';

export default function TicTacToe({ state, players, mySocketId, roomCode }) {
  const isMyTurn = state.currentTurn === mySocketId;
  const myIndex = players.findIndex(p => p.socketId === mySocketId);
  const mySymbol = myIndex === 0 ? 'X' : 'O';

  const handleCell = (index) => {
    if (!isMyTurn || state.board[index] || state.winner || state.isDraw) return;
    socket.emit('tictactoe:move', { code: roomCode, index });
  };

  const isGameOver = state.winner || state.isDraw;

  return (
    <div className="flex flex-col items-center justify-center min-h-svh gap-6 px-4">
      <Background />
      {isMyTurn && !isGameOver && <div className="your-turn-border" />}

      {/* Status */}
      <motion.div className="text-center" layout>
        <AnimatePresence mode="wait">
          {isGameOver ? (
            <motion.div
              key="over"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-4xl font-black"
            >
              {state.winner === mySocketId ? (
                <span className="shimmer-text">🏆 Kazandın!</span>
              ) : state.isDraw ? (
                <span className="text-yellow-400">🤝 Berabere!</span>
              ) : (
                <span className="text-gray-400">😔 Kaybettin</span>
              )}
            </motion.div>
          ) : isMyTurn ? (
            <motion.div
              key="myturn"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-xl font-bold"
              style={{ color: '#10B981', textShadow: '0 0 20px #10B981' }}
            >
              ⚡ Senin Sıran! ({mySymbol})
            </motion.div>
          ) : (
            <motion.div
              key="wait"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-gray-400 text-lg"
            >
              🎯 {players.find(p => p.socketId === state.currentTurn)?.nickname || 'Rakip'} düşünüyor...
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Board */}
      <div className="grid grid-cols-3 gap-3">
        {state.board.map((cell, i) => (
          <motion.button
            key={i}
            onClick={() => handleCell(i)}
            className="glass-card flex items-center justify-center relative overflow-hidden"
            style={{
              width: 96,
              height: 96,
              cursor: !cell && isMyTurn && !isGameOver ? 'pointer' : 'default',
            }}
            whileHover={!cell && isMyTurn && !isGameOver ? { scale: 1.05, boxShadow: '0 0 20px rgba(168,85,247,0.5)' } : {}}
            whileTap={!cell && isMyTurn && !isGameOver ? { scale: 0.92 } : {}}
          >
            <AnimatePresence>
              {cell && (
                <motion.span
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  exit={{ scale: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                  className="text-5xl font-black select-none"
                  style={
                    cell === 'X'
                      ? { color: '#A855F7', textShadow: '0 0 20px #A855F7, 0 0 40px #A855F7' }
                      : { color: '#06B6D4', textShadow: '0 0 20px #06B6D4, 0 0 40px #06B6D4' }
                  }
                >
                  {cell}
                </motion.span>
              )}
              {!cell && isMyTurn && !isGameOver && (
                <motion.span
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 0.3 }}
                  className="text-5xl font-black absolute select-none"
                  style={{ color: '#A855F7' }}
                >
                  {mySymbol}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        ))}
      </div>

      {/* Players */}
      <div className="flex gap-6">
        {players.map((p, i) => (
          <motion.div
            key={i}
            className="flex items-center gap-2 px-4 py-2 rounded-xl"
            style={{
              background:
                p.socketId === state.currentTurn && !isGameOver
                  ? 'rgba(16,185,129,0.15)'
                  : 'rgba(255,255,255,0.05)',
              border: `1px solid ${
                p.socketId === state.currentTurn && !isGameOver
                  ? '#10B981'
                  : 'rgba(255,255,255,0.1)'
              }`,
            }}
            animate={{
              scale:
                p.socketId === state.currentTurn && !isGameOver ? [1, 1.05, 1] : 1,
            }}
            transition={{
              duration: 1,
              repeat: p.socketId === state.currentTurn && !isGameOver ? Infinity : 0,
            }}
          >
            <span
              style={{
                color: i === 0 ? '#A855F7' : '#06B6D4',
                fontWeight: 900,
              }}
            >
              {i === 0 ? 'X' : 'O'}
            </span>
            <span className="text-white text-sm font-medium">{p.nickname}</span>
            {p.socketId === mySocketId && (
              <span className="text-xs text-gray-500">(sen)</span>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
