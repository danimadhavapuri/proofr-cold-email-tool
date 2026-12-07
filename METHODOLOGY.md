# Proofr Cold-Emailing Tool — Methodology Document

*(Formatted with the exact 9 headings required by the Proofr Founding Full-Stack Tech Internship brief so you can copy directly into Google Docs and set sharing to "Anyone with the link".)*

---

## 1. Approach

The goal was to build a fast, transparent, zero-API-key cold-emailing tool tailored for candidates reaching out to Indian startup founders—inspired by Mapped's 5-step workflow (`Add your background` → `Find the right people` → `Profile view` → `Review and send emails` → `Track outreach`).

Rather than wrapping a generic LLM prompt around thin data, I treated cold outreach as a **grounded information-retrieval and synthesis problem**:
1. Extract structured facts from a candidate's PDF/text CV (Education, Past Companies/Projects, Skills, Interests, Target Roles, Proof Points) and let the user edit every chip before matching.
2. Score and rank a curated pool of 25 Indian startups using a deterministic, inspectable multi-signal engine (exact stack overlap + interest alignment + TF-IDF cosine similarity + background pedigree) so every match score has human-readable "Why Relevant to You" pills.
3. Generate short (<130 words), non-generic cold emails across three selectable angles (*Builder / Product*, *Shared Background*, *Short & Direct*) using only verified overlapping facts—eliminating hallucinated flattery.
4. Enforce a strict **Zero Real Outreach** safety boundary: startup email patterns are shown for demonstration only, real company domains are blocked at the API layer, and "Send Test Email to Myself" routes only to the candidate's own email via Ethereal SMTP or a simulated SMTP receipt preview.

---

## 2. Data sourcing

I curated a structured dataset of **25 high-growth Indian startups** in `data/indian_startups.json` spanning six major sectors: **AI** (Sarvam AI, Krutrim, Composio, Yellow.ai, Toplyne, Pixxel, Neysa), **DevTools** (Postman, BrowserStack, Hasura, Appsmith, Testsigma), **Fintech** (Razorpay, Groww, Khatabook, Zeta, Setu), **SaaS** (Sprinto, Rocketlane, Darwinbox), **Consumer Tech** (Zepto, Ather Energy), and **Healthtech** (Ultrahuman, Orange Health Labs, Pristyn Care).

**How I chose startups I would want to work at:**
- Strong engineering and product DNA (developer-first products, sovereign AI, infrastructure APIs, or high-velocity consumer execution).
- Mix of stages—from nimble Seed/Series A teams (Composio, Setu, Toplyne, Sarvam AI, Neysa) where founding-engineer ownership is highest, to category-defining Growth companies (Razorpay, Postman, Groww, Zepto, Ather Energy) across Bengaluru, Mumbai, Delhi NCR, Chennai, and Hyderabad.
- All records were manually curated from public primary sources: official company websites, engineering blogs, Y Combinator / accelerator directories, GitHub organizations, and public press releases—respecting site terms without automated scraping.

---

## 3. Email-finding method

During this assignment, **zero emails are sent to real founders**. Each startup entry stores a `public_email_pattern` (e.g., `first@composio.dev`, `first.last@razorpay.com`) strictly as a methodology demonstration.

In a production version, finding and verifying 1,000 founder emails frugally and reliably would follow a **waterfall verification pipeline**:

1. **Domain & MX Record Lookup (Free — DNS):** Resolve each company's canonical domain and query DNS `MX` records (plus SPF/DMARC) using Node's `dns.resolveMx()` to confirm mail servers exist and identify the provider (Google Workspace, Microsoft 365, Zoho Mail). Cost: **\$0**.
2. **Public Source Discovery First (Free):** Check public GitHub commit headers (from OSS repos), company press/security pages, YC/ProductHunt founder profiles, and personal blogs/portfolios before guessing patterns. Typically resolves ~15–25% of technical founders at **\$0**.
3. **Pattern Permutation + Provider-Aware Verification:** Generate high-probability permutations (`first@domain`, `first.last@domain`, `f.last@domain`, `firstlast@domain`) informed by the company's known email pattern.
4. **SMTP Handshake / Catch-All Detection:**
   - Run lightweight SMTP `RCPT TO` probes from a clean, non-spamming verification worker (respecting rate limits) or use a low-cost bulk verification API for catch-all domains (Google Workspace catch-all domains return `250 OK` for any address and require secondary signals).
   - **Estimated Cost per 1,000 Founders:**
     - **DIY / Open-Source DNS + SMTP Probe (Reacher / custom worker on a \$5/mo VPS):** ~**\$0.50 – \$2.00 per 1,000 founders** (VPS + residential/clean IP overhead), resolving ~65–75% cleanly; catch-all domains (~25%) require enrichment fallback.
     - **Frugal Hybrid API (e.g., MillionVerifier / BounceBan for verification at ~\$0.001–\$0.003/email + selective Hunter/Apollo credits only for unresolved catch-alls):** ~**\$4 – \$12 per 1,000 verified founder emails**, compared to \$49–\$99/mo flat subscriptions on all-in-one suites.

---

## 4. Matching and personalisation

Rather than a black-box score, `lib/matcher.ts` computes a transparent composite score (scaled 42–98%) using five deterministic signals:
- **Skills & Tech Stack Overlap (36%):** Normalized alias-aware matching between candidate skills and startup tech tags (e.g., `Next.js`, `TypeScript`, `RAG`, `AI Agents`, `PostgreSQL`).
- **Interests & Sector Alignment (24%):** Matches candidate domain interests against founder interests and startup sector.
- **TF-IDF Cosine Similarity (18%):** Computes term-frequency / inverse-document-frequency vectors across the full candidate profile vs. each startup's product description, founder bio, and tags—capturing nuance even when exact tag names differ.
- **Background & Pedigree Overlap (14%):** Detects shared alma mater signals (IITs, NITs, BITS, Stanford), past company ecosystems (Postman, Freshworks, Flipkart, YC), and open-source roots.
- **Role & Stage Alignment (8%):** Slightly boosts Seed/Series A startups when the candidate targets Founding Engineer / Full-Stack Intern tracks.

