# BriefReady — Project Brief Review System

**Tagline:** *From vague client requests to verified, actionable project briefs.*

Built by **Team Tech Duo** for **CodeElitePune – Hack With Pune (Round 2: Functional Product Development)**.

---

## 1. Problem Statement

Freelancers, independent designers, and small digital agencies frequently receive informal project inquiries over WhatsApp, email, or chat, such as:

> *"Build a modern e-commerce website quickly. It should have payment options and an admin dashboard."*

Messages like this omit critical delivery decisions — page counts, specific payment gateways, product asset ownership, concrete deadlines, admin dashboard permissions, hosting responsibility, and acceptance criteria. Making silent assumptions leads to scope creep, unpaid work, and delivery disputes, while generic AI assistants often hallucinate polished requirements that the client never stated.

## 2. How BriefReady Solves It

BriefReady enforces an **anti-hallucination two-stage architecture** that keeps human reviewers in control:

1. **Three-State Requirement Classification:**
   - **Confirmed:** Explicitly stated in the client's original message with an exact verbatim quotation.
   - **Unclear:** Mentioned, but subjective or underspecified (e.g., `"modern"`, `"quickly"`, `"ASAP"`), backed by an exact verbatim quotation.
   - **Missing (`To be confirmed`):** Critical project details absent from the request, displayed without fabricated quotations.
2. **Deterministic Backend Substring Verification (`lib/verification/verifyEvidence.ts`):**
   - Never trusts AI-reported quotations or offsets.
   - Verifies every Confirmed and Unclear quotation byte-for-byte against the untouched original `sourceText` without normalizing whitespace, stripping punctuation, or ignoring casing.
   - Computes UTF-16 `startIndex`, `endIndex`, and all matching `occurrences` on the backend.
   - Rejects unverified claims (and any Draft Brief / Deliverable entries referencing unverified IDs) and surfaces transparent **Verification Warnings**.
3. **Interactive Quote-to-Source Traceability:**
   - Selecting any audit card or detected vague term scrolls to and highlights the exact span inside the immutable original message panel using safe React string slicing (zero `dangerouslySetInnerHTML`).
4. **Subjective & Vague-Term Detection (`lib/analysis/vagueTerms.ts`):**
   - Deterministic case-insensitive word-boundary matching detects terms such as `modern`, `simple`, `clean`, `attractive`, `user-friendly`, `fast`, `quickly`, `ASAP`, `scalable`, `secure`, `responsive`, and `affordable`, explaining ambiguity risks and generating targeted questions.
5. **Editable Draft Project Brief & Deliverables Checklist:**
   - Generates a structured Draft Project Brief (`Project Overview`, `Confirmed Project Scope`, `Open Decisions`, `Missing Information`, and `Reviewer Notes`) plus an interactive `Deliverables Checklist`.
   - Whenever a user edits an evidence-backed item, BriefReady switches its provenance badge to **User Edited** so modified text is never misrepresented as independently AI-verified.
6. **Prioritized Client Clarification Questions (`lib/analysis/rankQuestions.ts`):**
   - Deterministically ranks HIGH, MEDIUM, and LOW questions by scope, integration, timeline, budget, ownership, and design impact, deduplicates near-identical questions, and provides a one-click **COPY ALL CLIENT QUESTIONS** button.
7. **Multi-Format Exports & Official Round 2 Report PDF:**
   - Export the edited brief as Markdown (`.md`), Plain Text (`.txt`), or a multi-page valid PDF (`.pdf`), and download the Round 2 report at `/BriefReady_Round2_Project_Report.pdf`.
8. **Transparent Demo & Rule-Based Fallback Modes:**
   - When `OPENAI_API_KEY` is not configured, BriefReady runs an explicitly labelled **Demo Sample Mode** for the sample request and a conservative **Rule-Based Fallback** for custom messages—never pretending fallback output is live AI.

---

## 3. System Architecture

