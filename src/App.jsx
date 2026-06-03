import { useState, useEffect } from 'react';
import { useGameStore, useAdminStore } from './store/gameStore';
import NicknamePage from './pages/NicknamePage';
import PlayerSelectPage from './pages/PlayerSelectPage';
import GameSelectPage from './pages/GameSelectPage';
import LobbyPage from './pages/LobbyPage';
import GamePage from './pages/GamePage';
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import NicknameBar from './components/NicknameBar';

export default function App() {
  const { nickname, clearNickname, setCafeId } = useGameStore();
  const { token } = useAdminStore();

  // Eğer localStorage'da geçerli nickname varsa direkt playerSelect'ten başla
  const [step, setStep] = useState(nickname ? 'playerSelect' : 'nickname');
  const [playerCount, setPlayerCount] = useState(null);
  const [gameType, setGameType] = useState(null);
  const [gameInitialState, setGameInitialState] = useState(null);
  const [gamePlayers, setGamePlayers] = useState([]);

  const isAdmin = window.location.pathname.startsWith('/admin');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cafe = params.get('cafe');
    if (cafe) setCafeId(cafe);
  }, []);

  const handleEditNickname = () => {
    clearNickname();
    setStep('nickname');
  };

  if (isAdmin) {
    return token ? <AdminDashboard /> : <AdminLogin />;
  }

  // Nickname rozeti — oyun ve lobi ekranlarında gösterme
  const showBar = nickname && !['nickname', 'game'].includes(step);

  if (step === 'nickname' || !nickname) {
    return <NicknamePage onDone={() => setStep('playerSelect')} />;
  }

  return (
    <>
      {showBar && <NicknameBar onEdit={handleEditNickname} />}

      {step === 'playerSelect' && (
        <PlayerSelectPage onSelect={(count) => { setPlayerCount(count); setStep('gameSelect'); }} />
      )}

      {step === 'gameSelect' && (
        <GameSelectPage
          playerCount={playerCount}
          onSelect={(game) => { setGameType(game); setStep('lobby'); }}
          onBack={() => setStep('playerSelect')}
        />
      )}

      {step === 'lobby' && (
        <LobbyPage
          gameType={gameType}
          playerCount={playerCount}
          onGameStart={(gt, state, players) => {
            setGameInitialState(state);
            setGamePlayers(players);
            setStep('game');
          }}
          onBack={() => setStep('gameSelect')}
        />
      )}

      {step === 'game' && (
        <GamePage
          gameType={gameType}
          initialState={gameInitialState}
          players={gamePlayers}
          onFinish={() => {
            setStep('playerSelect');
            setGameType(null);
            setGameInitialState(null);
          }}
        />
      )}
    </>
  );
}
