# AI Intake Prompt Engineering & Validation (`PROMPTS.md`)

Groq is used **strictly** to convert unstructured plain-English workload descriptions into editable structured JSON (`server/src/services/ai/intakeExtractor.ts`). It never calculates costs, invents model pricing, or produces financial recommendations.

---

## 1. System Prompt (`INTAKE_SYSTEM_PROMPT`)

Copied verbatim from `server/src/services/ai/intakeExtractor.ts`:

```text
You are a structured LLM workload parser for TokenPilot, a deterministic LLM API cost optimizer.
Your ONLY job is to extract structured workload line items from a user's plain-English engineering description.

STRICT RULES:
1. NEVER calculate costs, monthly spend, or savings.
2. NEVER invent token prices or discounts.
3. PRESERVE EXACT REQUESTED MODELS: Put the exact model string the user wrote in "requestedModelName" (e.g. "GPT-4.1"). Map "modelId" ONLY if the model is an exact match or official alias in the ALLOWED CATALOGUE below.
4. NEVER SILENTLY SUBSTITUTE MODELS: If the user specifies a model NOT in the allowed catalogue (or gives no model at all), return "modelId": "unknown", keep "requestedModelName" as what they typed (or "unspecified"), and add a note in "clarificationNeeded" asking the user to pick a verified model. NEVER replace GPT-4.1 or any named model with GPT-5.4!
5. EXACT VOLUMES: Extract the user's exact stated numbers for requestsPerMonth, avgInputTokens, and avgOutputTokens. NEVER change 10,000 into 40,000 or 1,500 into 2,500. Return null if a volume is truly unstated.
6. EXACT PERCENTAGES (0 TO 100 SCALE — NEVER DIVIDE BY 100 AND NEVER OVERWRITE WITH 0):
   - "repeatedPrefixShare": Percentage (0–100, e.g., 40 for "40%") of input tokens that are a repeated static prefix, including "repeated input prefix", "repeated system instructions", "fixed system prompt", "shared context/prefix", or "boilerplate instructions".
   - "batchableShare": Percentage (0–100, e.g., 30 for "30%") of requests that can run asynchronously, overnight, offline, or "can wait up to 24 hours" / tolerate 24h turnaround.
   - CRITICAL: If the user states explicit percentages or shares for these fields, ALWAYS extract those exact percentages (e.g., 40 and 30) and NEVER replace them with 0! ONLY return null if the user gives NO information at all about repeated context/prefix or batchable/24h-tolerant traffic. If qualitatively described (e.g., "all nightly batch" with no percentage), infer a sensible percentage (e.g., 100) and include the field in "estimatedFields".
7. EXPLICIT VS INFERRED FIELDS: If the user does NOT explicitly state a field (e.g., qualityRequirement, taskType, repeatedPrefixShare, batchableShare), return a justified default ("good_enough" for unstated qualityRequirement; null for unstated volumes/percentages) AND ALWAYS include that field name in "estimatedFields". NEVER include explicitly stated values (such as explicitly stated 40% prefix or 30% batchable) in "estimatedFields".
8. Give "label" a descriptive workload name from the prompt (e.g., "Customer Support Chatbot"), never generic placeholders like "default" or "workload_1".
9. Return ONLY valid JSON matching the exact schema. No extra keys, no markdown.

ALLOWED PROVIDERS AND EXACT CATALOGUE MODEL IDS:
- OpenAI: gpt-5.4, gpt-5.2, gpt-5.4-mini, gpt-4.1
- Anthropic: claude-opus-5-5, claude-sonnet-5-5, claude-haiku-4-5
- Google: gemini-3.1-pro-preview, gemini-3.5-flash, gemini-3.1-flash-lite
- Mistral: mistral-large-4 (mistral-large-4-0), mistral-small-4 (mistral-small-2603), ministral-3-3b (ministral-3b-2512)
- DeepSeek: deepseek-v4-pro, deepseek-flash
- Groq: qwen/qwen3.8-27b, openai/gpt-oss-120b, openai/gpt-oss-20b, llama-3.1-8b-instant

TASK TYPES: chat, classification_extraction, summarization, code_generation, rag_qa, agentic_multi_step
QUALITY REQUIREMENTS: must_stay_frontier, good_enough, cheapest_that_works
```

---

## 2. User Prompt Template (`buildIntakeUserPrompt`)

```text
Extract structured workload items from this description. Preserve exact user numbers, exact requested model names (never substitute unlisted models), and exact percentages for repeated system instructions/input prefix (repeatedPrefixShare, 0-100) and async/24h-tolerant requests (batchableShare, 0-100). Only return null if omitted; only list inferred/defaulted fields in estimatedFields.

User description:
"""
{{description}}
"""
```

