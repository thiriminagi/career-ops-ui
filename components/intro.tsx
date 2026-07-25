'use client';

import { useEffect, useRef, useState } from 'react';

const CMD = '> career-ops --dashboard';
const CELL = 13;

// ASCII 0/1 field that condenses into a ring, then hands off to a typed command block
export function Intro({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [typed, setTyped] = useState('');
  const [fade, setFade] = useState(false);

  useEffect(() => {
    const done = () => {
      setFade(true);
      setTimeout(onDone, 450);
    };
    const skip = () => done();
    window.addEventListener('keydown', skip);
    window.addEventListener('pointerdown', skip);
    const end = setTimeout(done, 5200);
    return () => {
      window.removeEventListener('keydown', skip);
      window.removeEventListener('pointerdown', skip);
      clearTimeout(end);
    };
  }, [onDone]);

  useEffect(() => {
    const t0 = performance.now();
    const id = setInterval(() => {
      const t = (performance.now() - t0 - 2300) / 1000;
      if (t > 0) setTyped(CMD.slice(0, Math.floor(t * 18)));
    }, 40);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const dpr = window.devicePixelRatio || 1;
    let raf = 0;
    const t0 = performance.now();
    const fit = () => {
      canvas.width = innerWidth * dpr;
      canvas.height = innerHeight * dpr;
      ctx.scale(dpr, dpr);
      ctx.font = `${CELL - 2}px ui-monospace, Consolas, monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
    };
    fit();
    const frame = () => {
      const t = (performance.now() - t0) / 1000;
      const w = innerWidth, h = innerHeight;
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2 - 30;
      const R = Math.min(w, h) * 0.17;
      // ring strength rises 0.3s-1.8s, dissolves 2.2s-3s
      const ring = Math.min(1, Math.max(0, (t - 0.3) / 1.5)) * (1 - Math.min(1, Math.max(0, (t - 2.2) / 0.8)));
      const field = Math.min(1, t / 1.2) * (1 - Math.min(1, Math.max(0, (t - 3.6) / 1.2)));
      for (let x = CELL / 2; x < w; x += CELL) {
        for (let y = CELL / 2; y < h; y += CELL) {
          const d = Math.hypot(x - cx, y - cy);
          const onRing = Math.exp(-(((d - R) / (CELL * 1.6)) ** 2)) * ring;
          const halo = Math.exp(-((d / (R * 2.6)) ** 2)) * 0.22 * field;
          const seed = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
          const rnd = seed - Math.floor(seed);
          const a = (onRing + halo) * (0.35 + 0.65 * Math.abs(Math.sin(t * 2 + rnd * 9)));
          if (rnd > 0.42 + onRing * 0.5 || a < 0.04) continue;
          ctx.fillStyle = `rgba(235,235,245,${Math.min(0.95, a)})`;
          const flip = Math.sin(t * 3 + rnd * 40) > 0 ? '1' : '0';
          ctx.fillText(flip, x, y);
        }
      }
      raf = requestAnimationFrame(frame);
    };
    frame();
    addEventListener('resize', fit);
    return () => {
      cancelAnimationFrame(raf);
      removeEventListener('resize', fit);
    };
  }, []);

  return (
    <div className={`fixed inset-0 z-50 bg-black transition-opacity duration-500 ${fade ? 'opacity-0' : 'opacity-100'}`}>
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
      <div className="absolute inset-0 flex items-center justify-center">
        {typed && (
          <div className="rounded-xl border border-white/10 bg-white/[0.04] px-6 py-4 font-mono text-lg text-white/90 shadow-[0_0_80px_rgba(124,108,240,0.25)] backdrop-blur">
            {typed}
            <span className="ml-0.5 animate-pulse">▍</span>
          </div>
        )}
      </div>
      <p className="absolute bottom-6 w-full text-center font-mono text-xs text-white/30">press any key to skip</p>
    </div>
  );
}
