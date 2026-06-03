import { useState, useEffect } from 'react';
import { api } from '../../lib/api';
import { useAdminStore } from '../../store/gameStore';

export default function AdminDashboard() {
  const { token, logout } = useAdminStore();
  const [cafes, setCafes] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [newCafe, setNewCafe] = useState({ name: '', city: '' });
  const [qrModal, setQrModal] = useState(null);
  const [tab, setTab] = useState('cafes');
  const [error, setError] = useState('');

  const loadCafes = async () => {
    try { setCafes(await api.getCafes(token)); } catch (e) { setError(e.message); }
  };

  const loadAnalytics = async () => {
    try { setAnalytics(await api.getAnalytics(token)); } catch (e) { console.error(e); }
  };

  useEffect(() => {
    loadCafes();
    loadAnalytics();
  }, []);

  const addCafe = async (e) => {
    e.preventDefault();
    try {
      await api.createCafe(token, newCafe);
      setNewCafe({ name: '', city: '' });
      loadCafes();
    } catch (e) { setError(e.message); }
  };

  const deleteCafe = async (cafeId) => {
    if (!confirm('Bu cafeyi silmek istiyor musun?')) return;
    await api.deleteCafe(token, cafeId);
    loadCafes();
  };

  const showQR = async (cafeId) => {
    const data = await api.getCafeQR(token, cafeId);
    setQrModal(data);
  };

  const downloadQR = () => {
    const link = document.createElement('a');
    link.href = qrModal.qr;
    link.download = 'qr-code.png';
    link.click();
  };

  return (
    <div className="min-h-svh px-4 py-8 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-white">Admin Panel</h1>
        <button onClick={logout} className="text-gray-400 hover:text-white text-sm">Çıkış</button>
      </div>

      <div className="flex gap-2 mb-6">
        {['cafes', 'analytics'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === t ? 'bg-purple-600 text-white' : 'bg-white/10 text-gray-400 hover:text-white'}`}>
            {t === 'cafes' ? 'Cafeler' : 'Analitik'}
          </button>
        ))}
      </div>

      {tab === 'cafes' && (
        <>
          <form onSubmit={addCafe} className="flex gap-2 mb-6">
            <input className="flex-1 bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-purple-500"
              placeholder="Cafe adı" value={newCafe.name} onChange={e => setNewCafe(p => ({ ...p, name: e.target.value }))} />
            <input className="flex-1 bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-purple-500"
              placeholder="Şehir" value={newCafe.city} onChange={e => setNewCafe(p => ({ ...p, city: e.target.value }))} />
            <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl text-sm">Ekle</button>
          </form>

          {error && <p className="text-red-400 text-sm mb-4">{error}</p>}

          <div className="flex flex-col gap-3">
            {cafes.map(cafe => (
              <div key={cafe.cafeId} className="bg-white/10 rounded-xl p-4 flex items-center justify-between">
                <div>
                  <p className="text-white font-medium">{cafe.name}</p>
                  <p className="text-gray-400 text-sm">{cafe.city} · ID: {cafe.cafeId}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => showQR(cafe.cafeId)} className="bg-white/10 hover:bg-white/20 text-white text-xs px-3 py-1.5 rounded-lg">QR</button>
                  <button onClick={() => deleteCafe(cafe.cafeId)} className="bg-red-600/30 hover:bg-red-600/60 text-red-400 text-xs px-3 py-1.5 rounded-lg">Sil</button>
                </div>
              </div>
            ))}
            {cafes.length === 0 && <p className="text-gray-500 text-center py-8">Henüz cafe eklenmedi</p>}
          </div>
        </>
      )}

      {tab === 'analytics' && analytics && (
        <div className="flex flex-col gap-4">
          <div className="bg-white/10 rounded-xl p-4">
            <p className="text-gray-400 text-sm">Toplam Oyun</p>
            <p className="text-3xl font-bold text-white mt-1">{analytics.totalGames}</p>
          </div>

          <div className="bg-white/10 rounded-xl p-4">
            <p className="text-gray-400 text-sm mb-3">Oyuna Göre</p>
            {analytics.gamesByType.map(g => (
              <div key={g._id} className="flex justify-between text-sm py-1 border-b border-white/10 last:border-0">
                <span className="text-white">{g._id}</span>
                <span className="text-purple-400 font-bold">{g.count}</span>
              </div>
            ))}
          </div>

          <div className="bg-white/10 rounded-xl p-4">
            <p className="text-gray-400 text-sm mb-3">Cafe'ye Göre</p>
            {analytics.gamesByCafe.map(g => (
              <div key={g._id} className="flex justify-between text-sm py-1 border-b border-white/10 last:border-0">
                <span className="text-white">{g._id}</span>
                <span className="text-purple-400 font-bold">{g.count}</span>
              </div>
            ))}
          </div>

          <div className="bg-white/10 rounded-xl p-4">
            <p className="text-gray-400 text-sm mb-3">Oyuncu Sayısına Göre</p>
            {analytics.gamesByPlayerCount.map(g => (
              <div key={g._id} className="flex justify-between text-sm py-1 border-b border-white/10 last:border-0">
                <span className="text-white">{g._id} kişilik</span>
                <span className="text-purple-400 font-bold">{g.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {qrModal && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center p-4 z-50" onClick={() => setQrModal(null)}>
          <div className="bg-gray-900 rounded-2xl p-6 flex flex-col items-center gap-4" onClick={e => e.stopPropagation()}>
            <img src={qrModal.qr} alt="QR Code" className="w-64 h-64 rounded-xl" />
            <p className="text-gray-400 text-xs font-mono">{qrModal.url}</p>
            <div className="flex gap-3">
              <button onClick={downloadQR} className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl text-sm">İndir</button>
              <button onClick={() => setQrModal(null)} className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl text-sm">Kapat</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
