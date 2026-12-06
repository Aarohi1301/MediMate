import { useEffect, useRef } from 'react';
import type { SceneryId } from '@/lib/scenery';

/* Full-screen <canvas> that renders ambient particles per scenery. */
export default function SceneryCanvas({ id }: { id: SceneryId }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const raf = useRef<number>(0);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);

    const onResize = () => {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', onResize);

    interface P {
      x: number; y: number; vx: number; vy: number; r: number; a: number; t: number;
    }
    const rand = (min: number, max: number) => min + Math.random() * (max - min);
    const COUNT = Math.min(120, Math.floor((w * h) / 14000));

    const make = (): P => {
      switch (id) {
        case 'cafe': // raindrops sliding down glass
          return { x: rand(0, w), y: rand(-h, h), vx: rand(-0.1, 0.1), vy: rand(2, 5), r: rand(1, 2.6), a: rand(0.3, 0.7), t: rand(0, 6) };
        case 'sakura': // drifting petals
          return { x: rand(-50, w), y: rand(-h, 0), vx: rand(0.3, 1.2), vy: rand(0.8, 2), r: rand(4, 9), a: rand(0.5, 0.95), t: rand(0, 6) };
        case 'night': // twinkling stars
          return { x: rand(0, w), y: rand(0, h * 0.85), vx: 0, vy: 0, r: rand(0.6, 2), a: rand(0.2, 0.9), t: rand(0, 6) };
        case 'forest': // fireflies
          return { x: rand(0, w), y: rand(h * 0.3, h), vx: rand(-0.4, 0.4), vy: rand(-0.3, 0.3), r: rand(1.5, 3.2), a: rand(0.3, 1), t: rand(0, 6) };
      }
    };

    const particles: P[] = Array.from({ length: COUNT }, make);

    const drawRain = (p: P) => {
      ctx.strokeStyle = `rgba(200, 220, 240, ${p.a})`;
      ctx.lineWidth = p.r * 0.7;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - 2, p.y + p.r * 8);
      ctx.stroke();
    };
    const drawPetal = (p: P) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(Math.sin(p.t) * 0.8);
      ctx.fillStyle = `rgba(255, 183, 197, ${p.a})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };
    const drawStar = (p: P, time: number) => {
      const tw = 0.5 + 0.5 * Math.sin(time * 2 + p.t);
      ctx.fillStyle = `rgba(255, 240, 210, ${p.a * tw})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    };
    const drawFirefly = (p: P, time: number) => {
      const glow = 0.4 + 0.6 * Math.sin(time * 1.5 + p.t);
      const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4);
      g.addColorStop(0, `rgba(255, 236, 150, ${p.a * glow})`);
      g.addColorStop(1, 'rgba(255, 236, 150, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 244, 180, ${p.a * glow})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 0.8, 0, Math.PI * 2);
      ctx.fill();
    };

    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const time = now / 1000;
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        switch (id) {
          case 'cafe':
            p.x += p.vx + Math.sin(p.t + time) * 0.15;
            p.y += p.vy;
            if (p.y > h) { p.y = -10; p.x = rand(0, w); }
            drawRain(p);
            break;
          case 'sakura':
            p.x += p.vx + Math.sin(p.t + time) * 0.5;
            p.y += p.vy;
            if (p.y > h + 10 || p.x > w + 20) { p.y = rand(-30, -10); p.x = rand(-50, w * 0.9); }
            drawPetal(p);
            break;
          case 'night':
            drawStar(p, time);
            break;
          case 'forest':
            p.x += p.vx;
            p.y += p.vy;
            if (p.x < -10) p.x = w + 10;
            if (p.x > w + 10) p.x = -10;
            if (p.y < h * 0.2) p.vy = Math.abs(p.vy);
            if (p.y > h) p.vy = -Math.abs(p.vy);
            drawFirefly(p, time);
            break;
        }
      }
      raf.current = requestAnimationFrame(loop);
    };
    raf.current = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf.current);
      window.removeEventListener('resize', onResize);
    };
  }, [id]);

  return <canvas ref={ref} className="fixed inset-0 pointer-events-none z-[1]" aria-hidden="true" />;
}
