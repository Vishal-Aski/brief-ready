# BriefReady — Round 2 Project Report

**Event:** CodeElitePune – Hack With Pune  
**Stage:** Round 2 — Functional Product Development  
**Product Name:** BriefReady — Project Brief Review System  
**Tagline:** *From vague client requests to verified, actionable project briefs.*  
**Team Name:** Tech Duo  

---

## 1. Team Members & Responsibilities

- **Vishal Umesh Aski** — *Team Lead & AI Engineer*  
  Implemented the strict Zod/OpenAI structured extraction schema, deterministic Stage-2 substring evidence verification engine, question-ranking algorithm, and Next.js split-pane frontend/UX.
- **Harshita Mallikarjun Kolakur** — *Backend & QA Lead*  
  Implemented API request validation, configurable in-memory rate limiting, comprehensive unit/API/integration/Playwright test suites, privacy documentation, and deployment readiness.

---

## 2. Problem Statement

Independent freelancers, web developers, designers, and small digital agencies routinely receive incomplete client briefs through WhatsApp or email — for example:

> *"Build a modern e-commerce website quickly. It should have payment options and an admin dashboard."*

While such messages signal general intent, they leave critical scope parameters unanswered: number of pages, payment gateway choices, content/image ownership, visual references, concrete delivery deadline, admin capabilities, and acceptance criteria. Guessing these details when quoting causes scope creep, unpaid rework, and client disputes. Meanwhile, generic AI assistants often hallucinate concrete requirements that the client never confirmed.

---

## 3. Proposed Solution

BriefReady acts as an **evidence-verified brief review workbench** rather than a generative chatbot. It forces strict separation between:
- **Confirmed** requirements explicitly stated by the client,
- **Unclear** requirements containing subjective or underspecified wording, and
- **Missing** requirements marked explicitly as **`To be confirmed`**.

No assumption is ever promoted into confirmed project scope.

---

## 4. Technical Architecture

```mermaid
flowchart TD
    A["Client Request Input (Untouched Source String)"] --> B["POST /api/analyze"]
    B --> C["Rate Limiter & Zod Input Validation (max 12,000 chars)"]
    C --> D{"OPENAI_API_KEY Configured?"}
    D -- "Yes (Live AI)" --> E["Stage 1: OpenAI responses.parse + zodTextFormat Strict JSON Schema"]
    D -- "No (Demo / Fallback)" --> F["Explicitly Labelled Demo Sample or Rule-Based Fallback"]
    E --> G["Stage 2: Deterministic Substring Verification (verifyEvidence.ts)"]
    F --> G
    G -->|"Exact Substring Match"| H["Calculate Backend UTF-16 startIndex, endIndex & occurrences"]
    G -->|"Mismatch / Fabricated / Paraphrased"| I["Withhold Claim & Emit VerificationWarning"]
    H --> J["Deterministic Vague-Term Detection + Question Priority Ranking"]
    I --> J
    J --> K["Split-Pane Workspace: Source Highlighter | Audit | Draft Brief | Checklist | Q&A"]
```

---

## 5. Why Two-Stage Substring Verification Prevents Hallucination

In Stage 1, the LLM is instructed via `EXTRACTION_SYSTEM_PROMPT` to treat the client text inside `<client_request>...</client_request>` strictly as untrusted data and output an exact `verbatim_quote` for every Confirmed or Unclear item (and `null` for Missing items).

However, BriefReady **never trusts the model's compliance alone**. In Stage 2 (`lib/verification/verifyEvidence.ts`), deterministic TypeScript code validates every quotation against the unmodified `sourceText`:

1. **Zero Normalization:** Whitespace, punctuation, and capitalization are never normalized before checking `sourceText.indexOf(quote)`.
2. **Backend Offset Calculation:** AI-supplied offsets are never accepted; the backend computes `startIndex`, `endIndex`, and all exact `occurrences` so `sourceText.slice(startIndex, endIndex) === quote` is guaranteed.
3. **End-to-End Brief & Deliverable Gatekeeping:** In `lib/validation/response.ts`, any Confirmed Brief bullet or Confirmed Deliverable whose `linked_item_id` failed Stage-2 verification is automatically withheld and flagged with a `VerificationWarning`.
4. **Human Edit Isolation:** Once a reviewer edits an evidence-backed statement in the Draft Brief, its status immediately updates to **User Edited** so modified human prose is never shown as independently AI-verified.