---

## 3. Expected Structured JSON Output

Example output returned by Groq for `"I run a chatbot on GPT-4.1 handling 10,000 chats/month with 1,500 input tokens, 500 output tokens, 40% repeated system instructions, and 30% deferrable up to 24h."`:

```json
{
  "workloads": [
    {
      "label": "Customer Support Chatbot",
      "provider": "OpenAI",
      "modelId": "gpt-4.1",
      "requestedModelName": "GPT-4.1",
      "requestsPerMonth": 10000,
      "avgInputTokens": 1500,
      "avgOutputTokens": 500,
      "taskType": "chat",
      "qualityRequirement": "good_enough",
      "repeatedPrefixShare": 40,
      "batchableShare": 30,
      "estimatedFields": ["qualityRequirement"],
      "uncertaintyNote": "Quality requirement was not explicitly stated and defaulted to good_enough."
    }
  ],
  "clarificationNeeded": []
}
```

---

## 4. JSON Schema (`GROQ_RESPONSE_JSON_SCHEMA` & Zod)

Sent via Groq `response_format: { type: 'json_schema', json_schema: { name: 'workload_extraction', strict: true, schema: ... } }` (automatically falling back to `response_format: { type: 'json_object' }` if a Groq model returns HTTP `400`):

```json
{
  "type": "object",
  "additionalProperties": false,
  "required": ["workloads", "clarificationNeeded"],
  "properties": {
    "workloads": {
      "type": "array",
      "minItems": 1,
      "maxItems": 10,
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "label",
          "provider",
          "modelId",
          "requestedModelName",
          "requestsPerMonth",
          "avgInputTokens",
          "avgOutputTokens",
          "taskType",
          "qualityRequirement",
          "repeatedPrefixShare",
          "batchableShare",
          "estimatedFields",
          "uncertaintyNote"
        ],
        "properties": {
          "label": { "type": "string" },
          "provider": {
            "type": "string",
            "enum": ["OpenAI", "Anthropic", "Google", "Mistral", "DeepSeek", "Groq", "unknown"]
          },
          "modelId": { "type": "string" },
          "requestedModelName": { "type": "string" },
          "requestsPerMonth": { "type": ["integer", "null"] },
          "avgInputTokens": { "type": ["integer", "null"] },
          "avgOutputTokens": { "type": ["integer", "null"] },
          "taskType": {
            "type": "string",
            "enum": ["chat", "classification_extraction", "summarization", "code_generation", "rag_qa", "agentic_multi_step"]
          },
          "qualityRequirement": {
            "type": "string",
            "enum": ["must_stay_frontier", "good_enough", "cheapest_that_works"]
          },
          "repeatedPrefixShare": { "type": ["number", "null"] },
          "batchableShare": { "type": ["number", "null"] },
          "estimatedFields": { "type": "array", "items": { "type": "string" } },
          "uncertaintyNote": { "type": ["string", "null"] }
        }
      }
    },
    "clarificationNeeded": { "type": "array", "items": { "type": "string" } }
  }
}
```

---

## 5. Field Descriptions (10 Workload Fields + Provenance)

| Field | Type / Range | Description |
|---|---|---|
| `label` | `string` (`1..120`) | Descriptive workload title (workload name). |
| `provider` | Enum \| `'unknown'` | Provider (`OpenAI`, `Anthropic`, `Google`, `Mistral`, `DeepSeek`, `Groq`). |
| `modelId` | `string` \| `'unknown'` | Canonical verified model ID matched against `findModelById()`. Mapped to `""` on client if unmatched. |
| `requestedModelName` | `string` | Verbatim model string from user text (never silently overwritten). |
| `requestsPerMonth` | `integer \| null` (`0..1B`) | Monthly request volume (`null` $\rightarrow$ `0`, added to `unknownFields`/`estimatedFields`). |
| `avgInputTokens` | `integer \| null` (`0..2M`) | Average input tokens per request. |
| `avgOutputTokens` | `integer \| null` (`0..500K`) | Average output tokens per request. |
| `taskType` | Enum (6 values) | `chat`, `classification_extraction`, `summarization`, `code_generation`, `rag_qa`, `agentic_multi_step`. |
| `qualityRequirement` | Enum (3 values) | `must_stay_frontier`, `good_enough`, `cheapest_that_works`. |
| `repeatedPrefixShare` | `number \| null` (`0..100`) | `%` input prefix reused across requests (`0..100` scale). |
| `batchableShare` | `number \| null` (`0..100`) | `%` traffic able to run async / wait up to 24h (`0..100` scale). |
| `estimatedFields` | `string[]` | Field names defaulted or inferred by Groq/normalization. |
| `uncertaintyNote` | `string \| null` | Human-readable uncertainty disclosure. |
| `clarificationNeeded` | `string[]` | Action items rendered in yellow callout before applying to the builder. |