```text
User Browser (React / Next.js App Router)
  ├── Left Panel: Original Client Request + Immutable Source Highlighter
  └── Right Panel: Requirement Audit | Draft Brief | Deliverables | Questions
         │
         │ POST /api/analyze { sourceText, mode }
         ▼
Next.js API Route (app/api/analyze/route.ts)
  ├── Rate Limiter (lib/validation/rateLimit.ts)
  ├── Zod Request Validation (lib/validation/request.ts — max 12,000 chars)
  │
  ├── [Stage 1] OpenAI Structured Outputs (responses.parse + zodTextFormat)
  │             OR Explicitly Labelled Demo Sample / Rule-Based Fallback
  │
  ├── [Stage 2] Deterministic Evidence Verification (lib/verification/verifyEvidence.ts)
  │             • Exact substring match (no case/whitespace/punctuation normalization)
  │             • Backend UTF-16 offset calculation (startIndex, endIndex, occurrences)
  │             • Withholds unverified claims + unverified brief/deliverable links -> VerificationWarning
  │
  └── [Deterministic Post-Processing]
                • Vague-term detector (lib/analysis/vagueTerms.ts)
                • Question priority ranking & deduplication (lib/analysis/rankQuestions.ts)
                • Normalized JSON Response (lib/validation/response.ts)
```

---

## 4. Technology Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`), Tailwind CSS v4, Lucide React icons
- **Backend & Validation:** Next.js Route Handlers (`runtime = 'nodejs'`), Zod v4
- **AI Integration:** Official OpenAI SDK (`openai`) using `responses.parse` + `zodTextFormat` strict JSON Schema
- **PDF Generation:** `pdf-lib` (pure TypeScript PDF builder for both client brief exports and the Round 2 PDF report)
- **Testing:** Vitest, React Testing Library, jsdom, Playwright (Desktop Chrome & Mobile Pixel 7)
- **Storage & Privacy:** Stateless backend (zero database, zero client-message logging). In-memory browser state by default, with explicit opt-in `Save Local Draft` / `Delete Saved Draft` controls.

---

## 5. Project Structure

```text
app/
  api/
    analyze/route.ts       # Main stateless analysis endpoint with Zod + Stage 2 verification
    health/route.ts        # Provider readiness check (exposes no secrets)
  privacy/page.tsx         # Transparent data handling & third-party AI disclosure
  report/page.tsx          # Round 2 project overview & downloadable PDF page
  globals.css
  layout.tsx
  page.tsx                 # Main BriefReady workspace route
components/
  AnalysisPanel.tsx        # Tabs, counts, mode banner, audit/brief/checklist/questions orchestration
  BriefEditor.tsx          # Editable brief preserving [User Edited] vs Verified Evidence distinction
  ClarificationQuestions.tsx
  DeliverablesChecklist.tsx
  ErrorState.tsx
  ExportControls.tsx       # .md, .txt, and .pdf export controls
  Header.tsx
  LandingSection.tsx
  LoadingState.tsx
  PrivacyNotice.tsx
  RequirementCard.tsx      # Audit cards & vague-term cards
  SourceEditor.tsx         # Input editor, char counter, opt-in local draft controls
  SourceHighlighter.tsx    # Safe React slice-based exact highlighting
  VerificationWarning.tsx  # Rejected claim inspection panel
  Workspace.tsx
lib/
  ai/
    demoFallback.ts        # Sample request + conservative rule-based fallback
    prompts.ts             # Anti-hallucination system prompt treating user input as untrusted data
    provider.ts            # Server-only OpenAI structured extraction adapter
    schema.ts              # Strict Zod schema matching OpenAI Structured Outputs
  analysis/
    rankQuestions.ts       # Deterministic priority scoring & deduplication
    vagueTerms.ts          # Case-insensitive word-boundary vague-term detector
  export/
    markdown.ts
    pdf.ts
    text.ts
  types/index.ts
  validation/
    rateLimit.ts
    request.ts
    response.ts            # Cross-verification normalization layer
  verification/
    verifyEvidence.ts      # Stage 2 deterministic exact-substring verifier
public/
  BriefReady_Round2_Project_Report.pdf
scripts/
  generate-report-pdf.ts   # Generates public/BriefReady_Round2_Project_Report.pdf
tests/
  unit/                    # Unit tests (evidence verification, vague terms, ranking, schema, export)
  integration/             # API handler tests & full React pipeline integration tests
  e2e/                     # Playwright desktop & mobile end-to-end browser workflow tests
docs/
  ROUND2_PROJECT_REPORT.md
  ROUND2_SUBMISSION.md
  TEST_REPORT.md
```

