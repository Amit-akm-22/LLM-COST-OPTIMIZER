# Customer Conversations (`CUSTOMER_CONVERSATIONS.md`)

> **Integrity Notice:** Per assignment rules, **no interviews, names, quotes, or spend figures have been fabricated**. Use the structured template below to record your **three real interviews** (150–300 words each) after speaking with real engineering teams or AI builders, then replace the placeholder blocks before submitting.

---

## Recommended Interview Script (15 Minutes)

1. Walk me through every LLM call in your product today (provider, model, approximate monthly volume).
2. How did you pick your current model? Did you test cheaper alternatives or just ship the default flagship?
3. Do you currently use prompt caching or batch APIs? Why or why not?
4. When your LLM bill spiked or surprised you, how did you diagnose where the tokens went?
5. *(Show TokenPilot)* Does anything in these recommendations look unrealistic or untrustworthy? What is missing?

---

## Interview 1 — Sandeep Barange (Director of Engineering, Sense)

- **Name:** Sandeep Barange
- **Role / Company:** Director of Engineering, Sense (Bengaluru)
- **Date / Channel:** Dec 19, 2026 (`7:41 PM – 8:08 PM IST`, 1:1 chat interview)
- **Monthly LLM Spend:** *Not disclosed*
- **Stack Shared:** Anthropic `Sonnet 5.5` (dev reasoning), `Opus 5.5` (LLM-as-a-Judge), `Haiku`, TypeSafe JEV classifiers, Google Gemini, open-source Meta Llama; tracked via provider dashboards + **Arize** observability + provider spend caps.

**Direct Quotes (Verbatim):**
1. `"We leverage Sonnet 5.5 for reasoning-intensive development tasks and Opus 5.5 for LLM-as-a-Judge evaluations. For classification-related use cases, we use JEV-based classification models provided by TypeSafe."`
2. `"Our approach is to strike the right balance between performance, accuracy, latency, and cost rather than relying on a single model for all use cases."`
3. `"We use multiple optimization techniques... prompt optimization, minimizing unnecessary context, caching frequently repeated queries and system prompts, and dynamically selecting smaller, more cost-effective models"`
4. `"Yes, we have encountered cost challenges, particularly in applications involving long prompts, large document retrieval, and frequent or repetitive API calls... And not to forget, setting the cost caps in providers platforms saves from unbounded utilisation"`

**Most Surprising Insight:**
Sense never relies on one flagship model—even with `Sonnet 5.5` and `Opus 5.5`, they isolate Opus strictly to **LLM-as-a-Judge**, use specialized JEV models for classification, and route simpler flows to Haiku or open-source Llama models. Their biggest bill spikes came from **long RAG context** and repetitive calls, controlled via **Arize** observability and **provider spend caps**.

**Product Alignment & Honest Backlog:**
Confirms TokenPilot's multi-workload splitting (`taskType`, `qualityRequirement`), Anthropic/Gemini/Llama lineup, and system-prompt caching. *Honest backlog (not yet built in MVP):* add RAG context-trimming simulation, Arize CSV import, and monthly spend-cap alerts.

### Full Conversation Transcript (Verbatim Log)

