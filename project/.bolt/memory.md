# Project memory

## Product intent & audience

- **REMEMBER** — personal memory assistant web app. Tagline: "Never lose a thought again."
- Helps users save, organize, search, and remember everyday important things.
- Audience: general consumers on Android phones, tablets, desktops; mobile-first is a core requirement.
- Complete MVP first, no payments or ads. Structure kept easy to maintain and ready for future native Android wrapping.
- Professional, production-ready feel is an explicit recurring bar; every feature must be wired and every button functional — no placeholder/sample behaviour.

## Brand personality & voice

- Premium, calm, professional app-like experience — not a landing page, not cookie cutter.
- Warm, assistant-style tone: time-of-day greeting on dashboard ("Good morning…"), reassuring copy ("keeping X memories safe", "Never lose a thought again").

## Visual design & UX direction

- Clean, modern, calm colour palette; production-worthy aesthetic.
- Mobile-first responsive: bottom navigation bar on phones, floating + button on desktop.
- Home dashboard: greeting, count line, stat tiles with icons (memories, favourites, overdue), "Upcoming reminders" and red "Overdue reminders" panels linking to memories.
- Quick capture: one-line input at top of dashboard; saves with today's date plus green confirmation toast; full form for detailed entries.
- Shared `CategoryIcon` component used consistently on chips, cards, filters — colour-coded icons (heart, briefcase, lightbulb, cake, etc.).
- Add/edit modal: title, description, category (Personal, Work, Ideas, People, Birthdays, Important, Other), memory date, optional reminder date/time.
- Category filter chips; search matches titles and descriptions; favourites toggle; pinned memories float to top.
- Month calendar with coloured dots; tapping a day shows entries and a working "Add on this day" button (form pre-filled with that date); entries in day list open for editing when tapped.
- Toasts on save/edit/delete confirm every action visibly succeeds.
- Dark/light mode toggle in header, persisted; theme state lives in app shell only (fixed a dual-state bug — never duplicate theme state).
- Delete requires confirmation; optimistic updates roll back with an error toast if save/delete fails after connection loss.
- Auth screen polished to match premium aesthetic.
- Avoid: fake/sample functionality, unwired affordances, duplicate state for the same concern, stray duplicated JSX after edits.

## Decisions, constraints & rationale

- Stack: Vite + React, JSX, Tailwind, lucide-react icons, `@/` path alias (global build rules in `.bolt/prompt` — not restated here).
- Backend: Supabase (hosted Postgres) for persistent, per-user memory storage; realtime sync enabled (table added to realtime publication) — multi-device updates appear live, scoped per user.
- `memories` table with Row-Level Security; anon role grants revoked; email/password auth required before memories are usable; private data never exposed publicly.
- No push notifications yet — reminders surfaced in-app (upcoming/overdue panels); deferred with native Android packaging.
- Font loaded via HTML head (not CSS) to avoid import-order warnings; Tailwind directives kept intact after stylesheet refactors.
- Workflow: audit existing wiring before adding features, fix gaps without removing working features, verify build passes before finishing; proper error handling and loading states throughout.

## Open questions & assumptions

- Push/notification delivery (service worker vs native layer) not implemented — how should reminders actually alert the user?
- Android packaging approach (Capacitor/PWA/other) undecided; app structure kept compatible.
- No sharing/collaboration; assumed strictly single-user private memories.
- Specific brand colour/typography tokens not yet fixed by user; currently inferred "calm premium" choices.
- Realtime sync assumes Supabase realtime remains enabled on the publication; may need re-checking after schema changes.