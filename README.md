<div align="center">

<img src="god-of-decision/public/images/mascot/lumi-face.webp" width="160" alt="Lumi, the GOD mascot" />

# GOD — Guidance Of Destiny

**When logic is not enough.**

A mobile-first PWA that helps you reflect on decisions through tarot
cards and the book of the god of decision.
Not a fortune teller. A cute magical companion, Lumi, who sits with
you while you think.

</div>

---

## Screenshots

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/onboarding.webp" width="240" alt="Onboarding" /><br /><sub>Onboarding</sub></td>
    <td align="center"><img src="docs/screenshots/home.webp" width="240" alt="Home with the daily card and 3D Lumi" /><br /><sub>Home · daily card with 3D Lumi</sub></td>
    <td align="center"><img src="docs/screenshots/tarot.webp" width="240" alt="Tarot spread" /><br /><sub>Tarot · three card spread</sub></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/oracle.webp" width="240" alt="Decision oracle" /><br /><sub>Decision · hold to ask</sub></td>
    <td align="center"><img src="docs/screenshots/explore.webp" width="240" alt="Explore the deck" /><br /><sub>Explore · 78 card deck</sub></td>
    <td align="center"><img src="docs/screenshots/profile.webp" width="240" alt="Profile" /><br /><sub>Profile</sub></td>
  </tr>
</table>

---

## Two Pillars

| | Tarot | Decision |
|---|---|---|
| For | Thinking something through | Deciding fast and moving on |
| Content | 78 cards, upright and reversed | 400 answers |
| Data | `backend/data/Tarot.json` | `backend/data/Decision.json` |
| API | `/api/tarot/*` | `/api/decision/*` |

Both datasets are bilingual (`vi`, `en`) and live in the backend.
What is drawn is the source of truth: the AI (Google Gemini, with
Ollama as a local fallback) only interprets it in the context of the
question, never replaces it.

Also: a daily card, a browsable deck, history, profile and a shareable
story image.

---

## Lumi

The mascot is a chibi wizard who floats inside your phone.
On Home it is a real-time 3D model; everywhere else it is a face crop.
Character sheet, expressions and asset pipeline:
[docs/MASCOT.md](docs/MASCOT.md).

---

## Stack

**Frontend** — `god-of-decision/`
Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4,
shadcn/ui + Base UI, Framer Motion, Zustand, three.js with
React Three Fiber, PWA.

**Backend** — `backend/`
Express 5 (ESM), Google Gemini, Ollama fallback, JWT auth with a daily
AI token allowance per user.

---

## Getting Started

### Backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```
PORT=3001
JWT_SECRET=          # required, the server refuses to start without it
GEMINI_API_KEY=
GEMINI_MODEL=
OLLAMA_URL=          # optional local fallback
OLLAMA_MODEL=
DAILY_TOKEN_LIMIT=   # optional, defaults to 20000
```

```bash
npm run dev
```

### Frontend

```bash
cd god-of-decision
npm install
npm run dev
```

Open http://localhost:3000. The app finds the API on port 3001 of
whatever host it was opened from, so it also works from a phone on
the same network. Set `NEXT_PUBLIC_API_URL` when the backend lives
somewhere fixed.

---

## Documentation

| | |
|---|---|
| [PROJECT.md](docs/PROJECT.md) | Vision, principles, brand |
| [ARCHITECT.md](docs/ARCHITECT.md) | Stack, structure, data, API contract |
| [FEATURES.md](docs/FEATURES.md) | Screens and flows |
| [DESIGN.md](docs/DESIGN.md) | Colors, radius, shadows, typography |
| [UI_RULES.md](docs/UI_RULES.md) | Layout and animation rules |
| [MASCOT.md](docs/MASCOT.md) | Lumi: look, expressions, assets |
| [TAROT_ENGINE.md](docs/TAROT_ENGINE.md) | Deck, spreads, tone for tarot |
| [DECISION_ENGINE.md](docs/DECISION_ENGINE.md) | Book and tone for decision |
| [AI_PROMPT.md](docs/AI_PROMPT.md) | Coding rules |
