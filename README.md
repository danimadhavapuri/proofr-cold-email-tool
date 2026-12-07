# Proofr Reach — Mapped-Style Cold-Emailing Tool for Indian Startups

A clean, production-grade full-stack cold-emailing workflow built for the **Proofr Founding Full-Stack Tech Internship Assignment** (`mpped.com`-inspired workflow tailored for Indian startups).

- **Live Demo URL:** [https://proofr-cold-email-tool-fawn.vercel.app](https://proofr-cold-email-tool-fawn.vercel.app)
- **Public Methodology Google Doc:** [Methodology Document](https://docs.google.com/document/d/1PcFjqopgqbL7fHaLckectH3O4T9dn0_8J0EAKVv-y5o/edit?usp=sharing) *(source draft available in [`METHODOLOGY.md`](./METHODOLOGY.md))*
- **GitHub Repository:** [https://github.com/danimadhavapuri/proofr-cold-email-tool](https://github.com/danimadhavapuri/proofr-cold-email-tool)

---

## Core 5-Step Workflow

1. **Your Background (`/profile`)** — Drag-and-drop a `.pdf` / `.txt` / `.json` resume (or paste resume text) parsed on the backend via `/api/parse-cv`, or click **"Load Demo Candidate Profile"** for instant 1-click testing. Review and edit extracted facts across Education, Past Companies & Projects, Skills & Tech Stack, Interests & Domains, Target Roles, and Quantified Proof Points.
2. **Indian Startup Pool (`/startups`)** — Explore a self-sourced, curated dataset (`data/indian_startups.json`) of **25 real, high-growth Indian startups** across AI, DevTools, Fintech, SaaS, Consumer Tech, and Healthtech with search and Sector/Stage/City filters.
3. **Matched Founders (`/matches`)** — Deterministic multi-signal ranking engine with transparent match scores, **"Why Relevant to You"** highlight pills, and a slide-over **Founder Profile View** showing full founder background and score breakdown.
4. **Email Studio (`/compose`)** — Generates concise (<130 words) cold emails strictly grounded in real common ground across three selectable angles (**Builder / Product**, **Shared Background**, **Short & Direct**), with editable subject/body, `mailto:` preview, and **"Send Test Email to Myself"**.
5. **Outreach Tracker (`/tracker`)** — Pipeline KPI cards, status dropdown (`Drafted`, `Test Sent`, `Replied`, `Interview Scheduled`, `Follow-up`), inline editable notes, email inspector modal, and one-click CSV export.

---

## Tech Stack & Zero-Paid-API Architecture

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Lucide React
- **Backend API Routes:**
  - `POST /api/parse-cv` — `unpdf` serverless PDF text extraction + deterministic regex/dictionary parser (`lib/cvParser.ts`)
  - `GET | POST /api/profile` — candidate profile state persistence
  - `GET /api/startups` — filterable 25-startup dataset
  - `GET | POST /api/match` — custom deterministic TF-IDF cosine + weighted overlap scoring (`lib/matcher.ts`)
  - `POST /api/generate-email` — grounded cold-email generator (`lib/emailGenerator.ts`)
  - `POST /api/test-email` — `Nodemailer` + Ethereal SMTP sandbox (with automatic simulated SMTP receipt fallback)
  - `GET | POST | PATCH | DELETE /api/outreach` — outreach tracker CRUD
- **Persistence:** Curated JSON dataset (`data/indian_startups.json`) + dual-layer `localStorage` & server JSON sync (`data/outreach_store.json` locally, `/tmp/proofr_outreach_store.json` fallback on read-only serverless environments like Vercel)
- **Zero Paid API Keys:** Runs completely without OpenAI, Anthropic, Hunter.io, or Apollo keys.

---

## Safety Guardrails

- **Zero Real Outreach:** Real founders are never contacted by this tool.
- **API-Level Domain Blocking:** `/api/test-email` explicitly rejects any recipient email matching a startup's domain and only permits test sends to the candidate's own test address.
- **Pattern-Only Reference:** `public_email_pattern` entries in `data/indian_startups.json` are clearly labeled as demonstration patterns only.

---

## Local Setup & Verification

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Verify lint & production build
npm run lint
npm run build
```

Open `http://localhost:3000` in your browser.
