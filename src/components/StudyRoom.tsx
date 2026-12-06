import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookOpen, Coffee, Flame, Send, Sparkles, UserPlus, X } from 'lucide-react';

interface Friend {
  id: string;
  name: string;
  avatar: string;
  status: string;
  online: boolean;
  color: string;
}

interface Message {
  id: string;
  author: string;
  avatar: string;
  color: string;
  text: string;
  reactions: Record<string, number>;
}

const AVATAR_COLORS = ['bg-pink-400', 'bg-sky-400', 'bg-emerald-400', 'bg-amber-400', 'bg-violet-400', 'bg-rose-400'];
const QUICK_REACTIONS = ['💪', '☕', '🌟', '🔥'];

const SEED_FRIENDS: Friend[] = [
  { id: 'f1', name: 'Momo', avatar: '🐱', status: 'Focusing — Slot 2/5', online: true, color: AVATAR_COLORS[0] },
  { id: 'f2', name: 'Beary', avatar: '🧸', status: 'On Break', online: true, color: AVATAR_COLORS[3] },
  { id: 'f3', name: 'Bunny', avatar: '🐰', status: 'Focusing — Slot 4/5', online: true, color: AVATAR_COLORS[2] },
  { id: 'f4', name: 'Pengu', avatar: '🐧', status: 'Away', online: false, color: AVATAR_COLORS[1] },
];

const SEED_MESSAGES: Message[] = [
  { id: 'm1', author: 'Momo', avatar: '🐱', color: AVATAR_COLORS[0], text: 'just finished slot 1! these notes are tricky 📚', reactions: { '💪': 2 } },
  { id: 'm2', author: 'Beary', avatar: '🧸', color: AVATAR_COLORS[3], text: 'nice!! im on my break, making tea ☕', reactions: {} },
  { id: 'm3', author: 'Bunny', avatar: '🐰', color: AVATAR_COLORS[2], text: 'one more slot then long break, we got this 🌟', reactions: { '🔥': 3, '💪': 1 } },
];

const AMBIENT_CHAT = [
  "back from break, starting slot 3",
  "this lofi playlist is so calm rn",
  "anyone else on slot 4?",
  "good luck on the quiz section!",
  "feeling productive today ✨",
  "lets gooo almost done",
];

const QUOTES = [
  { text: "You didn't come this far to only come this far.", vibe: "lock in" },
  { text: "Small slots today, big glow-up tomorrow.", vibe: "trust the process" },
  { text: "Future you is watching. Make them proud.", vibe: "main character era" },
  { text: "Discipline is a flex. Motivation is a bonus.", vibe: "no excuses" },
  { text: "One focus session at a time. That's the cheat code.", vibe: "slow grind wins" },
  { text: "Doubt kills more dreams than failure ever will.", vibe: "bet on yourself" },
  { text: "You vs. you. And you're winning.", vibe: "unstoppable" },
  { text: "Study now, flex later.", vibe: "quiet grind" },
  { text: "Your only limit is the story you keep telling.", vibe: "rewrite it" },
  { text: "Consistency hits different. Keep showing up.", vibe: "every single day" },
];

let msgCounter = 100;

