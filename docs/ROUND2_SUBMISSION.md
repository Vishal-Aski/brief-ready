# BriefReady — Round 2 Hackathon Submission Packet

**Event:** CodeElitePune – Hack With Pune  
**Stage:** Round 2 — Functional Product Development  
**Team Name:** Tech Duo  
**Team Members:** Vishal Umesh Aski, Harshita Mallikarjun Kolakur  

Mandatory submission destinations:
1. Lufolio Event Page: https://lufolio.in/e/codeelitepune-hack-with-pune
2. Google Form: https://forms.gle/2hFyNPk3v1SWsS3w9

> **Honesty & Readiness Notice:** Neither Lufolio nor the Google Form has been submitted automatically by this session. Complete the manual GitHub push and Vercel deployment steps first, regenerate `public/BriefReady_Round2_Project_Report.pdf` with the final URLs (`NEXT_PUBLIC_LIVE_URL` and `NEXT_PUBLIC_REPO_URL`), and then paste the verified details below into both submission destinations.

---

## Copy-Ready Project Metadata

### Project Title
BriefReady — Project Brief Review System

### Short Description (Tagline / Summary)
From vague client requests to verified, actionable project briefs. BriefReady separates confirmed requirements, unclear terms, and missing project details using deterministic substring verification so freelancers never quote on AI hallucinations.

### Detailed Project Description
BriefReady is an evidence-verified project brief review system built for freelancers, designers, and small development agencies. Clients frequently send incomplete project inquiries over WhatsApp or email (e.g., "Build a modern e-commerce website quickly. It should have payment options and an admin dashboard.") that leave timeline, budget, payment gateways, page count, content ownership, and acceptance criteria undefined.

Instead of letting generic AI invent specifications, BriefReady enforces a two-stage pipeline:
1. **Stage 1 (Structured Extraction):** OpenAI Structured Outputs (`responses.parse` + strict Zod JSON Schema) classifies statements into Confirmed, Unclear, and Missing ("To be confirmed") and extracts verbatim source quotes.
2. **Stage 2 (Deterministic Substring Verification):** A TypeScript backend engine checks every Confirmed and Unclear quotation byte-for-byte against the untouched original message—without normalizing whitespace, punctuation, or case—calculates UTF-16 character offsets on the server, and rejects any unverified or paraphrased claims with transparent Verification Warnings.

The split-pane workspace also features interactive quote-to-source highlighting, deterministic vague-term detection, an editable Draft Project Brief (separating `[User Edited]` text from verified evidence), an interactive Deliverables Checklist, prioritized client clarification questions with one-click copy, and Markdown/Text/PDF export.

### Problem Statement
Freelancers and small agencies waste hours or suffer scope creep, unpaid revisions, and delivery disputes when starting projects from ambiguous client messages. Generic AI tools worsen this risk by silently converting reasonable industry assumptions into confident-sounding project requirements that the client never agreed to.

### Solution Summary
BriefReady audits raw client messages through a stateless Next.js backend that pairs strict JSON-schema extraction with deterministic exact-substring verification. Every confirmed claim is traceable to exact character offsets in the source text, missing items remain explicitly marked "To be confirmed", vague terms are surfaced with risk explanations, and prioritized client clarification questions can be copied in one click before quoting.

### Main Innovation
**Two-Stage Anti-Hallucination Substring Verification + Provenance Isolation:**
- Never trusts LLM-supplied offsets or quote faithfulness.
- Verifies exact substrings without text normalization on the backend.
- Blocks Draft Brief scope items and Confirmed Deliverables if their linked audit items fail verification.
- Preserves a strict distinction between source-verified requirements, `"To be confirmed"` gaps, and `[User Edited]` modifications.

### Technology Stack
- **Frontend:** Next.js 16 (App Router), React 19, TypeScript (strict), Tailwind CSS v4, Lucide React
- **Backend & Validation:** Next.js Server Route Handlers, Zod v4, Configurable Rate Limiting
- **AI Integration:** OpenAI Official Node/TypeScript SDK (`responses.parse` + `zodTextFormat` strict JSON Schema) + Explicitly Labelled Demo Sample & Rule-Based Fallback
- **PDF Generation:** `pdf-lib`
- **QA & Testing:** Vitest, React Testing Library, Playwright (Desktop & Mobile)

### Functional Features
1. Three-State Requirement Audit (`Confirmed`, `Unclear`, `Missing / To be confirmed`)
2. Deterministic Exact-Substring Evidence Verification & Rejection Warnings
3. Interactive Quote-to-Source Highlighting (with multi-occurrence navigation)
4. Deterministic Word-Boundary Subjective & Vague-Term Detector
5. Editable Draft Project Brief with `[User Edited]` tracking
6. Interactive Deliverables Checklist with completion tracking
7. Prioritized Clarification Questions (`HIGH` / `MEDIUM` / `LOW`) & `COPY ALL CLIENT QUESTIONS`
8. Export to Markdown (`.md`), Plain Text (`.txt`), and PDF (`.pdf`)
9. Stateless Privacy Design with `/privacy` disclosure & opt-in local draft controls
10. Official Round 2 Report PDF available at `/report` and `/BriefReady_Round2_Project_Report.pdf`

---

## Asset Links (Update After Push & Vercel Deploy)

- **Live Application URL:** `[REPLACE AFTER VERCEL DEPLOYMENT]`
- **Public GitHub Repository URL:** https://github.com/Vishal-Aski/brief-ready
- **Project PDF Report Path in Repo:** `public/BriefReady_Round2_Project_Report.pdf`
- **Live PDF URL (once deployed):** `[LIVE_URL]/BriefReady_Round2_Project_Report.pdf`

---

## Checklist Before Submitting

1. Push repo to GitHub (`git push -u origin main`) and confirm no `.env.local` or secrets are present.
2. Deploy on Vercel and set `OPENAI_API_KEY`, `OPENAI_MODEL`, `NEXT_PUBLIC_LIVE_URL`, `NEXT_PUBLIC_REPO_URL`.
3. Regenerate final PDF with live URLs:
   ```bash
   NEXT_PUBLIC_LIVE_URL=https://your-app.vercel.app NEXT_PUBLIC_REPO_URL=https://github.com/your-user/briefready npm run generate:report
   ```
4. Commit the updated `public/BriefReady_Round2_Project_Report.pdf` and push to trigger final Vercel deployment.
5. Verify live site workflow (Sample Request + Live AI custom message + PDF download).
6. Submit updated PDF, live URL, and GitHub URL on Lufolio and the Google Form.
