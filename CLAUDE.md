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
   - **Salary is fixed from real data** (`src/data/salary.ts`, Doximity 2026 Physician Compensation Report, converted with `salaryToRating`, $250k = 1, $625k+ = 10). Not editable for the default specialties; editable for specialties the student adds. Cite the source on screen. Update the figures yearly when a new report comes out.
3. **Results.** Ranked list from `rankSpecialties`. Show each total (0-100) and a per-criterion breakdown bar so students see why a specialty ranked where it did. Show excluded specialties in a separate section below, with the `reasons` text.
4. **Advanced (optional room before Results, all toggles off by default).** Toggles that feed the `config` argument:
   - Must-have filter, for example "Lifestyle at least 7, unless Salary is 10". Maps to `filters`.
   - Salary threshold curve. Maps to `curves.salary` with `{ type: "threshold", at, floor }`.
   - A "Use my preset" button that loads `MANDY_STYLE_CONFIG`.
   Default is `DEFAULT_CONFIG` (plain weighted sum) so the basic experience stays simple.

## Rules
- All scoring goes through `scoreSpecialty` / `rankSpecialties`. No scoring math in components.
- Keep scoring logic pure and separate from UI so more economics concepts can be added later (new curve types, new filter types) without touching components.
- Mobile-friendly and keyboard accessible.
- Add a short note on the Results screen that rankings come from the student's own inputs and are a decision aid, not advice.

## Design
Original wizard-academy theme (no Harry Potter names, crests or marks). The student pushes open a castle gate, enters the Great Hall, and visits four rooms: Chamber of Scales (weights), The Ledger (ratings), The Locked Grimoire (optional advanced rules), The Matching Ceremony (results). Mortimer, the Matching Hat, narrates each room and announces the top specialty. Scenes use URL hashes (`#hall`, `#scales`, `#ledger`, `#grimoire`, `#ceremony`). Light theme: white sky with a warm glow, faint clouds and gold sparkles; text in ink and deep gold. Respect `prefers-reduced-motion`.

## Later (do not build yet)
More economics concepts: diminishing marginal utility, opportunity cost of training years, risk-adjusted value, indifference points ("what would it take to change your mind").
