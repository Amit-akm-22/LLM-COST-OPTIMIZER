# Project Retrospective — TokenPilot

> **Draft Template Notice:** Complete each section below (150–400 words per question) using your own genuine experiences after testing, conducting customer interviews, and deploying the application. Do not leave placeholder commentary in your final submission.

## 1. Hardest Bug and How It Was Found

[Draft template — replace with your actual debugging story, 150–400 words]

Prompts to reflect on while writing:
- Which bug took the longest to diagnose (e.g., an overlapping caching/batching calculation edge case, a CORS/proxy mismatch between Vercel and Render, Prisma migration/connection pooling with Neon, or a Zod validation failure on Groq output)?
- What symptom did you first observe, what hypothesis failed, and what test or log line exposed the root cause?
- What automated regression test or guard did you add afterward?

---

## 2. A Decision Reversed and Why

[Draft template — replace with a real architectural or product decision you changed, 150–400 words]

Prompts to reflect on while writing:
- Compare your initial assumption vs. what evidence (pricing research, tests, or user conversations) convinced you to reverse course—for example, keeping `null` enterprise prices and reporting DeepSeek's 2-model lineup honestly rather than filling 18 rows artificially, or changing how smart routing interacts with `good_enough` quality gates.
- What was the cost of changing direction, and how did the final design improve?

---

## 3. How the AI Intake Prompt Evolved (Including an Input That Broke an Early Version)

[Draft template — describe how you tested and refined `PROMPTS.md`, 150–400 words]

Prompts to reflect on while writing:
- Paste a real user input you tested (such as vague workloads missing token counts, legacy model names like "GPT-4" or "Claude 3.5", or multi-job paragraphs) that caused an early prompt to hallucinate volumes, emit extra JSON keys, or invent prices.
- Explain how switching to `json_schema` strict mode, adding `estimatedFields` + explicit `null` instructions, and enforcing `.strict()` Zod validation fixed it.

---

## 4. How AI Coding Tools Were Used, What Was Not Trusted, and an Example of an Error Caught

[Draft template — reflect honestly on your workflow with AI tools, 150–400 words]

Prompts to reflect on while writing:
- Where did AI speed up scaffolding (boilerplate routes, Tailwind layouts, test setup)?
- What did you refuse to trust without verification (model IDs, current 2026 provider pricing, free-tier limits, caching minimums, and mathematical formulas)?
- Describe a specific mistake or discrepancy caught (for instance, third-party pricing aggregators showing stale Groq GPT-OSS rates or deprecated models like `qwen3-32b` and `deepseek-chat`, or npm package version mismatches like `globals@^25.15.0`).

---

## 5. Honest Self-Rating (1–10)

> Replace each score and one-sentence justification with your genuine self-assessment upon completion.

- **Discipline:** `[X/10]` — [One sentence reflecting on daily commits, verification discipline, and scope control.]
- **Code Quality:** `[X/10]` — [One sentence reflecting on separation of concerns, strict TypeScript types, and clean error handling.]
- **Design Sense:** `[X/10]` — [One sentence reflecting on visual hierarchy, mobile responsiveness, and Lighthouse accessibility.]
- **Problem-Solving:** `[X/10]` — [One sentence reflecting on handling disjoint math, free-tier cold starts, and graceful fallbacks.]
- **Product Thinking:** `[X/10]` — [One sentence reflecting on honesty around low savings, PII protection, and customer interviews.]
