import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Music, Pause, Play, Volume2, VolumeX, X } from 'lucide-react';

type SoundId = 'lofi' | 'rain' | 'fire' | 'piano';

interface SoundDef {
  id: SoundId;
  name: string;
  emoji: string;
}

const SOUNDS: SoundDef[] = [
  { id: 'lofi', name: 'Lo-Fi Beats', emoji: '🎧' },
  { id: 'rain', name: 'Rain on Window', emoji: '🌧️' },
  { id: 'fire', name: 'Fireplace Crackles', emoji: '🔥' },
  { id: 'piano', name: 'Soft Piano', emoji: '🎹' },
];

/*
 * Ambient soundscape mixer synthesized with the Web Audio API.
 * Each "channel" builds its own node graph; no external audio files needed.
 */
function useAudioEngine() {
  const ctxRef = useRef<AudioContext | null>(null);
  const masterRef = useRef<GainNode | null>(null);
  const channelsRef = useRef<Partial<Record<SoundId, { gain: GainNode; stop: () => void }>>>({});
  const [playing, setPlaying] = useState(false);
  const [volumes, setVolumes] = useState<Record<SoundId, number>>({ lofi: 0.5, rain: 0.5, fire: 0.5, piano: 0.5 });
  const [muted, setMuted] = useState(false);

  const ensureCtx = () => {
    if (!ctxRef.current) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(ctx.destination);
      ctxRef.current = ctx;
      masterRef.current = master;
    }
    return { ctx: ctxRef.current!, master: masterRef.current! };
  };

  const startChannel = (id: SoundId, vol: number) => {
    const { ctx, master } = ensureCtx();
    if (channelsRef.current[id]) return;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    gain.connect(master);
    const nodes: AudioScheduledSourceNode[] = [];
    const stopFns: (() => void)[] = [];

    if (id === 'rain') {
      // filtered white noise = rainfall
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 1200;
      filter.Q.value = 0.6;
      const low = ctx.createBiquadFilter();
      low.type = 'lowpass';
      low.frequency.value = 3500;
      noise.connect(filter).connect(low).connect(gain);
      noise.start();
      nodes.push(noise);
    } else if (id === 'fire') {
      // low rumble + random pop crackles
      const bufferSize = ctx.sampleRate * 2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      const low = ctx.createBiquadFilter();
      low.type = 'lowpass';
      low.frequency.value = 300;
      const rumbleGain = ctx.createGain();
      rumbleGain.gain.value = 0.4;
      noise.connect(low).connect(rumbleGain).connect(gain);
      noise.start();
      nodes.push(noise);
      const crackleTimer = setInterval(() => {
        const pop = ctx.createBufferSource();
        const popBuf = ctx.createBuffer(1, ctx.sampleRate * 0.04, ctx.sampleRate);
        const pd = popBuf.getChannelData(0);
        for (let i = 0; i < pd.length; i++) pd[i] = (Math.random() * 2 - 1) * (1 - i / pd.length) ** 3;
        pop.buffer = popBuf;
        const pg = ctx.createGain();
        pg.gain.value = Math.random() * 0.8;
        pop.connect(pg).connect(gain);
        pop.start();
        pop.stop(ctx.currentTime + 0.05);
      }, 180);
      stopFns.push(() => clearInterval(crackleTimer));
    } else {
      // lofi / piano: soft synth chord loops with slight detune
      const chords: Record<string, number[][]> = {
        lofi: [[220, 277.2, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6], [164.8, 207.7, 246.9]],
        piano: [[261.6, 329.6, 392], [293.7, 370, 440], [220, 277.2, 329.6], [246.9, 311.1, 370]],
      };
      const seq = chords[id];
      let step = 0;
      let alive = true;
      const playChord = () => {
        if (!alive || ctx.state === 'closed') return;
        const notes = seq[step % seq.length];
        step++;
        notes.forEach((f, i) => {
          const osc = ctx.createOscillator();
          osc.type = id === 'lofi' ? 'triangle' : 'sine';
          osc.frequency.value = f * (id === 'lofi' ? (1 + (Math.random() - 0.5) * 0.01) : 1);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0, ctx.currentTime);
          g.gain.linearRampToValueAtTime(0.12 / notes.length, ctx.currentTime + 0.4);
          g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (id === 'piano' ? 2.4 : 1.8));
          osc.connect(g).connect(gain);
          osc.start(ctx.currentTime + i * 0.05);
          osc.stop(ctx.currentTime + 3);
        });
      };
      playChord();
      const interval = setInterval(playChord, id === 'piano' ? 2600 : 2000);
      stopFns.push(() => { alive = false; clearInterval(interval); });
    }

    channelsRef.current[id] = {
      gain,
      stop: () => {
        stopFns.forEach((fn) => fn());
        nodes.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } });
        gain.disconnect();
        delete channelsRef.current[id];
      },
    };
  };

  const toggle = () => {
    const { ctx } = ensureCtx();
    if (ctx.state === 'suspended') ctx.resume();
    if (playing) {
      Object.values(channelsRef.current).forEach((ch) => ch?.stop());
      setPlaying(false);
    } else {
      SOUNDS.forEach((s) => startChannel(s.id, volumes[s.id]));
      setPlaying(true);
    }
  };

  const setVolume = (id: SoundId, v: number) => {
    setVolumes((prev) => ({ ...prev, [id]: v }));
    const ch = channelsRef.current[id];
    if (ch) ch.gain.gain.value = v;
  };

  const toggleMute = () => {
    if (!masterRef.current) return;
    const next = !muted;
    masterRef.current.gain.value = next ? 0 : 0.9;
    setMuted(next);
  };

  useEffect(() => {
    return () => {
      Object.values(channelsRef.current).forEach((ch) => ch?.stop());
      ctxRef.current?.close();
    };
  }, []);

  return { playing, volumes, muted, toggle, setVolume, toggleMute };
}

export default function AudioMixer() {
  const [open, setOpen] = useState(false);
  const { playing, volumes, muted, toggle, setVolume, toggleMute } = useAudioEngine();

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-3">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="w-72 rounded-3xl glass-strong p-5 text-white"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold">Ambient Mixer</h3>
              <button onClick={() => setOpen(false)} className="p-1 rounded-full hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3.5">
              {SOUNDS.map((s) => (
                <div key={s.id}>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs font-medium flex items-center gap-1.5">
                      <span>{s.emoji}</span> {s.name}
                    </span>
                    <Volume2 className="w-3.5 h-3.5 text-white/60" />
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.01}
                    value={volumes[s.id]}
                    onChange={(e) => setVolume(s.id, Number(e.target.value))}
                    className="w-full"
                    style={{ ['--fill' as string]: `${volumes[s.id] * 100}%`, height: '6px' }}
                  />
                </div>
              ))}
            </div>
            <button
              onClick={toggleMute}
              className="mt-4 w-full flex items-center justify-center gap-2 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium transition-colors"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              {muted ? 'Unmute all' : 'Mute all'}
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-2">
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={toggle}
          className="w-12 h-12 rounded-2xl glass-strong flex items-center justify-center text-white shadow-glow"
          title={playing ? 'Pause ambient sounds' : 'Play ambient sounds'}
        >
          {playing ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setOpen((o) => !o)}
          className="w-12 h-12 rounded-2xl glass-strong flex items-center justify-center text-white shadow-glow relative"
          title="Ambient mixer"
        >
          <Music className="w-5 h-5" />
          {playing && (
            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
          )}
        </motion.button>
      </div>
    </div>
  );
}
