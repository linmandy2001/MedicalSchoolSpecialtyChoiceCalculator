# Specialty Chooser

A web app that helps med students choose a specialty with a weighted decision matrix.

## Stack
Vite + React + TypeScript + Tailwind. No backend. State in localStorage. Deploy to Vercel (static build, `npm run build`, output `dist`).

## Setup
1. Scaffold the Vite React TS project and add Tailwind.
2. Put `scoring.ts` (attached, already written and tested) at `src/scoring.ts`. Do not rewrite it. Build the UI around it.

## Criteria (each rated 1-10 per specialty)
- Passion
- Lifestyle
- Salary
- Prestige
- Investment time and path (training length, match difficulty, and risk; 10 = easiest, shortest, lowest risk)

## Screens
1. **Weights.** One slider per criterion. Show live percentages that always total 100%. Use `normalizeWeights` from scoring.ts.
2. **Ratings.** Grid of specialties (rows) by criteria (columns), editable. Pre-fill about 20 specialties with sample ratings, clearly labeled as editable defaults, not facts.
   - **Salary is fixed from real data** (`src/data/salary.ts`, Doximity 2026 Physician Compensation Report, converted with `salaryToRating`, $250k = 1, $625k+ = 10). Locked by default; the student can tap Edit to use their own number (`salaryCustom`) and ↺ to go back to the data. Specialties the student adds always use their own rating. Cite the source on screen. Update the figures yearly when a new report comes out.
3. **Results.** Ranked list from `rankSpecialties`. Show each total (0-100) and a per-criterion breakdown bar so students see why a specialty ranked where it did. Show excluded specialties in a separate section below, with the `reasons` text.
4. **Advanced (optional room before Results, all toggles off by default).** Toggles that feed the `config` argument:
   - Must-have filter, for example "Lifestyle at least 7, unless Salary is 10". Maps to `filters`.
   - Salary threshold curve. Maps to `curves.salary` with `{ type: "threshold", at, floor }`.
   - A "Use my preset" button that loads `MANDY_STYLE_CONFIG`.
   Default is `DEFAULT_CONFIG` (plain weighted sum) so the basic experience stays simple.

5. **Loan calculator (reference page, `#loans`, not one of the four steps).** The student enters loans, interest rate, graduation age, residency payments, share of attending pay set aside and investment return. A chart shows net worth by age for one specialty (payoff and $1M markers), and a printable cheat sheet compares every specialty with salary data. Math lives in `src/finance.ts` (pure); typical training years in `src/data/training.ts`. Not part of the ranking. Ignores taxes, raises and forgiveness, and says so on screen.

## Rules
- All scoring goes through `scoreSpecialty` / `rankSpecialties`. No scoring math in components.
- Keep scoring logic pure and separate from UI so more economics concepts can be added later (new curve types, new filter types) without touching components.
- Mobile-friendly and keyboard accessible.
- Add a short note on the Results screen that rankings come from the student's own inputs and are a decision aid, not advice.

## Design
Clean, modern, light and bright product style (think Lovable templates): Inter font, near-white page (#fbfbfd), white rounded cards, black and white pill buttons, and one bright pastel gradient hero per step (lavender, aqua, peach, violet; mint for the loan page). All heroes are light with dark text. Gradient text (`.text-candy`) only for big display words. No fantasy styling (no parchment, candles, gold lettering or medieval fonts).
- Home page, then four steps: Priorities (weights), Ratings, Must-haves (optional advanced rules), Your match (results). Hashes: `#scales`, `#ledger`, `#grimoire`, `#ceremony`.
- Mortimer, the Matching Hat, is a flat indigo hat with a Rod of Asclepius badge on its band. He is animated: floats, blinks, eyes follow the pointer, sparkles twinkle, hops when tapped, wobbles while thinking, and celebrates (happy eyes, hop) when he announces the top match. He appears as a chat avatar on each step.
- Each specialty has an icon badge (`src/magic/SpecialtyIcon.tsx`, Lucide icons plus a custom chest X-ray), shown big on the match reveal (with confetti) and small in the ranking, Ratings table and home card. Added specialties get one by keywords in their name, else a stethoscope. Footer credit: "Developed by Mandy Lin, a Software Engineer and Businesswoman, who knows absolutely nothing about Medical School or Medical Careers. Development of specialty choice formula advised and created by her peers in the medical field."
- Medical symbol: Rod of Asclepius (`src/magic/Rod.tsx`), for both MD and DO. Don't use AMA/AOA logos.
- Respect `prefers-reduced-motion`.

## Later (do not build yet)
More economics concepts: diminishing marginal utility, opportunity cost of training years, risk-adjusted value, indifference points ("what would it take to change your mind").
