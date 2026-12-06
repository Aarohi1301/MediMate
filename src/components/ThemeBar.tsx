import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { SCENERIES, type SceneryId } from '@/lib/scenery';

interface Props {
  current: SceneryId;
  onChange: (id: SceneryId) => void;
}

const swatch: Record<SceneryId, string> = {
  cafe: 'from-[#4a2e3f] to-[#8a5a5f]',
  sakura: 'from-[#8a4a6b] to-[#ffd9a0]',
  night: 'from-[#0d1030] to-[#3a2a6b]',
  forest: 'from-[#1e3230] to-[#5d7a63]',
};

export default function ThemeBar({ current, onChange }: Props) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl glass-strong p-3 sm:p-4"
    >
      <p className="text-[11px] uppercase tracking-[0.2em] text-white/50 font-semibold px-1 mb-2.5">
        Themes
      </p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {SCENERIES.map((s) => {
          const active = s.id === current;
          return (
            <motion.button
              key={s.id}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onChange(s.id)}
              className={`relative flex items-center gap-2.5 px-3 py-2.5 rounded-2xl border text-left transition-colors duration-200 ${
                active
                  ? 'bg-white/20 border-white/40 shadow-glow'
                  : 'bg-white/5 border-white/10 hover:bg-white/12'
              }`}
            >
              <span className={`w-8 h-8 rounded-xl bg-gradient-to-br ${swatch[s.id]} flex items-center justify-center text-base shrink-0`}>
                {s.emoji}
              </span>
              <span className={`text-xs font-semibold leading-tight ${active ? 'text-white' : 'text-white/75'}`}>
                {s.name}
              </span>
              {active && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-pink-300 flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 text-[#3a2a4a]" strokeWidth={3} />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
