import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronDown, Image } from 'lucide-react';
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

export default function ScenerySwitcher({ current, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const active = SCENERIES.find((s) => s.id === current)!;

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 px-4 py-2.5 rounded-2xl glass text-sm font-medium text-white/90"
      >
        <Image className="w-4 h-4" />
        <span className="hidden sm:inline">{active.name}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="absolute right-0 mt-2 w-60 rounded-2xl glass-strong p-2 z-50"
          >
            {SCENERIES.map((s) => (
              <button
                key={s.id}
                onClick={() => { onChange(s.id); setOpen(false); }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-colors ${
                  s.id === current ? 'bg-white/20 text-white' : 'text-white/80 hover:bg-white/10'
                }`}
              >
                <span className={`w-8 h-8 rounded-lg bg-gradient-to-br ${swatch[s.id]} flex items-center justify-center text-base`}>
                  {s.emoji}
                </span>
                <span className="flex-1 text-left">{s.name}</span>
                {s.id === current && <Check className="w-4 h-4 text-emerald-300" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
