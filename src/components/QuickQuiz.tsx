import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Check, ChevronLeft, ChevronRight, Layers, Plus, Wand2, X } from 'lucide-react';

interface QuizCard {
  id: string;
  question: string;
  answer: string;
  options: string[];
}

const SAMPLE_DECKS: Record<string, QuizCard[]> = {
  'Biology Basics': [
    { id: 'b1', question: 'What organelle is the powerhouse of the cell?', answer: 'Mitochondria', options: ['Nucleus', 'Mitochondria', 'Ribosome', 'Golgi body'] },
    { id: 'b2', question: 'What molecule carries genetic information?', answer: 'DNA', options: ['RNA', 'ATP', 'DNA', 'Lipid'] },
    { id: 'b3', question: 'Process plants use to make food?', answer: 'Photosynthesis', options: ['Respiration', 'Photosynthesis', 'Digestion', 'Osmosis'] },
  ],
  'World Capitals': [
    { id: 'c1', question: 'Capital of Japan?', answer: 'Tokyo', options: ['Osaka', 'Kyoto', 'Tokyo', 'Seoul'] },
    { id: 'c2', question: 'Capital of Canada?', answer: 'Ottawa', options: ['Toronto', 'Vancouver', 'Montreal', 'Ottawa'] },
    { id: 'c3', question: 'Capital of Australia?', answer: 'Canberra', options: ['Sydney', 'Melbourne', 'Canberra', 'Perth'] },
  ],
  'Math Flash': [
    { id: 'm1', question: 'What is 12 × 8?', answer: '96', options: ['86', '96', '104', '108'] },
    { id: 'm2', question: 'What is the square root of 144?', answer: '12', options: ['11', '12', '13', '14'] },
    { id: 'm3', question: 'What is 15% of 200?', answer: '30', options: ['15', '25', '30', '35'] },
  ],
};

const STORAGE_KEY = 'pomodoro-quiz-cards';

