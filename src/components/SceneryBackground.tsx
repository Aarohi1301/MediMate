import type { SceneryId } from '@/lib/scenery';

/* Full-screen gradient + lighting per scenery; canvas particles layer on top. */
export default function SceneryBackground({ id }: { id: SceneryId }) {
  const themes: Record<SceneryId, { bg: string; glow: string; glowPos: string }> = {
    cafe: {
      bg: 'linear-gradient(180deg, #2b1f33 0%, #4a2e3f 40%, #6b3a4b 70%, #8a5a5f 100%)',
      glow: 'radial-gradient(circle, rgba(255, 196, 120, 0.30) 0%, rgba(255, 160, 90, 0.08) 45%, transparent 70%)',
      glowPos: '30% 70%',
    },
    sakura: {
      bg: 'linear-gradient(180deg, #3a2352 0%, #8a4a6b 30%, #d4748a 60%, #ffb199 85%, #ffd9a0 100%)',
      glow: 'radial-gradient(circle, rgba(255, 200, 150, 0.35) 0%, rgba(255, 160, 130, 0.1) 50%, transparent 75%)',
      glowPos: '50% 85%',
    },
    night: {
      bg: 'linear-gradient(180deg, #0d1030 0%, #1a1f4b 45%, #2a2159 75%, #3a2a6b 100%)',
      glow: 'radial-gradient(circle, rgba(255, 190, 110, 0.22) 0%, rgba(255, 150, 80, 0.06) 40%, transparent 65%)',
      glowPos: '75% 80%',
    },
    forest: {
      bg: 'linear-gradient(180deg, #1e3230 0%, #2e4a42 40%, #43604f 70%, #5d7a63 100%)',
      glow: 'radial-gradient(circle, rgba(255, 220, 140, 0.25) 0%, rgba(255, 190, 100, 0.07) 45%, transparent 70%)',
      glowPos: '50% 75%',
    },
  };
  const t = themes[id];

  return (
    <div className="fixed inset-0 z-0 transition-all duration-1000" style={{ background: t.bg }}>
      <div
        className="absolute inset-0 transition-all duration-1000"
        style={{ background: t.glow, backgroundPosition: t.glowPos }}
      />
      {/* soft vignette */}
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at center, transparent 50%, rgba(0,0,0,0.25) 100%)' }}
      />
    </div>
  );
}
