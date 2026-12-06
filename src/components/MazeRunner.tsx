import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Flag, Play, RotateCcw, Timer, Trophy } from 'lucide-react';

const COLS = 15;
const ROWS = 11;
const HS_KEY = 'pomodoro-maze-best';
const PAR_TIME = 20; // seconds to earn 3 stars

interface Maze {
  grid: boolean[][]; // true = wall
  start: { r: number; c: number };
  end: { r: number; c: number };
}

/* Randomized DFS maze generation on odd cells. */
function generateMaze(): Maze {
  const grid: boolean[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(true));
  const stack: { r: number; c: number }[] = [{ r: 1, c: 1 }];
  grid[1][1] = false;

  while (stack.length) {
    const cur = stack[stack.length - 1];
    const neighbors = [
      { r: cur.r - 2, c: cur.c, pr: cur.r - 1, pc: cur.c },
      { r: cur.r + 2, c: cur.c, pr: cur.r + 1, pc: cur.c },
      { r: cur.r, c: cur.c - 2, pr: cur.r, pc: cur.c - 1 },
      { r: cur.r, c: cur.c + 2, pr: cur.r, pc: cur.c + 2 },
    ].filter((n) => n.r > 0 && n.r < ROWS - 1 && n.c > 0 && n.c < COLS - 1 && grid[n.r][n.c]);

    if (neighbors.length) {
      const n = neighbors[Math.floor(Math.random() * neighbors.length)];
      grid[n.pr][n.pc] = false;
      grid[n.r][n.c] = false;
      stack.push({ r: n.r, c: n.c });
    } else {
      stack.pop();
    }
  }

  // open a little extra for loops so it's not a strict perfect maze
  for (let i = 0; i < 8; i++) {
    const r = 1 + Math.floor(Math.random() * (ROWS - 2));
    const c = 1 + Math.floor(Math.random() * (COLS - 2));
    grid[r][c] = false;
  }

  return { grid, start: { r: 1, c: 1 }, end: { r: ROWS - 2, c: COLS - 2 } };
}

function getBest(): number {
  return Number(localStorage.getItem(HS_KEY) || 0);
}

export default function MazeRunner() {
  const [maze, setMaze] = useState<Maze>(generateMaze);
  const [pos, setPos] = useState(maze.start);
  const [playing, setPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [solved, setSolved] = useState(false);
  const [best, setBest] = useState(getBest);
  const tickRef = useRef<number>(0);

  const restart = useCallback(() => {
    const m = generateMaze();
    setMaze(m);
    setPos(m.start);
    setElapsed(0);
    setSolved(false);
    setPlaying(true);
  }, []);

  useEffect(() => {
    if (!playing || solved) return;
    tickRef.current = window.setInterval(() => setElapsed((t) => t + 1), 1000);
    return () => clearInterval(tickRef.current);
  }, [playing, solved]);

  const move = useCallback((dr: number, dc: number) => {
    setPos((p) => {
      const nr = p.r + dr;
      const nc = p.c + dc;
      if (nr < 0 || nr >= ROWS || nc < 0 || nc >= COLS) return p;
      if (maze.grid[nr][nc]) return p;
      return { r: nr, c: nc };
    });
  }, [maze]);

  useEffect(() => {
    if (!playing || solved) return;
    const onKey = (e: KeyboardEvent) => {
      const map: Record<string, [number, number]> = {
        ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
        w: [-1, 0], s: [1, 0], a: [0, -1], d: [0, 1],
      };
      const m = map[e.key];
      if (m) {
        e.preventDefault();
        move(m[0], m[1]);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [playing, solved, move]);

  useEffect(() => {
    if (playing && !solved && pos.r === maze.end.r && pos.c === maze.end.c) {
      setSolved(true);
      setPlaying(false);
      setBest((b) => {
        const nb = b === 0 ? elapsed : Math.min(b, elapsed);
        localStorage.setItem(HS_KEY, String(nb));
        return nb;
      });
    }
  }, [pos, maze, playing, solved, elapsed]);

  const stars = elapsed <= PAR_TIME ? 3 : elapsed <= PAR_TIME * 2 ? 2 : 1;

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white flex items-center gap-2">
          🧩 Maze Runner
        </h3>
        <span className="text-xs text-white/50 flex items-center gap-1.5">
          <Trophy className="w-3.5 h-3.5 text-amber-300" />
          {best > 0 ? `${best}s best` : 'no record'}
        </span>
      </div>

      <div className="relative mx-auto" style={{ maxWidth: 340 }}>
        <div
          className="grid gap-0 rounded-2xl overflow-hidden border border-white/15 bg-[#1a1530]/80"
          style={{ gridTemplateColumns: `repeat(${COLS}, 1fr)` }}
        >
          {maze.grid.map((isWall, i) => {
            const r = Math.floor(i / COLS);
            const c = i % COLS;
            const isPlayer = pos.r === r && pos.c === c;
            const isEnd = maze.end.r === r && maze.end.c === c;
            return (
              <div
                key={i}
                className={`aspect-square transition-colors duration-150 ${
                  isPlayer
                    ? 'bg-pink-400'
                    : isEnd
                    ? 'bg-emerald-400/90'
                    : isWall
                    ? 'bg-white/20'
                    : 'bg-transparent'
                }`}
              />
            );
          })}
        </div>

        {/* overlay for idle / solved */}
        {(!playing || solved) && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#1a1530]/85 rounded-2xl text-center p-4">
            {solved ? (
              <>
                <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-3xl">🎉</motion.span>
                <p className="text-sm font-bold text-white">Escaped in {elapsed}s!</p>
                <p className="text-xs text-amber-200 flex items-center gap-1">
                  {'⭐'.repeat(stars)} <span className="text-white/60">({stars}/3 stars)</span>
                </p>
              </>
            ) : (
              <p className="text-xs text-white/60">Arrow keys or WASD to move — reach the green tile!</p>
            )}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={restart}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-sky-400 to-violet-400 text-white text-sm font-semibold shadow-glow"
            >
              {solved ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
              {solved ? 'New Maze' : 'Start'}
            </motion.button>
          </div>
        )}
      </div>

      {playing && (
        <div className="flex items-center justify-between text-xs text-white/60">
          <span className="flex items-center gap-1.5">
            <Timer className="w-3.5 h-3.5" /> {elapsed}s
          </span>
          <span className="flex items-center gap-1.5">
            <Flag className="w-3.5 h-3.5" /> Reach the green corner
          </span>
        </div>
      )}

      {/* touch controls for mobile */}
      {playing && (
        <div className="grid grid-cols-3 gap-1.5 max-w-[140px] mx-auto sm:hidden">
          <span />
          <button onClick={() => move(-1, 0)} className="py-2.5 rounded-xl bg-white/10 text-white">↑</button>
          <span />
          <button onClick={() => move(0, -1)} className="py-2.5 rounded-xl bg-white/10 text-white">←</button>
          <button onClick={() => move(1, 0)} className="py-2.5 rounded-xl bg-white/10 text-white">↓</button>
          <button onClick={() => move(0, 1)} className="py-2.5 rounded-xl bg-white/10 text-white">→</button>
        </div>
      )}
    </div>
  );
}
