# Project memory

## Product intent & audience

- **CYBER SHIELD CA** — regional cyber threat intelligence platform for the five Central Asian states, styled as a professional security command center, not a content site.
- Target users: citizens reporting cybercrime, plus government/analyst roles (Ministry of Internal Affairs, CERT, banking sector, regional cooperation bodies).
- Core modules: Command Center, citizen report intake with unique tracking numbers, Cyber Alert, Cyber Analysis, Cyber Geomap, Cyber News, Regional Intelligence, Cyber Academy, Cyber Registry, Administration, Notifications.
- Coverage taxonomy of ~19 cybercrime categories (phishing, banking fraud, APK scams, deepfake, droppers, SIM-swap, ransomware, DDoS, etc.), extensible by design.

## Brand personality & voice

- Authoritative, institutional, security-operations tone; Russian is the primary working language.
- Emphasis on trustworthiness: clear labeling of confirmed events vs. citizen reports vs. automatic signals vs. demo data.
- Strict no-fabrication policy: no invented statistics, news, or investigation results; demo/synthetic data must be explicitly marked.

## Visual design & UX direction

- Command-center aesthetic: futuristic dashboard layouts, module-oriented navigation, transition animations (Framer Motion), data visualization with Recharts.
- Geomap: full-screen mode, real geographic data for 5 countries, regions, cities, heat zones of complaints, threat levels, per-country drill-down statistics.
- Full multi-module shell implemented: splash screen, settings, profile, notifications panel with read/unread state.
- Responsive shell shared across PWA and future desktop packaging (single codebase, consistent UI).
- Accessibility & clarity: every button functional, no empty screens, no decorative stubs.

## Decisions, constraints & rationale

- Framework is **vite-react** (supersedes the request's Next.js suggestion); JSX + Tailwind + lucide-react icons, `@/` path alias.
- Supabase used as backing for report submissions; a profile-type mismatch with Supabase account data was fixed to keep the build passing; build currently succeeds.
- PWA implemented: manifest, service worker, offline handling, cached static assets, saved user preferences.
- Administration is authentication-protected with role model (Super Admin, Administrator, Regional Analyst, Country Moderator, Incident Operator, News Editor, Read-only Analyst); store credentials only in secure storage, never in code or memory.
- Information integrity: use official sources (MVDs, national CERTs, INTERPOL, central banks, threat-intel feeds); each registry indicator shows source, verification date, confidence level; no personal data published without legal basis.
- No fictional publications in Cyber News — integrate only real RSS/API sources.
- Multi-language support required (three languages, Russian confirmed).
- Cloud-readiness decisions: modular architecture (UI / business logic / API / data / integrations separated), Docker, rate limiting, input hardening (SQLi/XSS/CSRF), MFA for privileged roles, action logging.
- Desktop packaging path (Tauri/Electron) planned but PWA/desktop must share the same codebase.

## Open questions & assumptions

- Backend (FastAPI/NestJS, PostgreSQL/PostGIS, Redis, WebSocket) not yet built — current persistence relies on Supabase; final backend choice and migration path unresolved.
- Real RSS/API sources for Cyber News not yet wired; map technology (MapLibre GL vs Leaflet) not finalized.
- Cloud provider and CI/CD details TBD.
- Which three languages beyond Russian (likely Kazakh/Kyrgyz/others) to confirm.
- Country statistics per the spec must come from real sources; currently may rely on marked demo data until integrations exist.