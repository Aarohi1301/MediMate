import { motion, AnimatePresence } from 'framer-motion';
import { Lock, Sparkles, Trophy } from 'lucide-react';
import { useState } from 'react';
import CatchStars from './CatchStars';
import TicTacToe from './TicTacToe';
import MazeRunner from './MazeRunner';
import type { TimerState } from './PomodoroTimer';

const GAMES = [
  { id: 'catch', name: 'Catch the Stars', emoji: '🌟', component: CatchStars, blurb: 'Paddle + falling stars' },
  { id: 'ttt', name: 'Tic Tac Toe', emoji: '⭕', component: TicTacToe, blurb: 'Beat the CPU' },
  { id: 'maze', name: 'Maze Runner', emoji: '🧩', component: MazeRunner, blurb: 'Escape the labyrinth' },
] as const;

type GameId = (typeof GAMES)[number]['id'];

export default function GamesArcade({ timerState }: { timerState: TimerState | null }) {
  const [activeGame, setActiveGame] = useState<GameId | null>(null);
  const onBreak = timerState?.onBreak ?? false;
  const secondsLeft = timerState?.secondsLeft ?? 0;
  const mins = Math.floor(secondsLeft / 60);
  const secs = String(secondsLeft % 60).padStart(2, '0');
  const ActiveComp = activeGame ? GAMES.find((g) => g.id === activeGame)!.component : null;

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-200" /> Break Arcade
        </h3>
        {onBreak ? (
          <motion.span
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ repeat: Infinity, duration: 1.8 }}
            className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-400/25 text-emerald-200 font-semibold flex items-center gap-1"
          >
            <Sparkles className="w-3 h-3" /> Unlocked · {mins}:{secs} left
          </motion.span>
        ) : (
          <span className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-white/10 text-white/60 font-semibold flex items-center gap-1">
            <Lock className="w-3 h-3" /> Locked until break
          </span>
        )}
      </div>

      {!onBreak && (
        <p className="text-xs text-white/55 leading-relaxed rounded-xl bg-white/5 border border-white/10 px-3.5 py-3">
          Games stay locked while you focus — finish a 25-minute slot, then play as much as you want until the break timer hits zero.
        </p>
      )}

      {!activeGame ? (
        <div className="grid grid-cols-1 gap-2.5">
          {GAMES.map((g, i) => {
            const unlocked = onBreak;
            return (
              <motion.button
                key={g.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.06 }}
                whileHover={unlocked ? { scale: 1.02 } : undefined}
                whileTap={unlocked ? { scale: 0.98 } : undefined}
                onClick={() => unlocked && setActiveGame(g.id)}
                disabled={!unlocked}
                className={`relative flex items-center gap-3.5 px-4 py-3.5 rounded-2xl border text-left transition-colors duration-200 ${
                  unlocked
                    ? 'bg-white/8 border-white/15 hover:bg-white/16 cursor-pointer'
                    : 'bg-white/4 border-white/8 opacity-50 cursor-not-allowed'
                }`}
              >
                <span className={`w-11 h-11 rounded-2xl bg-gradient-to-br from-pink-400/30 to-violet-400/30 flex items-center justify-center text-xl shrink-0 ${unlocked ? '' : 'grayscale opacity-60'}`}>
                  {g.emoji}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-semibold text-white">{g.name}</span>
                  <span className="block text-[11px] text-white/50">{g.blurb}</span>
                </span>
                {!unlocked && <Lock className="w-4 h-4 text-white/40 shrink-0" />}
              </motion.button>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <button
            onClick={() => setActiveGame(null)}
            className="self-start text-xs font-semibold text-white/60 hover:text-white px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
          >
            ← All games
          </button>
          {ActiveComp && <ActiveComp highlight={onBreak} />}
        </div>
      )}
    </div>
  );
}