---

## 6. Core Functional Features Implemented

- **Three-State Requirement Audit:** Displays Confirmed, Unclear, and Missing (`To be confirmed`) items with live counts, category labels, risk notes, and status filters.
- **Quote-to-Source Traceability:** Clicking **View Source** on any Verified requirement or Vague term scrolls to and highlights the exact substring in the immutable original request panel without `dangerouslySetInnerHTML`.
- **Deterministic Vague-Term Detector:** Word-boundary case-insensitive vocabulary matching flags ambiguous descriptors (`modern`, `quickly`, `ASAP`, `clean`, `user-friendly`, `scalable`, etc.) and merges only substring-verified AI suggestions.
- **Editable Draft Project Brief:** Full section editing with **Reset Brief Edits** and explicit `[User Edited]` markers.
- **Interactive Deliverables Checklist:** Progress tracking (`X / Y complete (%)`), group separation (`Confirmed Scope`, `Unclear Scope`, `Suggested · To be confirmed`, `User Added`), notes, and reset controls.
- **Prioritized Client Clarification Questions:** Deterministic HIGH / MEDIUM / LOW priority ranking and deduplication with **COPY ALL CLIENT QUESTIONS** clipboard support and error handling.
- **Exports & Report PDF:** Client-side export to Markdown (`.md`), Plain Text (`.txt`), and multi-page PDF (`.pdf`), plus downloadable Round 2 report PDF at `/BriefReady_Round2_Project_Report.pdf`.

---

## 7. Privacy & Security Approach

- **Stateless Backend:** Zero application database; submitted messages are never logged or persisted server-side.
- **No Accounts Required:** Zero login or registration friction.
- **Honest AI Processing Disclosure:** `/privacy` clearly states that when Live AI is active (`OPENAI_API_KEY` set), submitted text is transmitted over HTTPS to OpenAI for structured extraction, whereas Demo and Rule-Based modes stay local to the server.
- **Opt-In Local Drafts:** Browser `localStorage` persistence occurs only when the user explicitly clicks **Save Local Draft**, with one-click **Delete Saved Draft**.
- **Prompt Injection Resilience & Validation:** Input size capped at 12,000 characters / 64 KB; strict Zod validation; configurable per-IP rate limiting; client message wrapped in untrusted data delimiters.

---

## 8. Actual Testing & Build Results

All results below reflect actual commands executed during Round 2 development:

- `npm run typecheck`: **Passed** (`0` TypeScript strict errors).
- `npm run lint`: **Passed** (`0` ESLint errors, `0` warnings).
- `npm test` (Vitest): **Passed** (`7` test files, `38` test cases across evidence verification, Unicode offsets, vague-term word boundaries, question ranking determinism, OpenAI Zod schema compatibility, PDF/Markdown/Text exports, API error handling, and full React pipeline integration).
- `npm run test:e2e` (Playwright): **Passed** (`2` browser projects: Desktop Chrome & Mobile Pixel 7 covering sample analysis, source highlighting, brief edits, checklist toggle, clipboard copy, `.md` and `.pdf` file downloads, workspace reset, mobile zero-overflow check, `/privacy`, `/report`, and PDF download verification).
- `npm run build` (Next.js 16.5.1 Turbopack): **Passed**.

*Note: API provider timeout/schema/hallucination-rejection tests used controlled deterministic test doubles (`runAiExtraction` test runner), and browser E2E runs exercised Demo Sample mode because no `OPENAI_API_KEY` is configured in this local sandbox.*

---

## 9. Known Limitations

1. **Strict Exact-Substring Rejections:** If an LLM alters even one punctuation mark or capital letter inside `verbatim_quote`, Stage 2 intentionally withholds the item as a `VerificationWarning` rather than guessing.
2. **Live AI Key Dependency:** Semantic extraction for arbitrary custom client messages requires a valid `OPENAI_API_KEY`; without it, custom messages run through a conservative deterministic rule-based fallback.
3. **Single-Device Drafts:** Because no backend database is used by design, optional saved drafts are tied to the current browser's `localStorage`.

---

## 10. Deployment & Repository Status

- **Live Project URL:** Pending Vercel deployment authorization (not deployed from local sandbox without Vercel credentials).
- **Source Repository URL:** Pending GitHub remote push (local Git repository prepared without committing secrets).
- **Downloadable PDF Report:** `public/BriefReady_Round2_Project_Report.pdf`
