import { useEffect } from 'react';
import confetti from 'canvas-confetti';

export default function Confetti({ trigger }) {
  useEffect(() => {
    if (!trigger) return;
    const duration = 3000;
    const end = Date.now() + duration;
    const colors = ['#A855F7', '#EC4899', '#06B6D4', '#F59E0B', '#10B981'];

    const frame = () => {
      confetti({ particleCount: 3, angle: 60, spread: 55, origin: { x: 0 }, colors });
      confetti({ particleCount: 3, angle: 120, spread: 55, origin: { x: 1 }, colors });
      if (Date.now() < end) requestAnimationFrame(frame);
    };
    frame();

    // Big burst in the middle
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 }, colors });
  }, [trigger]);

  return null;
}
