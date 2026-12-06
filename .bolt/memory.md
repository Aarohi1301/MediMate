# Project memory

## Product intent & audience

- MediMate — "Your Health, Connected." A health-risk screening web app for chronic diseases (Diabetes, Hypertension, Heart issues).
- Audience: general consumers checking their own risk + doctors viewing patient risk in a dashboard.
- Built for the Udbhav Hackathon, Healthcare Track (footer credit).
- Three pages with top navigation: Home, Check My Risk, Doctor Dashboard. All interactive elements must work; fully mobile responsive.

## Brand personality & voice

- Friendly, reassuring, clinical-but-approachable. Modern health-tech tone.
- Lucide icons only — no emojis anywhere in the UI.

## Visual design & UX direction

- Clean white background with soft teal, mint green, and light purple/lavender accents.
- Rounded cards, soft shadows, subtle animations (e.g., animated hero gradient, pulsing red-flag badge, animated score ring).
- Fonts: Poppins / Inter (Google Fonts import must be first line of CSS).
- Feature cards use Lucide icons: HeartPulse (Early Risk Score), Salad (Personalized Prevention), Stethoscope (Doctor Connected).
- Inputs styled as "nice cards": pill-style choices for gender/BP/sugar/smoking/exercise/diet, styled range slider for sleep (4–10).
- Risk level color coding: Low = green, Medium = orange, High = red. Red Flag badge appears only when score > 70.
- Result card pattern: big circular score ring, badge, "Top 3 Reasons" with point values, 3 personalized recommendations, "Consult Doctor" CTA.
- Interaction patterns:
  - Toast/banner popups at top of page for confirmations (e.g., green report-shared toast); auto-dismiss after a few seconds, closable via X.
  - Dashboard "View Report" opens a modal popup (score ring, risk badge, numbered risk factors with points, recommendations); closes via X, backdrop click, or Close button.
- Doctor dashboard: patient cards sorted by risk (desc), search bar filters by name or city.
- Theme/scenery switcher: a dedicated "Themes" section at the top of the page in its own row (no overlap with other content). Themes (Rainy Cozy Cafe, Cherry Blossom Sunset, Starry Night Library, Misty Forest Cabin) shown as glass cards — four-across on desktop, two-by-two on mobile. Active theme gets a glowing border + pink check badge; clicking switches the background instantly. Timer/dashboard panels sit below with clear spacing.
- Tech patterns: `@/` path alias for src imports; lucide-react is the only icon/UI dependency; Supabase used for persistence (risk check-ins + seeded demo patients).

## Decisions, constraints & rationale

- Risk scoring is real logic, shared module used by both the form and dashboard (not hardcoded per patient):
  - Start 10; +20 high BP; +15 high sugar; +15 smoking; +12 sleep <6h; +10 no exercise; +10 age >50; +8 junk diet; capped at 100.
- Risk levels: Low / Medium / High (thresholds consistent with demo scores: 22 = Low, 45 = Medium, 72 = High).
- Top 3 reasons ranked by points contributed, shown with actual point values.
- Recommendations generated dynamically from the user's own inputs, not static text.
- "Consult a Doctor" navigates to Doctor Dashboard with a report-shared toast; "Retake Check" clears the form to defaults.
- Doctor dashboard patients (Priya 72 High; Rahul 45 Medium; Ananya 22 Low) are seeded in the database and load live via the shared scoring logic; View Report uses the modal.
- Form collects a name field in addition to the 9 specified inputs (age, gender, BP, sugar, smoking, sleep hours, exercise, diet, city).
- Theme picker was converted from a dropdown to an always-visible top theme bar to eliminate overlap with the timer/panels — user explicitly wants top sections to never overlap.

## Open questions & assumptions

- Assumed Medium threshold spans roughly 31–70 and High is >70; exact cutoffs not user-specified.
- Assumed demo patients can be replaced/extended via the database; dashboard is data-driven rather than hardcoded.
- No authentication for the doctor dashboard yet — it's a public demo page.
- City input is stored/searchable but does not yet affect the risk score.
- No persistence strategy defined for anonymous check-ins beyond saving them to the database.
- Possible context conflict: latest turn described a timer/scenery-switcher page (themes: Rainy Cozy Cafe, etc.) that doesn't match the MediMate pages above — confirm whether the theme bar belongs to MediMate or a separate screen/feature before reusing these details.