**Keeping emails true and personal:**
`lib/emailGenerator.ts` injects only verified overlap arrays (`shared_skills`, `shared_interests`, `shared_background`, and the candidate's own edited `achievements`). It renders three concise templates under 130 words and surfaces a "Grounded Common Ground" checklist alongside the editor so the user can audit every factual claim before sending.

---

## 5. Tools and AI used

- **Zero runtime LLM/paid APIs:** The deployed application runs 100% deterministically with zero paid keys (`unpdf` for PDF extraction, custom regex/taxonomy parser, custom TF-IDF cosine engine, and Nodemailer + Ethereal sandbox).
- **Development workflow:** Built with Next.js 16, TypeScript, Tailwind CSS v4, and AI-assisted coding/refactoring (Antigravity / Gemini) for rapid scaffolding, dataset structuring, and UI polish, followed by manual verification of build and API behavior.

---

## 6. Tech stack and architecture

- **Frontend:** Next.js App Router (React 19, TypeScript), Tailwind CSS v4, Lucide React. Shared `AppProvider` syncs `localStorage` with backend APIs so state persists seamlessly across reloads and works cleanly on serverless platforms like Vercel.
- **Backend API Routes:**
  - `/api/parse-cv` — extracts text from uploaded PDFs via `unpdf` (serverless-safe PDF.js build) or plain-text/JSON, then structures facts via `lib/cvParser.ts`.
  - `/api/match` — executes `rankFounders()` across `data/indian_startups.json`.
  - `/api/generate-email` — returns grounded drafts for `builder`, `shared_background`, and `short_direct` angles.
  - `/api/test-email` — blocks startup domains as a safety guard and sends a test email to the user's own email via Ethereal SMTP (with an automatic 4.5s timeout fallback to a simulated SMTP receipt preview).
  - `/api/outreach` — manages pipeline CRUD backed by JSON persistence (`data/outreach_store.json` locally, `/tmp` fallback on read-only serverless filesystems) + client `localStorage`.

---

## 7. Costs

- **Current Assignment Cost:** **\$0/month**
  - Hosting: Vercel Hobby / Netlify Free tier (\$0)
  - Database: Local static JSON + `localStorage` / `/tmp` (\$0)
  - CV Parsing & Matching: In-process `unpdf` + custom TypeScript TF-IDF (\$0)
  - Test Emailing: Ethereal.email free SMTP sandbox + local receipt fallback (\$0)
- **At Scale (e.g., 10,000 monthly active candidates, 1M emails/month):**
  - Hosting & Compute: Vercel Pro / Railway (~**\$20–\$50/mo**)
  - Managed Postgres + `pgvector` (Supabase / Neon): ~**\$25–\$60/mo**
  - Email Verification (10,000 new founders/mo): ~**\$40–\$100/mo** via bulk SMTP/API waterfall
  - Optional Small Open-Weight LLM Rewrite Layer (e.g., Llama 3.1 8B / Mistral via Groq or self-hosted vLLM for edge-case resume parsing): ~**\$15–\$40/mo** using deterministic pre-filtering so LLMs only polish top-5 drafts.
  - User-Owned Sending (Gmail / Outlook OAuth): **\$0** email transport cost since candidates send from their own accounts with per-user daily caps.

---

## 8. Limitations and trade-offs

- **Deterministic CV Parser vs. LLM Extraction:** Our regex + dictionary CV parser is fast, free, and deterministic, but unusual multi-column PDF layouts or non-standard skill names may be missed. We mitigate this with editable fact chips on Screen 1 so users can review and refine extracted data in seconds.
- **Curated 25-Startup Pool:** Prioritized high-signal, verified details for 25 startups over a noisy 500-row scrape. Expanding to 500+ startups is a pure data ingestion task since the matcher is O(N) and runs in <5ms.
- **No Persistent Server DB on Serverless:** Without an external Postgres/SQLite host, server JSON writes on Vercel fall back to ephemeral `/tmp`, so browser `localStorage` acts as the durable user-side state store.
- **Template-Based Email Generation:** Keeps word count tight and prevents hallucinations, at the cost of less stylistic variety than a fine-tuned LLM.

---

## 9. Beyond the product (brownie points)

If taking this from an assignment MVP to a category-leading career outreach product:
1. **Live Hiring-Signal Triggers:** Monitor startup careers pages, recent funding announcements, GitHub releases, and founder X/LinkedIn posts to rank *timely* outreach ("Congrats on launching X yesterday—here's a PR/prototype I built for it").
2. **Proof-of-Work Micro-Attachments:** Let candidates generate a tailored 1-page teardown or GitHub issue/PR suggestion per startup directly inside Email Studio so every cold email carries undeniable proof of work.
3. **Gmail/Outlook OAuth + Warmup Guardrails:** Connect the user's real inbox via OAuth with automatic daily throttling (max 10–15 high-conviction emails/day), bounce detection, and automated 4-day / 9-day polite follow-up threads that pause immediately on reply.
4. **Closed-Loop Reply Analytics:** Track reply rates by angle (*Builder* vs *Shared Background* vs *Short & Direct*) and startup stage to continuously tune matching weights and subject-line performance across cohorts.
