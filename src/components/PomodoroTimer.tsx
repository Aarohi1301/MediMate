import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Pause, Play, RotateCcw, SkipForward, Sparkles, Star, Coffee } from 'lucide-react';
import { chimeBreakOver, chimeCycleComplete, chimeSlotComplete } from '@/lib/chime';

const FOCUS_MIN = 25;
const SHORT_BREAK_MIN = 5;
const LONG_BREAK_MIN = 15;
const TOTAL_SLOTS = 5;

type Phase = 'focus' | 'short' | 'long';

interface PhaseInfo {
  label: string;
  minutes: number;
  icon: typeof Sparkles;
  accent: string;
}

const phaseInfo: Record<Phase, PhaseInfo> = {
  focus: { label: 'Focus', minutes: FOCUS_MIN, icon: Sparkles, accent: '#f0abfc' },
  short: { label: 'Short Break', minutes: SHORT_BREAK_MIN, icon: Coffee, accent: '#a5f3fc' },
  long: { label: 'Long Break', minutes: LONG_BREAK_MIN, icon: Star, accent: '#fde68a' },
};

function loadHighScore(): number {
  return Number(localStorage.getItem('pomodoro-completed') || 0);
}

export interface TimerState {
  onBreak: boolean;
  secondsLeft: number;
}

export default function PomodoroTimer({ zenMode, onStateChange }: { zenMode: boolean; onStateChange?: (s: TimerState) => void }) {
  const [phase, setPhase] = useState<Phase>('focus');
  const [slot, setSlot] = useState(0); // completed focus slots, 0..5
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_MIN * 60);
  const [running, setRunning] = useState(false);
  const [completedAll, setCompletedAll] = useState(false);
  const [totalCompleted, setTotalCompleted] = useState(loadHighScore);
  const intervalRef = useRef<number>(0);

  // report break status upward so games can enforce the break-only rule
  useEffect(() => {
    onStateChange?.({ onBreak: phase !== 'focus', secondsLeft });
  }, [phase, secondsLeft, onStateChange]);

  const info = phaseInfo[phase];
  const total = info.minutes * 60;
  const progress = 1 - secondsLeft / total;

  const goToPhase = useCallback((next: Phase) => {
    setPhase(next);
    setSecondsLeft(phaseInfo[next].minutes * 60);
    setRunning(false);
  }, []);

  const advance = useCallback(() => {
    if (phase === 'focus') {
      const nextSlot = slot + 1;
      setSlot(nextSlot);
      setTotalCompleted((n) => {
        const t = n + 1;
        localStorage.setItem('pomodoro-completed', String(t));
        return t;
      });
      if (nextSlot >= TOTAL_SLOTS) {
        setCompletedAll(true);
        chimeCycleComplete();
        goToPhase('long');
      } else {
        chimeSlotComplete();
        goToPhase('short');
      }
    } else {
      if (phase === 'long') {
        setSlot(0);
        setCompletedAll(false);
        chimeBreakOver();
        goToPhase('focus');
      } else {
        chimeBreakOver();
        goToPhase('focus');
      }
    }
  }, [phase, slot, goToPhase]);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          // auto-advance when timer hits zero
          window.setTimeout(advance, 0);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running, advance]);

  const reset = () => {
    setRunning(false);
    setPhase('focus');
    setSlot(0);
    setCompletedAll(false);
    setSecondsLeft(FOCUS_MIN * 60);
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');
  const R = 130;
  const CIRC = 2 * Math.PI * R;

  const PhaseIcon = info.icon;

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Circular glowing timer */}
      <motion.div
        className="relative"
        animate={{ scale: running ? [1, 1.008, 1] : 1 }}
        transition={{ repeat: running ? Infinity : 0, duration: 3, ease: 'easeInOut' }}
      >
        <div
          className="absolute inset-0 rounded-full blur-2xl opacity-60 transition-colors duration-700"
          style={{ background: `radial-gradient(circle, ${info.accent}55, transparent 70%)` }}
        />
        <svg width="300" height="300" viewBox="0 0 300 300" className="relative -rotate-90">
          <circle cx="150" cy="150" r={R} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="14" />
          <motion.circle
            cx="150" cy="150" r={R}
            fill="none"
            stroke={info.accent}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            animate={{ strokeDashoffset: CIRC * (1 - progress) }}
            transition={{ duration: 0.5, ease: 'linear' }}
            style={{ filter: `drop-shadow(0 0 10px ${info.accent})` }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
          <span className="text-xs font-medium tracking-widest uppercase text-white/60 flex items-center gap-1.5">
            <PhaseIcon className="w-3.5 h-3.5" style={{ color: info.accent }} />
            {info.label}
          </span>
          <span className="text-6xl font-extrabold tabular-nums mt-1" style={{ textShadow: '0 2px 20px rgba(255,255,255,0.2)' }}>
            {mm}:{ss}
          </span>
          <span className="text-xs text-white/50 mt-2">
            {phase === 'focus' ? `Slot ${slot + 1} of ${TOTAL_SLOTS}` : 'Relax a little'}
          </span>
        </div>
      </motion.div>

      {/* 5 slot badges */}
      <div className="flex items-center gap-2.5">
        {Array.from({ length: TOTAL_SLOTS }, (_, i) => {
          const done = i < slot;
          return (
            <motion.div
              key={i}
              initial={false}
              animate={done ? { scale: [0.8, 1.25, 1] } : { scale: 1 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              className={`w-11 h-11 rounded-2xl flex items-center justify-center border backdrop-blur-md transition-colors duration-500 ${
                done
                  ? 'bg-amber-300/30 border-amber-200/70 shadow-[0_0_16px_rgba(253,230,138,0.5)]'
                  : 'bg-white/5 border-white/15'
              }`}
              title={done ? 'Completed' : `Slot ${i + 1}`}
            >
              {done ? (
                <Sparkles className="w-5 h-5 text-amber-200" />
              ) : (
                <Star className="w-5 h-5 text-white/25" />
              )}
            </motion.div>
          );
        })}
      </div>

      {completedAll && (
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-sm font-medium text-amber-200 flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4" /> Amazing! Full cycle complete — enjoy your long break.
        </motion.p>
      )}

      {/* Controls */}
      <div className="flex items-center gap-3">
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setRunning((r) => !r)}
          className="flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-white/90 text-slate-800 font-semibold shadow-glow hover:bg-white transition-colors"
        >
          {running ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
          {running ? 'Pause' : secondsLeft === total ? 'Start' : 'Resume'}
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={advance}
          className="flex items-center gap-2 px-5 py-3.5 rounded-2xl glass-strong text-white/90 text-sm font-medium hover:bg-white/15 transition-colors"
          title="Skip to break / next slot"
        >
          <SkipForward className="w-4 h-4" />
          Skip
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={reset}
          className="flex items-center gap-2 px-5 py-3.5 rounded-2xl glass-strong text-white/90 text-sm font-medium hover:bg-white/15 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Reset
        </motion.button>
      </div>

      {totalCompleted > 0 && (
        <p className="text-xs text-white/50">
          {zenMode ? 'Keep going — ' : ''}All-time sessions completed: <span className="text-amber-200 font-semibold">{totalCompleted}</span>
        </p>
      )}
    </div>
  );
}