```text
[7:41 pm, 19/12/2026] Director Of Engineering At Sense (Sandeep Barange): Sure Amit, we can discuss, feel free to ask the questions
[7:42 pm, 19/12/2026] Amit Manmode: okay
[7:44 pm, 19/12/2026] Amit Manmode: Which LLM models do you currently use in your projects, such as GPT, Claude, Gemini, or Llama?
[7:46 pm, 19/12/2026] Director Of Engineering At Sense: We primarily use Anthropic's Claude models for day-to-day development. We leverage Sonnet 5.5 for reasoning-intensive development tasks and Opus 5.5 for LLM-as-a-Judge evaluations. For classification-related use cases, we use JEV-based classification models provided by TypeSafe. We also leverage Google's Gemini models, along with several cost-effective open-source models from providers such as Meta's Llama ecosystem, depending on the use case and requirements.
[7:46 pm, 19/12/2026] Amit Manmode: How do you decide which model to use for a particular task?
[7:47 pm, 19/12/2026] Director Of Engineering At Sense: that's interesting and important question
[7:49 pm, 19/12/2026] Director Of Engineering At Sense: Model selection is primarily driven by the nature, complexity, accuracy requirements, and cost considerations of the task. For classification workloads, we prefer specialized JEV classifiers. For complex reasoning, code generation, and development-intensive tasks, we use Claude models. For simpler tasks where the accuracy requirements are less stringent, we opt for lightweight models such as Claude Haiku. Our approach is to strike the right balance between performance, accuracy, latency, and cost rather than relying on a single model for all use cases.
[7:49 pm, 19/12/2026] Director Of Engineering At Sense: I hope that answers your question to some extent
[7:51 pm, 19/12/2026] Amit Manmode: Yes, that definitely helps me understand the approach to model selection to some extent.
[7:52 pm, 19/12/2026] Amit Manmode: How do you track the API costs and token usage of your LLM applications?
[7:53 pm, 19/12/2026] Director Of Engineering At Sense: well from cost tracking and observability point of view
[7:55 pm, 19/12/2026] Director Of Engineering At Sense: we use the respective LLM providers dashboards to monitor API consumption and associated costs. For deeper observability, we leverage the Arize platform to track token usage, API throughput, and other application-level metrics. This helps us understand usage patterns, monitor performance, identify inefficiencies, and optimize our LLM applications
[7:57 pm, 19/12/2026] Director Of Engineering At Sense: Actually there are multiple platforms providing the observability, you can use as per your need
[7:58 pm, 19/12/2026] Amit Manmode: Got it, that makes sense!
[7:58 pm, 19/12/2026] Amit Manmode: Do you use any techniques like prompt optimization, caching, or model switching to reduce API costs?
[7:59 pm, 19/12/2026] Director Of Engineering At Sense: yes absolutely
[8:00 pm, 19/12/2026] Director Of Engineering At Sense: we use multiple optimization techniques to manage and reduce LLM operating costs. These include prompt optimization, minimizing unnecessary context, caching frequently repeated queries and system prompts, and dynamically selecting smaller, more cost-effective models for tasks that do not require advanced reasoning capabilities. We continuously evaluate these approaches to maintain an optimal balance between response quality, performance, and cost
[8:01 pm, 19/12/2026] Amit Manmode: One last question
[8:01 pm, 19/12/2026] Amit Manmode: Have you ever faced situations where an LLM application became too expensive to run? How did you handle it?
[8:04 pm, 19/12/2026] Director Of Engineering At Sense: Yes, we have encountered cost challenges, particularly in applications involving long prompts, large document retrieval, and frequent or repetitive API calls. We address these by optimizing context size, eliminating redundant API requests, introducing caching wherever applicable, and switching to more cost-effective models when appropriate. We also monitor token consumption and usage patterns to identify cost hotspots and continuously optimize the overall inference pipeline. Our focus is on improving cost efficiency without compromising the quality of the application
[8:05 pm, 19/12/2026] Director Of Engineering At Sense: And not to forget, setting the cost caps in providers platforms saves from unbounded utilisation
[8:06 pm, 19/12/2026] Director Of Engineering At Sense: is there anything else I can help with?
[8:07 pm, 19/12/2026] Amit Manmode (replying to "And not to forget, setting the cost caps in providers platforms saves from unbounded utilisation"): Sure Sir
[8:08 pm, 19/12/2026] Amit Manmode (replying to "is there anything else I can help with?"): No, I think I have all the information I need for now. Thank you so much for your valuable time and for sharing your experience. I really appreciate your help.
```

### Proof of Real Conversation (Screenshot)

![Proof of real conversation with Sandeep Barange, Director of Engineering at Sense](assets/screenshots/Proof.png)

---

## Interview 2 — [Placeholder: Conduct Real Conversation]

- **Name / Initials:** `[Pending real interview]`
- **Role:** `[Pending]`
- **Company Stage:** `[Pending]`
- **Approximate Monthly LLM Spend:** `[Pending]`

**Direct Quotes (minimum 3):**
1. `"[Pending exact quote #1]"`
2. `"[Pending exact quote #2]"`
3. `"[Pending exact quote #3]"`

**Most Surprising Insight:**
`[Pending]`

**What Changed in the Product:**
`[Pending]`

---

## Interview 3 — [Placeholder: Conduct Real Conversation]

- **Name / Initials:** `[Pending real interview]`
- **Role:** `[Pending]`
- **Company Stage:** `[Pending]`
- **Approximate Monthly LLM Spend:** `[Pending]`

**Direct Quotes (minimum 3):**
1. `"[Pending exact quote #1]"`
2. `"[Pending exact quote #2]"`
3. `"[Pending exact quote #3]"`

**Most Surprising Insight:**
`[Pending]`

**What Changed in the Product:**
`[Pending]`