function loadCustom(): QuizCard[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

type Mode = 'deck' | 'flash' | 'quiz';

export default function QuickQuiz() {
  const [custom, setCustom] = useState<QuizCard[]>(loadCustom);
  const [deckName, setDeckName] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>('deck');
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [showBuilder, setShowBuilder] = useState(false);
  const [q, setQ] = useState('');
  const [a, setA] = useState('');

  const allCards = deckName ? [...(SAMPLE_DECKS[deckName] || []), ...custom] : custom;
  const card = allCards[cardIdx];

  const saveCustom = (next: QuizCard[]) => {
    setCustom(next);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  };

  const addCard = () => {
    if (!q.trim() || !a.trim()) return;
    saveCustom([{ id: crypto.randomUUID(), question: q.trim(), answer: a.trim(), options: [] }, ...custom]);
    setQ('');
    setA('');
  };

  const pickDeck = (name: string | null) => {
    setDeckName(name);
    setMode(name ? 'flash' : 'deck');
    setCardIdx(0);
    setFlipped(false);
    setPicked(null);
    setScore({ correct: 0, total: 0 });
  };

  const nextCard = () => {
    setFlipped(false);
    setPicked(null);
    setCardIdx((i) => (i + 1) % Math.max(1, allCards.length));
  };

  const prevCard = () => {
    setFlipped(false);
    setPicked(null);
    setCardIdx((i) => (i - 1 + allCards.length) % Math.max(1, allCards.length));
  };

  const answer = (opt: string) => {
    if (picked || !card) return;
    setPicked(opt);
    const correct = opt === card.answer;
    setScore((s) => ({ correct: s.correct + (correct ? 1 : 0), total: s.total + 1 }));
  };

  const options = card
    ? card.options.length > 0
      ? card.options
      : shuffle([card.answer, ...distractors(card.answer)])
    : [];

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white flex items-center gap-2">
          <Layers className="w-4 h-4 text-fuchsia-200" /> Quick Quiz
        </h3>
        <button
          onClick={() => setShowBuilder((s) => !s)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white/90 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Build
        </button>
      </div>

      {/* Builder */}
      <AnimatePresence>
        {showBuilder && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="rounded-2xl bg-white/5 border border-white/10 p-3.5 space-y-2.5">
              <p className="text-xs text-white/60 flex items-center gap-1.5">
                <Wand2 className="w-3.5 h-3.5 text-fuchsia-200" /> Add your own flashcard
              </p>
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Question..."
                className="w-full px-3 py-2 rounded-xl bg-white/10 text-xs text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/25"
              />
              <input
                value={a}
                onChange={(e) => setA(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addCard()}
                placeholder="Answer..."
                className="w-full px-3 py-2 rounded-xl bg-white/10 text-xs text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/25"
              />
              <button
                onClick={addCard}
                className="w-full py-2 rounded-xl bg-gradient-to-r from-fuchsia-400 to-pink-400 text-xs font-semibold text-white hover:opacity-90 transition-opacity"
              >
                Add Card ({custom.length} custom)
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {mode === 'deck' && (
        <div className="space-y-2">
          <p className="text-xs text-white/60">Choose a deck to review:</p>
          {Object.keys(SAMPLE_DECKS).map((name) => (
            <button
              key={name}
              onClick={() => pickDeck(name)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/12 border border-white/10 text-sm text-white/90 transition-colors"
            >
              <BookOpen className="w-4 h-4 text-fuchsia-200" />
              <span className="flex-1 text-left">{name}</span>
              <ChevronRight className="w-4 h-4 text-white/40" />
            </button>
          ))}
          {custom.length > 0 && (
            <button
              onClick={() => pickDeck(null)}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/12 border border-white/10 text-sm text-white/90 transition-colors"
            >
              <Layers className="w-4 h-4 text-amber-200" />
              <span className="flex-1 text-left">My Cards</span>
              <span className="text-xs text-white/50">{custom.length}</span>
            </button>
          )}
        </div>
      )}

      {mode !== 'deck' && card && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-white/50">
            <button onClick={() => pickDeck(null)} className="flex items-center gap-1 hover:text-white/80">
              <ChevronLeft className="w-3.5 h-3.5" /> All decks
            </button>
            <div className="flex gap-1">
              <button
                onClick={() => setMode('flash')}
                className={`px-2.5 py-1 rounded-lg transition-colors ${mode === 'flash' ? 'bg-white/20 text-white' : 'bg-white/5 text-white/60'}`}
              >
                Flashcard
              </button>
              <button
                onClick={() => setMode('quiz')}
                className={`px-2.5 py-1 rounded-lg transition-colors ${mode === 'quiz' ? 'bg-white/20 text-white' : 'bg-white/5 text-white/60'}`}
              >
                Quiz Me
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {mode === 'flash' ? (
              <motion.button
                key={`flash-${card.id}-${cardIdx}`}
                initial={{ opacity: 0, rotateY: -15 }}
                animate={{ opacity: 1, rotateY: 0 }}
                exit={{ opacity: 0, rotateY: 15 }}
                onClick={() => setFlipped((f) => !f)}
                className="w-full min-h-32 rounded-2xl bg-gradient-to-br from-white/15 to-white/5 border border-white/20 p-5 flex flex-col items-center justify-center text-center hover:from-white/20 transition-all"
              >
                {!flipped ? (
                  <>
                    <p className="text-sm text-white/90">{card.question}</p>
                    <span className="mt-3 text-[10px] uppercase tracking-wider text-white/40">tap to flip</span>
                  </>
                ) : (
                  <>
                    <p className="text-base font-semibold text-emerald-200">{card.answer}</p>
                    <span className="mt-3 text-[10px] uppercase tracking-wider text-white/40">tap to flip back</span>
                  </>
                )}
              </motion.button>
            ) : (
              <motion.div
                key={`quiz-${card.id}-${cardIdx}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-2.5"
              >
                <p className="text-sm text-white/90">{card.question}</p>
                {options.map((opt) => {
                  const isPicked = picked === opt;
                  const isAnswer = opt === card.answer;
                  const style = !picked
                    ? 'bg-white/8 hover:bg-white/16 border-white/15'
                    : isAnswer
                    ? 'bg-emerald-400/20 border-emerald-300/60'
                    : isPicked
                    ? 'bg-rose-400/20 border-rose-300/60'
                    : 'bg-white/5 border-white/10 opacity-50';
                  return (
                    <button
                      key={opt}
                      onClick={() => answer(opt)}
                      className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-xs text-white/90 transition-all ${style}`}
                    >
                      {opt}
                      {picked && isAnswer && <Check className="w-3.5 h-3.5 text-emerald-300" />}
                      {picked && isPicked && !isAnswer && <X className="w-3.5 h-3.5 text-rose-300" />}
                    </button>
                  );
                })}
                {picked && (
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs text-white/60">
                      Score: {score.correct}/{score.total}
                    </span>
                    <button
                      onClick={nextCard}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 text-xs font-medium text-white"
                    >
                      Next <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {mode === 'flash' && (
            <div className="flex items-center justify-between">
              <button onClick={prevCard} className="p-2 rounded-xl bg-white/8 hover:bg-white/15 text-white/80">
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs text-white/50">
                {cardIdx + 1} / {allCards.length}
              </span>
              <button onClick={nextCard} className="p-2 rounded-xl bg-white/8 hover:bg-white/15 text-white/80">
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {mode !== 'deck' && !card && (
        <p className="text-sm text-white/40 text-center py-6">No cards yet — build some above.</p>
      )}
    </div>
  );
}

/* deterministic-ish playful wrong options for custom cards with no options list */
function distractors(answer: string): string[] {
  const pool = ['Hmm...', 'Not sure', '42', 'Maybe?', 'Next time!'];
  return pool.filter((p) => p !== answer).slice(0, 3);
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