---

## 6. Installation & Local Development

### Prerequisites
- Node.js 20+ (verified on Node v24.14.1)
- npm 10+

### Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables (optional for Demo Mode, required for Live AI Mode)
cp .env.example .env.local
```

Edit `.env.local`:

```env
# Server-side OpenAI API key (never prefixed with NEXT_PUBLIC_)
OPENAI_API_KEY=sk-your-openai-api-key
# Model supporting Structured Outputs (e.g. gpt-4o-mini, gpt-4o-2024-08-06)
OPENAI_MODEL=gpt-4o-mini
OPENAI_TIMEOUT_MS=30000
BRIEFREADY_RATE_LIMIT_MAX=20
BRIEFREADY_RATE_LIMIT_WINDOW_MS=60000
```

> **Note:** If `OPENAI_API_KEY` is omitted, BriefReady starts cleanly and runs in explicitly labelled **Demo Mode** (for the sample request) and **Rule-Based Fallback Mode** (for custom requests).

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## 7. Testing & Quality Checks

```bash
# TypeScript strict typecheck
npm run typecheck

# ESLint check
npm run lint

# Unit, API, and React integration tests (Vitest)
npm test

# Browser End-to-End tests (Playwright Desktop Chrome + Mobile Pixel 7)
npx playwright install chromium
npm run test:e2e

# Production build
npm run build
```

See [docs/TEST_REPORT.md](docs/TEST_REPORT.md) for full verified test results.

---

## 8. Vercel Deployment Guide

1. Push this repository to a public GitHub repository (ensure `.env.local` is never committed — `.gitignore` excludes `.env*.local`).
2. Import the repository in [Vercel](https://vercel.com/new).
3. Configure Environment Variables in Vercel Project Settings:
   - `OPENAI_API_KEY` (required for Live AI mode)
   - `OPENAI_MODEL` (e.g., `gpt-4o-mini`)
   - `OPENAI_TIMEOUT_MS` (`30000`)
   - `NEXT_PUBLIC_LIVE_URL` and `NEXT_PUBLIC_REPO_URL` (optional metadata for Round 2 PDF regeneration)
4. Deploy with default Next.js build settings (`npm run build`).
5. Verify `/`, `/api/health`, `/privacy`, `/report`, and `/BriefReady_Round2_Project_Report.pdf` on the deployed URL.
6. Update `NEXT_PUBLIC_LIVE_URL` and `NEXT_PUBLIC_REPO_URL`, run `npm run generate:report` to embed final URLs into `public/BriefReady_Round2_Project_Report.pdf`, and redeploy.

---

## 9. Screenshots

Captured directly from the local running application via Playwright:

- Desktop Workspace (`docs/screenshots/desktop-workspace.png`)
- Mobile Responsive Workspace (`docs/screenshots/mobile-workspace.png`)

*(Generate or refresh screenshots anytime using the Playwright screenshot helper or E2E suite.)*

---

## 10. Live Deployment & Repository Links

- **Live Deployment URL:** *Pending deployment (Vercel CLI/account not authenticated in local environment; application verified locally via `npm run build` and Playwright E2E).*
- **GitHub Repository URL:** *Pending GitHub remote push (local Git repository initialized and ready; remote push requires user GitHub credentials).*
- **Official Round 2 Report PDF:** `public/BriefReady_Round2_Project_Report.pdf` (served at `/BriefReady_Round2_Project_Report.pdf`).

---

## 11. Team Tech Duo

- **Vishal Umesh Aski** — Team Lead & AI Engineer
- **Harshita Mallikarjun Kolakur** — Backend & QA Lead
