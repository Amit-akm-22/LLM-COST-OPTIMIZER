export const CLIENT_BRANDING = {
  productName: import.meta.env.VITE_APP_NAME || 'TokenPilot',
  subtitle: 'LLM Cost Optimizer',
  sponsorName: 'Meterline',
  supportEmail: 'hello@tokenpilot.dev',
  meterlineUrl: 'https://meterline.dev',
} as const;

export const PROJECT_METADATA = {
  name: 'TokenPilot — LLM Cost Optimizer',
  category: 'Full Stack',
  year: 2026,
  tech: [
    'React',
    'TypeScript',
    'Tailwind CSS',
    'Node.js',
    'Express',
    'PostgreSQL',
    'Prisma',
    'Groq API',
  ],
  liveUrl: 'https://llm-cost-optimizer-five-liart.vercel.app',
  githubUrl: 'https://github.com/Amit-akm-22/LLM-COST-OPTIMIZER',
  accentColor: '#7EB8F7',
  description:
    'TokenPilot helps developers and startups estimate how much they spend on AI APIs each month and find easy ways to lower those bills without hurting output quality. Users can describe their AI usage in plain English or fill in exact token numbers, compare 19 models across 6 providers (OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, and Groq), and see clear savings from switching models, prompt caching, batch processing, and smart traffic routing.',
  impact:
    'Built a complete, zero-budget SaaS cost calculator where AI only converts plain-English descriptions into structured fields while deterministic TypeScript logic handles every dollar calculation with zero double-counting. Added shareable report links (with private emails removed), dark/light themes, 37 automated tests, and full live deployment across Vercel, Render, and Neon PostgreSQL.',
} as const;
