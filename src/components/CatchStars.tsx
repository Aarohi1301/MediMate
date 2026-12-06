import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Gamepad2, Play, RotateCcw, Trophy } from 'lucide-react';

const HS_KEY = 'pomodoro-catch-highscore';
const GAME_SECONDS = 30;

interface FallingItem {
  x: number; y: number; vy: number; r: number; kind: 'star' | 'heart' | 'bomb'; wobble: number;
}

export function getHighScore(): number {
  return Number(localStorage.getItem(HS_KEY) || 0);
}

export default function CatchStars({ highlight }: { highlight: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState<'idle' | 'playing' | 'over'>('idle');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(getHighScore);
  const [timeLeft, setTimeLeft] = useState(GAME_SECONDS);
  const stateRef = useRef({
    paddleX: 130, targetX: 130, items: [] as FallingItem[], score: 0, running: false, timeLeft: GAME_SECONDS,
  });

  useEffect(() => {
    setHighScore(getHighScore());
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const timer = setInterval(() => {
      stateRef.current.timeLeft -= 1;
      setTimeLeft(stateRef.current.timeLeft);
      if (stateRef.current.timeLeft <= 0) {
        stateRef.current.running = false;
        const s = stateRef.current.score;
        setScore(s);
        setHighScore((h) => {
          const best = Math.max(h, s);
          localStorage.setItem(HS_KEY, String(best));
          return best;
        });
        setPhase('over');
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [phase]);

  useEffect(() => {
    if (phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = (canvas.width = canvas.offsetWidth);
    const H = (canvas.height = canvas.offsetHeight);
    stateRef.current.running = true;

    let raf = 0;
    let spawnTimer = 0;
    let last = performance.now();

    const paddleW = 76, paddleH = 12;
    const paddleY = H - 26;

    const loop = (now: number) => {
      if (!stateRef.current.running) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const st = stateRef.current;

      // paddle follows pointer smoothly
      st.paddleX += (st.targetX - st.paddleX) * Math.min(1, dt * 12);

      // spawn
      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTimer = 0.5 + Math.random() * 0.4;
        const roll = Math.random();
        st.items.push({
          x: 20 + Math.random() * (W - 40),
          y: -10,
          vy: 90 + Math.random() * 90,
          r: 9,
          kind: roll < 0.72 ? 'star' : roll < 0.92 ? 'heart' : 'bomb',
          wobble: Math.random() * Math.PI * 2,
        });
      }

      ctx.clearRect(0, 0, W, H);

      // paddle
      ctx.save();
      ctx.shadowColor = 'rgba(255, 182, 220, 0.9)';
      ctx.shadowBlur = 16;
      const grad = ctx.createLinearGradient(st.paddleX - paddleW / 2, 0, st.paddleX + paddleW / 2, 0);
      grad.addColorStop(0, '#f9a8d4');
      grad.addColorStop(1, '#c4b5fd');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(st.paddleX - paddleW / 2, paddleY, paddleW, paddleH, 8);
      ctx.fill();
      ctx.restore();

      // items
      st.items = st.items.filter((it) => {
        it.y += it.vy * dt;
        it.x += Math.sin(it.wobble + now / 500) * 12 * dt;

        // draw
        ctx.font = `${it.r * 2}px serif`;
        ctx.textAlign = 'center';
        ctx.fillText(it.kind === 'star' ? '⭐' : it.kind === 'heart' ? '💖' : '💥', it.x, it.y);

        // paddle collision
        if (
          it.y + it.r >= paddleY &&
          it.y - it.r <= paddleY + paddleH &&
          Math.abs(it.x - st.paddleX) < paddleW / 2 + it.r
        ) {
          if (it.kind === 'bomb') {
            st.score = Math.max(0, st.score - 3);
          } else {
            st.score += it.kind === 'heart' ? 3 : 1;
          }
          setScore(st.score);
          return false;
        }
        if (it.y > H + 20) return false;
        return true;
      });

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      stateRef.current.targetX = Math.max(40, Math.min(W - 40, e.clientX - rect.left));
    };
    canvas.addEventListener('pointermove', onMove);

    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointermove', onMove);
    };
  }, [phase]);

  const start = () => {
    stateRef.current = { paddleX: 130, targetX: 130, items: [], score: 0, running: true, timeLeft: GAME_SECONDS };
    setScore(0);
    setTimeLeft(GAME_SECONDS);
    setPhase('playing');
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white flex items-center gap-2">
          <Gamepad2 className="w-4 h-4 text-pink-200" /> Catch the Falling Stars
        </h3>
        {highlight && phase === 'idle' && (
          <motion.span
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ repeat: Infinity, duration: 1.6 }}
            className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-pink-400/25 text-pink-100 font-semibold"
          >
            Break time!
          </motion.span>
        )}
      </div>

      <div className="relative flex-1 min-h-64 rounded-2xl overflow-hidden bg-gradient-to-b from-[#2a1f45]/70 to-[#4a2a5e]/70 border border-white/10">
        {phase === 'playing' && <canvas ref={canvasRef} className="w-full h-full touch-none" />}

        {phase !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-center p-6">
            {phase === 'idle' && (
              <>
                <motion.span animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 2 }} className="text-4xl">
                  🌟
                </motion.span>
                <p className="text-sm text-white/70">Move the paddle, catch stars and hearts, dodge the bombs!</p>
              </>
            )}
            {phase === 'over' && (
              <>
                <span className="text-4xl">🎉</span>
                <p className="text-lg font-bold text-white">Score: {score}</p>
                {score >= highScore && score > 0 && (
                  <p className="text-xs text-amber-200 flex items-center gap-1.5">
                    <Trophy className="w-3.5 h-3.5" /> New high score!
                  </p>
                )}
              </>
            )}
            <p className="text-xs text-white/50 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-amber-300" /> High score: {highScore}
            </p>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={start}
              className="flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-pink-400 to-violet-400 text-white text-sm font-semibold shadow-glow"
            >
              {phase === 'idle' ? <Play className="w-4 h-4 ml-0.5" /> : <RotateCcw className="w-4 h-4" />}
              {phase === 'idle' ? 'Play' : 'Play Again'}
            </motion.button>
          </div>
        )}

        {phase === 'playing' && (
          <div className="absolute top-2.5 left-3 text-xs font-semibold text-white/90 bg-black/25 rounded-full px-3 py-1">
            ⭐ {score} · ⏱ {timeLeft}s
          </div>
        )}
      </div>
    </div>
  );
}
