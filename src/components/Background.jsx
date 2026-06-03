const COLORS = ['#7C3AED', '#EC4899', '#06B6D4', '#A855F7', '#F59E0B'];

const PARTICLES = Array.from({ length: 25 }, (_, i) => ({
  id: i,
  size: Math.random() * 4 + 2,
  left: Math.random() * 100,
  duration: Math.random() * 12 + 8,
  delay: Math.random() * 10,
  color: COLORS[Math.floor(Math.random() * COLORS.length)],
}));

export default function Background() {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: -1, overflow: 'hidden', pointerEvents: 'none' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 20% 50%, rgba(124,58,237,0.15) 0%, transparent 50%), radial-gradient(ellipse at 80% 20%, rgba(236,72,153,0.1) 0%, transparent 50%), radial-gradient(ellipse at 50% 80%, rgba(6,182,212,0.08) 0%, transparent 50%)' }} />
      {PARTICLES.map(p => (
        <div key={p.id} style={{
          position: 'absolute',
          bottom: '-10px',
          left: `${p.left}%`,
          width: p.size,
          height: p.size,
          borderRadius: '50%',
          backgroundColor: p.color,
          boxShadow: `0 0 ${p.size * 3}px ${p.color}`,
          animation: `particle-float ${p.duration}s ${p.delay}s infinite linear`,
        }} />
      ))}
    </div>
  );
}