export default function StudyRoom() {
  const [friends, setFriends] = useState<Friend[]>(SEED_FRIENDS);
  const [messages, setMessages] = useState<Message[]>(SEED_MESSAGES);
  const [draft, setDraft] = useState('');
  const [showInvite, setShowInvite] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [quoteIdx, setQuoteIdx] = useState(() => Math.floor(Math.random() * QUOTES.length));
  const chatRef = useRef<HTMLDivElement>(null);

  // simulate friends chatting periodically
  useEffect(() => {
    const timer = setInterval(() => {
      setMessages((ms) => {
        const online = SEED_FRIENDS.filter((f) => f.online);
        const f = online[Math.floor(Math.random() * online.length)];
        const text = AMBIENT_CHAT[Math.floor(Math.random() * AMBIENT_CHAT.length)];
        return [...ms.slice(-30), { id: `m${msgCounter++}`, author: f.name, avatar: f.avatar, color: f.color, text, reactions: {} }];
      });
    }, 12000);
    return () => clearInterval(timer);
  }, []);

  // rotate the motivation quote every 15s
  useEffect(() => {
    const t = setInterval(() => setQuoteIdx((i) => (i + 1) % QUOTES.length), 15000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    chatRef.current?.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setMessages((ms) => [...ms, { id: `m${msgCounter++}`, author: 'You', avatar: '🐣', color: 'bg-rose-400', text, reactions: {} }]);
    setDraft('');
  };

  const react = (msgId: string, emoji: string) => {
    setMessages((ms) =>
      ms.map((m) =>
        m.id === msgId
          ? { ...m, reactions: { ...m.reactions, [emoji]: (m.reactions[emoji] || 0) + 1 } }
          : m
      )
    );
  };

  const addFriend = () => {
    const code = inviteCode.trim();
    if (!code) return;
    const names = ['Shiro', 'Kuro', 'Mochi', 'Tofu', 'Peach', 'Cocoa'];
    const name = names[Math.floor(Math.random() * names.length)];
    setFriends((fs) => [
      ...fs,
      {
        id: `f${Date.now()}`,
        name: `${name} (${code})`,
        avatar: '🐙',
        status: 'Just joined',
        online: true,
        color: AVATAR_COLORS[fs.length % AVATAR_COLORS.length],
      },
    ]);
    setInviteCode('');
    setShowInvite(false);
  };

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-white flex items-center gap-2">
          <BookOpen className="w-4 h-4 text-sky-200" /> Study Room &amp; Motivation
        </h3>
        <button
          onClick={() => setShowInvite(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium text-white/90 transition-colors"
        >
          <UserPlus className="w-3.5 h-3.5" /> Invite
        </button>
      </div>

      {/* Motivation quote */}
      <motion.div
        key={quoteIdx}
        initial={{ opacity: 0, y: 8, rotateX: -8 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-2xl p-4 bg-gradient-to-br from-pink-400/20 via-violet-400/15 to-sky-400/15 border border-white/15"
      >
        <p className="text-sm font-semibold text-white/95 leading-snug">“{QUOTES[quoteIdx].text}”</p>
        <div className="flex items-center justify-between mt-2.5">
          <span className="text-[10px] uppercase tracking-wider text-pink-200 font-bold flex items-center gap-1">
            <Flame className="w-3 h-3" /> {QUOTES[quoteIdx].vibe}
          </span>
          <button
            onClick={() => setQuoteIdx((i) => (i + 1) % QUOTES.length)}
            className="text-[11px] font-semibold text-white/70 hover:text-white px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
          >
            New quote
          </button>
        </div>
      </motion.div>

      {/* Friends list */}
      <div className="space-y-1.5">
        {friends.map((f) => (
          <motion.div
            key={f.id}
            layout
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors"
          >
            <span className={`w-8 h-8 rounded-full ${f.color} flex items-center justify-center text-sm relative shrink-0`}>
              {f.avatar}
              {f.online && (
                <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#1e1b3a]" />
              )}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">{f.name}</p>
              <p className="text-[11px] text-white/50 truncate flex items-center gap-1">
                {f.status.startsWith('Focusing') ? (
                  <Sparkles className="w-3 h-3 text-fuchsia-300" />
                ) : f.status === 'On Break' ? (
                  <Coffee className="w-3 h-3 text-sky-300" />
                ) : null}
                {f.status}
              </p>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Chat */}
      <div ref={chatRef} className="flex-1 overflow-y-auto max-h-56 space-y-2.5 pr-1">
        <AnimatePresence initial={false}>
          {messages.map((m) => (
            <motion.div
              key={m.id}
              layout
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`flex gap-2 ${m.author === 'You' ? 'flex-row-reverse' : ''}`}
            >
              <span className={`w-7 h-7 rounded-full ${m.color} flex items-center justify-center text-xs shrink-0 mt-0.5`}>
                {m.avatar}
              </span>
              <div className={`max-w-[75%] ${m.author === 'You' ? 'items-end' : ''}`}>
                <div className="px-3 py-2 rounded-2xl bg-white/10 text-xs text-white/90 leading-relaxed">
                  {m.text}
                </div>
                <div className={`flex items-center gap-1 mt-1 ${m.author === 'You' ? 'justify-end' : ''}`}>
                  {QUICK_REACTIONS.map((r) => (
                    <button
                      key={r}
                      onClick={() => react(m.id, r)}
                      className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/5 hover:bg-white/15 opacity-0 group-hover:opacity-100 transition-all hover:scale-110"
                      style={{ opacity: 0.55 }}
                    >
                      {r}
                    </button>
                  ))}
                  {Object.entries(m.reactions).map(([r, count]) => (
                    <button
                      key={r}
                      onClick={() => react(m.id, r)}
                      className="text-[10px] px-1.5 py-0.5 rounded-full bg-white/15 text-white hover:bg-white/25 transition-colors"
                    >
                      {r} {count}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Compose */}
      <div className="flex items-center gap-2">
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && send()}
          placeholder="Say something cozy..."
          className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/10 text-xs text-white placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/30 transition"
        />
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={send}
          className="w-9 h-9 rounded-xl bg-gradient-to-br from-pink-400 to-violet-400 flex items-center justify-center text-white shrink-0"
        >
          <Send className="w-4 h-4" />
        </motion.button>
      </div>

      {/* Invite modal */}
      <AnimatePresence>
        {showInvite && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
            onClick={() => setShowInvite(false)}
          >
            <motion.div
              initial={{ scale: 0.92, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.92, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs rounded-3xl glass-strong p-6 text-white"
            >
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-sm">Add Friend via Invite Code</h4>
                <button onClick={() => setShowInvite(false)} className="p-1 rounded-full hover:bg-white/10">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addFriend()}
                placeholder="e.g. STUDY-42"
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/10 text-sm placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-white/30"
              />
              <button
                onClick={addFriend}
                className="mt-4 w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-400 to-violet-400 text-sm font-semibold hover:opacity-90 transition-opacity"
              >
                Add to Study Room
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
