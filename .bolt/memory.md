# Project memory

## Product intent & audience

- App is a study/focus room (Pomodoro-style) with themed scenery, friends/chat, motivation, and a games arcade for breaks. Audience: students/young users (Gen Z tone resonates).
- Core loop: 25-min focus slots followed by breaks (5 or 15 min), tracked by a timer that exposes its current phase to other panels.
- (Prior MediMate health-screening context exists but conflicts with current Study Room direction — see open questions.)

## Brand personality & voice

- Friendly, modern health/tech tone; Gen Z-flavored casual copy works ("main character energy", "quiet grind").
- Lucide icons only — no emojis anywhere in the UI.

## Visual design & UX direction

- Clean white background with soft teal, mint green, light purple/lavender accents; pink-violet gradients for motivational cards.
- Rounded cards, soft shadows, subtle animations (gradient hero, pulsing badges, flip animations for rotating quotes).
- Fonts: Poppins / Inter (Google Fonts import must be first line of CSS).
- Toast/banner confirmations at top of page, auto-dismiss, closable via X.
- Theme picker: dedicated "Themes" row at top, never overlapping other content; glass cards (4-across desktop, 2×2 mobile); active theme gets glowing border + pink check badge.
- Layout rule: top sections must never overlap; panels stacked with clear spacing (Themes → Timer/Study → Motivation → Arcade).

## Decisions, constraints & rationale

- **Break Arcade**: three games — Catch the Stars (existing), Tic Tac Toe (CPU opponent that blocks/wins; tracks all-time win count), Maze Runner (new maze per round; arrows/WASD/on-screen mobile controls; timed with stars 1–3 and best-time record).
- **Strict deadline rule**: games are hard-locked to break time only. During a 25-min focus slot, all game cards are dimmed with a padlock and unclickable ("Locked until break"). When break starts, panel switches to "Unlocked" with a live countdown of break time remaining. Focus resume instantly relocks games and replaces mid-game view with the locked list.
- Timer reports its phase to the arcade for this gating.
- High scores / win counts persist in local storage across sessions.
- Tech patterns: `@/` path alias for src imports; lucide-react as only icon/UI dependency; Supabase for persistence.

## Open questions & assumptions

- No authentication for any feature yet (e.g., friends/chat is demo-level).
- Unresolved context conflict: earlier MediMate health-screening memory (risk scoring, doctor dashboard, seeded patients) doesn't match the current Study Room app — confirm whether it's a separate project/screen before reusing those details.