import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw, Trophy } from 'lucide-react';

type Cell = 'X' | 'O' | null;
type Board = Cell[];

const LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const HS_KEY = 'pomodoro-ttt-wins';

function getWins(): number {
  return Number(localStorage.getItem(HS_KEY) || 0);
}

function winner(b: Board): { mark: 'X' | 'O'; line: number[] } | null {
  for (const line of LINES) {
    const [a, c, d] = line;
    if (b[a] && b[a] === b[c] && b[a] === b[d]) return { mark: b[a]!, line };
  }
  return null;
}

function bestMove(b: Board): number {
  // win if possible
  for (let i = 0; i < 9; i++) {
    if (!b[i]) {
      const copy = [...b];
      copy[i] = 'O';
      if (winner(copy)?.mark === 'O') return i;
    }
  }
  // block
  for (let i = 0; i < 9; i++) {
    if (!b[i]) {
      const copy = [...b];
      copy[i] = 'X';
      if (winner(copy)?.mark === 'X') return i;
    }
  }
  // center, corner, side
  const order = [4, 0, 2, 6, 8, 1, 3, 5, 7];
  return order.find((i) => !b[i]) ?? -1;
}

export default function TicTacToe() {
  const [board, setBoard] = useState<Board>(Array(9).fill(null));
  const [turn, setTurn] = useState<'X' | 'O'>('X');
  const [wins, setWins] = useState(getWins);
  const result = winner(board);
  const full = board.every((c) => c !== null);
  const over = !!result || full;
  const playerWon = result?.mark === 'X';

  useEffect(() => {
    if (playerWon) {
      const w = wins + 1;
      setWins(w);
      localStorage.setItem(HS_KEY, String(w));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result?.mark]);

  const play = (i: number) => {
    if (board[i] || over || turn !== 'X') return;
    const next = [...board];
    next[i] = 'X';
    setBoard(next);
    if (!winner(next) && next.some((c) => c === null)) {
      setTurn('O');
      setTimeout(() => {
        const m = bestMove(next);
        if (m >= 0) {
          const cpu = [...next];
          cpu[m] = 'O';
          setBoard(cpu);
          setTurn('X');
        }
      }, 350);
    }
  };

  const restart = () => {
    setBoard(Array(9).fill(null));
    setTurn('X');
  };

  const status = result
    ? result.mark === 'X' ? 'You win! So smart 🧠' : 'CPU wins — run it back?'
    : full ? "It's a draw!" : turn === 'X' ? 'Your move' : 'CPU thinking...';

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white flex items-center gap-2">
          ⭕ Tic Tac Toe
        </h3>
        <span className="text-xs text-white/50 flex items-center gap-1.5">
          <Trophy className="w-3.5 h-3.5 text-amber-300" /> {wins} wins
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 max-w-[240px] mx-auto w-full">
        {board.map((cell, i) => {
          const isWinLine = result?.line.includes(i);
          return (
            <motion.button
              key={i}
              whileHover={{ scale: cell || over ? 1 : 1.06 }}
              whileTap={{ scale: 0.94 }}
              onClick={() => play(i)}
              className={`aspect-square rounded-2xl border text-3xl font-bold flex items-center justify-center transition-colors duration-200 ${
                isWinLine
                  ? 'bg-emerald-400/25 border-emerald-300/70'
                  : 'bg-white/5 border-white/15 hover:bg-white/12'
              }`}
            >
              {cell && (
                <motion.span
                  initial={{ scale: 0, rotate: -30 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                  className={cell === 'X' ? 'text-pink-300' : 'text-sky-300'}
                >
                  {cell}
                </motion.span>
              )}
            </motion.button>
          );
        })}
      </div>

      <div className="flex items-center justify-between">
        <p className="text-xs text-white/60">{status}</p>
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={restart}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Restart
        </motion.button>
      </div>
    </div>
  );
}
