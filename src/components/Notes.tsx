import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckSquare, Plus, StickyNote, Square, Trash2, X } from 'lucide-react';

interface Note {
  id: string;
  text: string;
  color: string;
  items: { text: string; done: boolean }[];
  createdAt: number;
}

const NOTE_COLORS = [
  { id: 'yellow', bg: 'bg-amber-100', ring: 'border-amber-300', dot: 'bg-amber-300' },
  { id: 'pink', bg: 'bg-pink-100', ring: 'border-pink-300', dot: 'bg-pink-300' },
  { id: 'mint', bg: 'bg-emerald-100', ring: 'border-emerald-300', dot: 'bg-emerald-300' },
  { id: 'lavender', bg: 'bg-violet-100', ring: 'border-violet-300', dot: 'bg-violet-300' },
  { id: 'blue', bg: 'bg-sky-100', ring: 'border-sky-300', dot: 'bg-sky-300' },
];

const STORAGE_KEY = 'pomodoro-notes';

function loadNotes(): Note[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export default function Notes() {
  const [notes, setNotes] = useState<Note[]>(loadNotes);
  const [newNote, setNewNote] = useState('');
  const [pickedColor, setPickedColor] = useState(NOTE_COLORS[0].id);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  const color = NOTE_COLORS.find((c) => c.id === pickedColor)!;

  const addNote = () => {
    const text = newNote.trim();
    if (!text) return;
    setNotes((n) => [
      { id: crypto.randomUUID(), text, color: pickedColor, items: [], createdAt: Date.now() },
      ...n,
    ]);
    setNewNote('');
  };

  const addItem = (noteId: string, text: string) => {
    if (!text.trim()) return;
    setNotes((ns) =>
      ns.map((n) =>
        n.id === noteId
          ? { ...n, items: [...n.items, { text: text.trim(), done: false }] }
          : n
      )
    );
  };

  const toggleItem = (noteId: string, idx: number) => {
    setNotes((ns) =>
      ns.map((n) =>
        n.id === noteId
          ? { ...n, items: n.items.map((it, i) => (i === idx ? { ...it, done: !it.done } : it)) }
          : n
      )
    );
  };

  const removeItem = (noteId: string, idx: number) => {
    setNotes((ns) =>
      ns.map((n) =>
        n.id === noteId ? { ...n, items: n.items.filter((_, i) => i !== idx) } : n
      )
    );
  };

  const deleteNote = (noteId: string) => {
    setNotes((ns) => ns.filter((n) => n.id !== noteId));
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white flex items-center gap-2">
          <StickyNote className="w-4 h-4 text-amber-200" /> Study Notes
        </h3>
        <span className="text-xs text-white/50">{notes.length} saved</span>
      </div>

      {/* New note composer */}
      <div className={`rounded-2xl border ${color.ring} ${color.bg} p-3 shadow-soft`}>
        <textarea
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          placeholder="Jot down a thought, formula, or to-do..."
          rows={2}
          className="w-full bg-transparent resize-none text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none"
        />
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center gap-1.5">
            {NOTE_COLORS.map((c) => (
              <button
                key={c.id}
                onClick={() => setPickedColor(c.id)}
                className={`w-5 h-5 rounded-full ${c.dot} transition-all ${pickedColor === c.id ? 'ring-2 ring-offset-1 ring-slate-400 scale-110' : 'opacity-60 hover:opacity-100'}`}
                title={`${c.id} sticky note`}
              />
            ))}
          </div>
          <button
            onClick={addNote}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 text-white text-xs font-medium hover:bg-slate-800 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Add
          </button>
        </div>
      </div>

      {/* Notes wall */}
      <div className="flex-1 overflow-y-auto max-h-80 pr-1 space-y-3">
        <AnimatePresence>
          {notes.map((note) => {
            const c = NOTE_COLORS.find((x) => x.id === note.color)!;
            return (
              <motion.div
                key={note.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.85 }}
                transition={{ duration: 0.2 }}
                className={`rounded-2xl border ${c.ring} ${c.bg} p-3.5 shadow-soft relative group`}
              >
                <button
                  onClick={() => deleteNote(note.id)}
                  className="absolute top-2 right-2 p-1 rounded-lg text-slate-400 opacity-0 group-hover:opacity-100 hover:text-rose-500 transition-all"
                  title="Delete note"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <p className="text-sm text-slate-700 whitespace-pre-wrap pr-6">{note.text}</p>

                {/* checklist */}
                {note.items.length > 0 && (
                  <ul className="mt-2.5 space-y-1.5">
                    {note.items.map((it, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm group/item">
                        <button onClick={() => toggleItem(note.id, i)} className="shrink-0">
                          {it.done ? (
                            <CheckSquare className="w-4 h-4 text-emerald-600" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-400" />
                          )}
                        </button>
                        <span className={`flex-1 text-slate-600 ${it.done ? 'line-through opacity-50' : ''}`}>
                          {it.text}
                        </span>
                        <button
                          onClick={() => removeItem(note.id, i)}
                          className="p-0.5 text-slate-300 opacity-0 group-hover/item:opacity-100 hover:text-rose-500 transition-all"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <AddChecklist onAdd={(text) => addItem(note.id, text)} />
              </motion.div>
            );
          })}
        </AnimatePresence>
        {notes.length === 0 && (
          <p className="text-center text-sm text-white/40 py-6">
            No notes yet — write something cozy above.
          </p>
        )}
      </div>
    </div>
  );
}

function AddChecklist({ onAdd }: { onAdd: (text: string) => void }) {
  const [val, setVal] = useState('');
  return (
    <div className="mt-2.5 flex items-center gap-1.5 opacity-60 hover:opacity-100 transition-opacity">
      <Plus className="w-3.5 h-3.5 text-slate-400" />
      <input
        value={val}
        onChange={(e) => setVal(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            onAdd(val);
            setVal('');
          }
        }}
        placeholder="add checklist item + Enter"
        className="flex-1 bg-transparent text-xs text-slate-500 placeholder:text-slate-400 focus:outline-none border-b border-dashed border-slate-300 pb-0.5"
      />
    </div>
  );
}