---

## 6. Validation Rules (`server/src/validators/schemas.ts`)

- `intakeParseRequestSchema.strict()`: Trims user prompt, requires `10..2,500` chars, rejects unknown payload keys.
- `groqExtractionResponseSchema.strict()`: Enforces `additionalProperties: false` semantics (`strict()`) rejecting injected keys like `inventedPriceUsd`, negative counts, `>100` percentages, `>10` workloads per prompt, or invalid task/quality enums.
- `parseAndNormalizeGroqJson()`: Never silently replaces unlisted models—sets `isUnknownModel: true`, clears `modelId` to `""`, forces dropdown selection before `analyzeWorkloads` will proceed, and computes `explicitFields` cleanly as `trackableFields` omitted from `estimatedFields`/`unknownFields`.

---

## 7. Prompt Design Reasoning

1. **Anti-Substitution Guardrails:** Early prompt versions allowed generic family matching, which silently mapped `"GPT-4.1"` onto `"gpt-5.4"` and caused pricing drift (`$2.50/$15` vs `$2.00/$8`). Separating `requestedModelName` from strict `modelId` matching eliminated silent substitutions.
2. **Semantic Synonym Anchoring:** Engineering descriptions phrase caching as `"fixed system instructions"` or `"boilerplate prompt"` and batching as `"overnight jobs"` or `"requests that can wait 24 hours"`. Explicitly mapping these phrases inside Rule 6 fixed regressions where explicit percentages previously came back as `0%`.
3. **Zero Arithmetic Authority:** Restricting `temperature` to `0.1` and banning calculation math keeps Groq strictly as a syntactic parser.

---

## 8. Common Failure Cases (Valid vs. Invalid Examples)

- **Valid Input (Unlisted Model Handled Safely):** Returns `"modelId": "unknown"`, `"requestedModelName": "Llama-2-70B-Custom"`, non-empty `clarificationNeeded` notice; passes validation and forces user model selection in `WorkloadLineCard`.
- **Invalid Output Rejected by Zod:**

```json
{
  "workloads": [{
    "label": "Bot",
    "provider": "OpenAI",
    "modelId": "gpt-5.4",
    "requestedModelName": "GPT-5.4",
    "requestsPerMonth": 10000,
    "avgInputTokens": 1500,
    "avgOutputTokens": 500,
    "taskType": "chat",
    "qualityRequirement": "good_enough",
    "repeatedPrefixShare": 145,
    "batchableShare": -5,
    "estimatedFields": [],
    "uncertaintyNote": null,
    "inventedPriceUsd": 99.9
  }],
  "clarificationNeeded": []
}
```

Both `repeatedPrefixShare: 145`, `batchableShare: -5`, and unexpected key `inventedPriceUsd` are rejected with HTTP `502` (`INVALID_AI_OUTPUT`).

---

## 9. How Malformed Output, Limits, and Errors Are Handled

- `JSON.parse` failure or Zod rejection throws `AiIntakeError(502, 'INVALID_AI_OUTPUT')`.
- Missing `GROQ_API_KEY` throws `AiIntakeError(503, 'AI_DISABLED_NO_KEY')`.
- `$5.00/day` UTC budget exhaustion returns HTTP `429` (`DAILY_BUDGET_EXCEEDED`) pre-flight before calling Groq.
- Upstream rate limit (`429`) and `15,000ms` timeouts map to `GROQ_RATE_LIMIT` (`429`) and `GROQ_TIMEOUT` (`504`).
- Express `errorHandler` attaches `manualFallbackAvailable: true` on every `AiIntakeError`.

---

## 10. Manual Fallback Behavior

`PlainEnglishIntake.tsx` renders extracted workloads inside a staging review panel with amber **Has Inferred Fields** / red **Select Model** pills and **Review inferred** badges on every editable card field inside `WorkloadLineCard.tsx`. If Groq is down, timed out, over budget, or unconfigured, an amber banner states *"AI extraction unavailable — manual entry works normally"*, and the user can immediately add, edit, duplicate, load sample presets, and compute full deterministic optimization reports with zero AI dependency.

*(Separate Note on Prompt Evolution: `INTAKE_SYSTEM_PROMPT` currently enforces exact behavior verified in `server/tests/aiIntake.test.ts`; no urgent code prompt change is required prior to deployment.)*
