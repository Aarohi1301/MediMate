import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, Sparkles } from 'lucide-react';
import SceneryBackground from '@/components/SceneryBackground';
import SceneryCanvas from '@/components/SceneryCanvas';
import ThemeBar from '@/components/ThemeBar';
import AudioMixer from '@/components/AudioMixer';
import PomodoroTimer, { type TimerState } from '@/components/PomodoroTimer';
import GamesArcade from '@/components/GamesArcade';
import Notes from '@/components/Notes';
import StudyRoom from '@/components/StudyRoom';
import QuickQuiz from '@/components/QuickQuiz';
import type { SceneryId } from '@/lib/scenery';

export default function PomodoroPage() {
  const [scenery, setScenery] = useState<SceneryId>('sakura');
  const [zenMode, setZenMode] = useState(false);
  const [timerState, setTimerState] = useState<TimerState | null>(null);
  const handleTimerState = useCallback((s: TimerState) => setTimerState(s), []);

  return (
    <div className="relative min-h-screen text-white">
      <SceneryBackground id={scenery} />
      <SceneryCanvas id={scenery} />

      {/* Top bar */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-6 flex items-center justify-between gap-3">
        <motion.h1
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-lg font-bold flex items-center gap-2 drop-shadow"
        >
          <Sparkles className="w-5 h-5 text-pink-200" />
          Study<span className="text-pink-200">Corner</span>
        </motion.h1>
        <motion.button
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => setZenMode((z) => !z)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-2xl glass text-sm font-medium text-white/90"
          title="Zen Mode: just the scenery and timer"
        >
          {zenMode ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          <span className="hidden sm:inline">{zenMode ? 'Exit Zen' : 'Zen Mode'}</span>
        </motion.button>
      </div>

      {/* Themes section — its own row below the title, never overlapping */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 mt-4">
        <ThemeBar current={scenery} onChange={setScenery} />
      </div>

      {/* Main content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-8">
        <motion.div layout className="grid lg:grid-cols-3 gap-5 items-start">
          {/* Timer column */}
          <motion.section
            layout
            className={`lg:sticky lg:top-8 ${zenMode ? 'lg:col-span-3' : 'lg:col-span-1'} rounded-3xl glass p-6 sm:p-8 flex justify-center`}
          >
            <PomodoroTimer zenMode={zenMode} onStateChange={handleTimerState} />
          </motion.section>

          {/* Dashboard bento grid — hidden in Zen Mode */}
          {!zenMode && (
            <motion.div
              layout
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="lg:col-span-2 grid md:grid-cols-2 gap-5"
            >
              <section className="rounded-3xl glass-strong p-5 md:row-span-1">
                <StudyRoom />
              </section>
              <section className="rounded-3xl glass-strong p-5">
                <QuickQuiz />
              </section>
              <section className="rounded-3xl glass-strong p-5">
                <Notes />
              </section>
              <section className="rounded-3xl glass-strong p-5">
                <GamesArcade timerState={timerState} />
              </section>
            </motion.div>
          )}
        </motion.div>
      </div>

      <AudioMixer />
    </div>
  );
}
