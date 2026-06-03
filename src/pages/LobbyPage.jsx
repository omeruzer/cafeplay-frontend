import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { socket } from '../socket/socket';
import { useGameStore } from '../store/gameStore';
import Background from '../components/Background';

export default function LobbyPage({ gameType, playerCount, onGameStart, onBack }) {
  const { nickname, cafeId, room, setRoom, setPlayers } = useGameStore();
  const [mode, setMode] = useState(null); // 'create' | 'join'
  const [joinCode, setJoinCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!socket.connected) socket.connect();

    socket.on('room:updated', (updatedRoom) => {
      setRoom(updatedRoom);
      setPlayers(updatedRoom.players);
    });

    socket.on('room:dissolved', () => {
      setError('Oda sahibi ayrıldı, oda kapatıldı.');
      setRoom(null);
      setMode(null);
    });

    socket.on('game:started', ({ gameType: gt, state, players }) => {
      setPlayers(players);
      onGameStart(gt, state, players);
    });

    return () => {
      socket.off('room:updated');
      socket.off('room:dissolved');
      socket.off('game:started');
    };
  }, []);

  const emitWhenReady = (event, data, cb) => {
    if (socket.connected) {
      socket.emit(event, data, cb);
    } else {
      socket.once('connect', () => socket.emit(event, data, cb));
      socket.connect();
    }
  };

  const createRoom = () => {
    setLoading(true);
    emitWhenReady('room:create', { gameType, playerCount, cafeId, nickname }, ({ room: r, error: e }) => {
      setLoading(false);
      if (e) return setError(e);
      setRoom(r);
      setPlayers(r.players);
      setMode('create');
    });
  };

  const joinRoom = () => {
    if (joinCode.length !== 8) return setError('Kod 8 karakter olmalı');
    setLoading(true);
    emitWhenReady('room:join', { code: joinCode.toUpperCase(), nickname }, ({ room: r, error: e }) => {
      setLoading(false);
      if (e) return setError(e);
      setRoom(r);
      setPlayers(r.players);
      setMode('join');
    });
  };

  const startGame = () => {
    socket.emit('room:start', { code: room.code }, ({ error: e }) => {
      if (e) setError(e);
    });
  };

  const leaveRoom = () => {
    if (room) socket.emit('room:leave', { code: room.code });
    setRoom(null);
    setMode(null);
    setError('');
  };

  const copyCode = () => {
    navigator.clipboard.writeText(room.code).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // In lobby
  if (room) {
    const isOwner = room.players[0]?.nickname === nickname;
    const isFull = room.players.length >= room.playerCount;
    const canStart = playerCount <= 1 || isFull;

    return (
      <div className="flex flex-col items-center justify-center min-h-svh gap-6 px-4 py-8">
        <Background />

        {/* Room Code Section */}
        <motion.div
          className="text-center"
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', duration: 0.6 }}
        >
          <p className="text-gray-400 text-sm mb-3 uppercase tracking-widest">Oda Kodu</p>
          <div className="flex gap-2 justify-center mb-3">
            {room.code.split('').map((char, i) => (
              <motion.div
                key={i}
                className="glass-card w-10 h-12 flex items-center justify-center font-mono font-black text-xl"
                style={{ color: '#A855F7', textShadow: '0 0 10px #A855F7' }}
                initial={{ opacity: 0, y: -20, scale: 0 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: i * 0.07, type: 'spring', stiffness: 300 }}
              >
                {char}
              </motion.div>
            ))}
          </div>
          <motion.button
            onClick={copyCode}
            className="text-xs px-4 py-1.5 rounded-full transition-all"
            style={{
              background: copied ? 'rgba(16,185,129,0.2)' : 'rgba(168,85,247,0.15)',
              border: `1px solid ${copied ? '#10B981' : 'rgba(168,85,247,0.3)'}`,
              color: copied ? '#10B981' : '#A855F7',
            }}
            whileTap={{ scale: 0.95 }}
          >
            {copied ? '✓ Kopyalandı!' : '📋 Kodu Kopyala'}
          </motion.button>
          <p className="text-gray-600 text-xs mt-2">Bu kodu arkadaşlarınla paylaş</p>
        </motion.div>

        {/* Players List */}
        <motion.div
          className="glass-card p-4 w-full max-w-sm"
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <p className="text-gray-400 text-sm mb-3 flex items-center gap-2">
            <span>Oyuncular</span>
            <span className="px-2 py-0.5 rounded-full text-xs" style={{ background: 'rgba(168,85,247,0.2)', color: '#A855F7' }}>
              {room.players.length}/{room.playerCount}
            </span>
          </p>
          <AnimatePresence>
            {room.players.map((p, i) => (
              <motion.div
                key={p.nickname}
                className="flex items-center gap-3 py-2.5 border-b last:border-0"
                style={{ borderColor: 'rgba(168,85,247,0.1)' }}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 30 }}
                transition={{ delay: i * 0.05, type: 'spring' }}
              >
                {p.isOwner ? (
                  <motion.span
                    animate={{ y: [0, -3, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    className="text-lg"
                  >
                    👑
                  </motion.span>
                ) : (
                  <span className="text-lg">👤</span>
                )}
                <span className="text-white font-medium flex-1">{p.nickname}</span>
                {p.nickname === nickname && (
                  <span className="text-xs px-2 py-0.5 rounded-full" style={{ background: 'rgba(168,85,247,0.15)', color: '#A855F7' }}>
                    sen
                  </span>
                )}
                {p.isOwner && (
                  <span className="text-xs text-yellow-500">Kurucu</span>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Waiting dots when not full */}
          {!isFull && (
            <motion.div
              className="flex items-center gap-2 py-2.5 mt-1"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <div className="flex gap-1">
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-gray-600"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                  />
                ))}
              </div>
              <span className="text-gray-600 text-xs">Oyuncular bekleniyor...</span>
            </motion.div>
          )}
        </motion.div>

        {error && (
          <motion.p
            className="text-red-400 text-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {error}
          </motion.p>
        )}

        {isOwner ? (
          <motion.button
            onClick={startGame}
            disabled={!canStart}
            className="btn-primary w-full max-w-sm text-lg py-4 disabled:opacity-40 disabled:cursor-not-allowed"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            whileHover={canStart ? { scale: 1.02 } : {}}
            whileTap={canStart ? { scale: 0.98 } : {}}
          >
            {canStart ? (
              '🚀 Oyunu Başlat'
            ) : (
              <span className="flex items-center justify-center gap-2">
                <span>Bekleniyor {room.players.length}/{room.playerCount}</span>
                <span className="flex gap-1">
                  {[0, 1, 2].map(i => (
                    <motion.span
                      key={i}
                      className="inline-block w-1.5 h-1.5 rounded-full bg-white/60"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                    />
                  ))}
                </span>
              </span>
            )}
          </motion.button>
        ) : (
          <motion.p
            className="text-gray-400 text-sm text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Oda sahibinin başlatması bekleniyor...
          </motion.p>
        )}

        <motion.button
          onClick={leaveRoom}
          className="text-gray-600 hover:text-red-400 text-sm transition-colors"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          whileHover={{ scale: 1.05 }}
        >
          Odadan Ayrıl
        </motion.button>
      </div>
    );
  }

  // Mode selection
  return (
    <div className="flex flex-col items-center justify-center min-h-svh gap-6 px-4">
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
        <h1 className="text-2xl font-black text-white mb-1">Oda</h1>
        <p className="text-gray-400 text-sm">Oda oluştur veya mevcut odaya katıl</p>
      </motion.div>

      {error && (
        <motion.p
          className="text-red-400 text-sm"
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {error}
        </motion.p>
      )}

      <motion.div
        className="flex flex-col gap-4 w-full max-w-sm"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <motion.button
          onClick={createRoom}
          disabled={loading}
          className="btn-primary text-lg py-4 disabled:opacity-40"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          {loading ? (
            <span className="flex items-center justify-center gap-2">
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
              />
              Oluşturuluyor...
            </span>
          ) : (
            '+ Oda Oluştur'
          )}
        </motion.button>

        <div className="flex items-center gap-3">
          <div className="flex-1 h-px" style={{ background: 'rgba(168,85,247,0.2)' }} />
          <span className="text-gray-600 text-sm">veya</span>
          <div className="flex-1 h-px" style={{ background: 'rgba(168,85,247,0.2)' }} />
        </div>

        <div className="flex gap-2">
          <motion.input
            className="flex-1 glass-card px-4 py-3 text-white placeholder-gray-600 font-mono tracking-widest text-center uppercase focus:outline-none text-sm"
            style={{ border: '1px solid rgba(168,85,247,0.3)' }}
            placeholder="XXXXXXXX"
            value={joinCode}
            onChange={e => setJoinCode(e.target.value.toUpperCase().slice(0, 8))}
            maxLength={8}
            whileFocus={{ borderColor: '#A855F7', boxShadow: '0 0 20px rgba(168,85,247,0.3)' }}
          />
          <motion.button
            onClick={joinRoom}
            disabled={loading || joinCode.length !== 8}
            className="btn-primary px-5 py-3 text-sm disabled:opacity-40 disabled:cursor-not-allowed"
            whileHover={joinCode.length === 8 ? { scale: 1.05 } : {}}
            whileTap={joinCode.length === 8 ? { scale: 0.95 } : {}}
          >
            Katıl
          </motion.button>
        </div>
      </motion.div>
    </div>
  );
}
