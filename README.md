Uliong-AI

<p align="center">
  <strong>Evidence-driven threat intelligence for suspicious digital content.</strong>
  <br />
  An AI-assisted platform for investigating suspicious messages and URLs.
  <br /><br />
  <a href="https://github.com/Josh-Fynly/uliong-ai">
    <img src="https://img.shields.io/badge/Repository-Uliong--AI-181717?style=for-the-badge&logo=github" alt="GitHub Repository" />
  </a>
  <img src="https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/License-Apache_2.0-blue.svg?style=for-the-badge" alt="Apache 2.0 License" />
</p>---

Overview

Uliong-AI is an AI-assisted security analysis application designed to help users investigate suspicious digital content, including messages and URLs. It returns a structured assessment with a risk score, risk classification, threat indicators, an explanation, and a recommended action.

The project focuses on making suspicious content easier to examine while keeping the analysis workflow explicit and the underlying application security-conscious.

Project status: Under active development. Uliong-AI is an experimental analysis tool, not a certified security product. AI-generated assessments are probabilistic and must not be treated as definitive proof that content is safe or malicious.

Current capabilities

Capability| Current implementation
Text analysis| Users can submit text for AI-assisted analysis.
URL analysis| Users can submit a URL or domain for AI-assisted assessment.
URL validation| URL input is normalized and validated before submission.
AI providers| The Edge Function supports OpenAI and Google Gemini.
Structured assessment| Risk score, risk level, threat indicators, explanation, recommended action, and confidence value.
Authentication| Supabase Auth protects application routes and authenticated analysis workflows.
Analysis persistence| Successful analyses are saved to the authenticated user's account.
Analysis history| Users can retrieve previously saved analyses.
Dashboard| Dashboard statistics are derived from persisted analysis records.

Important scope boundaries

- URL analysis evaluates the submitted URL string. The application does not visit the destination, crawl its page, follow redirects, or query an independent URL-reputation service.
- Image OCR is not implemented.
- PDF and DOCX text extraction are not implemented.
- The currently exposed Scan Centre input modes are Text and URL.

How analysis works

The browser handles the user interface and authenticated data access. AI-provider communication is performed by a Supabase Edge Function. Saving the resulting analysis is a separate frontend data-access operation.

flowchart TD
    A[User submits text or URL] --> B[Scan Centre]
    B --> C[aiService]
    C --> D[Supabase Edge Function]
    D --> E[Verify bearer token]
    E -->|Invalid| F[Return authentication error]
    E -->|Valid| G[Validate request]
    G --> H[Select configured AI provider]
    H --> I[OpenAI or Google Gemini]
    I --> J[Parse and validate provider response]
    J --> K[Return structured analysis]
    K --> L[Frontend builds analysis draft]
    L --> M[Authenticated Supabase database insert]
    M --> N[Display saved result]
    M --> O[History and dashboard data]

Analysis response

The analysis service returns a structured result containing:

Field| Description
"riskScore"| Numeric risk score from 0 to 100.
"riskLevel"| Application classification: "safe", "suspicious", or "high_risk".
"threatIndicators"| Structured indicators, including detection state, severity, and description.
"aiExplanation"| Explanation returned by the AI provider.
"recommendedAction"| Suggested next step.
"confidenceLevel"| Confidence value returned in the structured analysis.
"stageDurations"| Timing information for stages measured by the analysis service.

The application assigns risk levels using configured score thresholds: scores up to 30 are classified as "safe", scores from 31 to 60 as "suspicious", and scores above 60 as "high_risk". These are application-defined categories, not independently validated security measurements.

Architecture

Application flow

1. The user submits text or a URL through the Scan Centre.
2. The frontend validates the input and calls the AI service.
3. The AI service invokes the "analyze-content" Supabase Edge Function.
4. The Edge Function verifies the user's bearer token, validates the request, and calls the selected AI provider.
5. The Edge Function validates and returns the structured analysis. It does not insert the analysis into the database.
6. The frontend converts the response into an analysis draft and saves it through the authenticated Supabase client.
7. The database returns the persisted record, which is displayed and made available to History and dashboard views.

Technology stack

Layer| Technologies
Frontend| React, TypeScript
Build system| Vite
Styling| Tailwind CSS
Routing| React Router
State management| Zustand
Forms and validation| React Hook Form, Zod
Data visualisation| Recharts
Animation| Framer Motion
Backend services| Supabase
Authentication| Supabase Auth
Database| PostgreSQL
Serverless processing| Supabase Edge Functions
AI providers| OpenAI, Google Gemini
Edge Function runtime| Deno

Project structure

uliong-ai/
├── src/
│   ├── components/
│   │   ├── landing/
│   │   ├── layout/
│   │   └── ui/
│   ├── lib/
│   │   ├── aiService.ts
│   │   ├── analysesApi.ts
│   │   ├── analysisStatus.ts
│   │   ├── constants.ts
│   │   ├── ocrService.ts
│   │   ├── supabaseClient.ts
│   │   └── utils.ts
│   ├── pages/
│   ├── stores/
│   ├── types/
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── supabase/
│   └── functions/
│       └── analyze-content/
│           └── index.ts
├── package.json
├── tsconfig.json
├── vite.config.ts
├── LICENSE
└── README.md

Getting started

Prerequisites

- Node.js compatible with the project's Vite version
- npm
- A Supabase project
- An OpenAI API key or Google Gemini API key for the provider you intend to use

1. Clone the repository

git clone https://github.com/Josh-Fynly/uliong-ai.git
cd uliong-ai

2. Install dependencies

npm install

3. Configure frontend environment variables

Create a ".env.local" file in the project root:

VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_ANON_KEY

Use values from your own Supabase project. These variables configure the browser-side Supabase client; they are not AI-provider credentials.

4. Start the development server

npm run dev

5. Build for production

npm run build

To preview the production build locally:

npm run preview

Supabase and Edge Function configuration

The AI analysis endpoint is implemented in:

"supabase/functions/analyze-content/index.ts"

Deploy the function after installing and configuring the Supabase CLI, authenticating, and linking the intended Supabase project:

supabase functions deploy analyze-content

Server-side secrets

Configure the provider credentials as Supabase Edge Function secrets:

Secret| Purpose
"OPENAI_API_KEY"| Authenticates requests to OpenAI.
"GEMINI_API_KEY"| Authenticates requests to Google Gemini.
"ALLOWED_ORIGINS"| Comma-separated list of permitted browser origins.

The function also uses the Supabase-provided "SUPABASE_URL" and "SUPABASE_ANON_KEY" environment variables for authentication verification.

Never put AI-provider credentials in frontend environment variables or commit secrets to version control.

Database expectations

The frontend data-access layer writes to the "public.analyses" table using the authenticated Supabase client. It does not accept a caller-supplied "user_id" and does not use a service-role key for browser-side persistence.

The application expects database Row Level Security (RLS) to enforce per-user access to analysis records. The inspected repository does not contain a tracked database migration defining the table constraints or RLS policies. Configure and verify those controls in the target Supabase project before relying on them as the database ownership boundary.

Security considerations

Security controls implemented in the application include:

- Authentication verification: The Edge Function extracts the bearer token and verifies it with Supabase Auth.
- Request validation: Request method, content type, scan type, provider, URL format, and content length are checked.
- Server-side AI credentials: Provider API keys are read from Edge Function environment secrets.
- Origin checks: Browser origins are checked against the configured allowlist.
- Provider timeout: AI-provider requests use a bounded timeout.
- Response validation: Provider output is parsed and checked against the expected structure and value ranges.
- Authenticated persistence: The frontend data-access layer uses the user's authenticated Supabase session and does not accept a caller-supplied owner ID.

These controls do not make the application immune to abuse, prompt injection, inaccurate AI output, or configuration errors. Database RLS must be correctly configured and independently verified.

Submitted content is treated as untrusted input in the AI prompt. This is a defensive prompt-design measure, not a guarantee that prompt injection or model manipulation can be prevented.

Known limitations and reliability work

Area| Current status
Text analysis| Implemented through the OpenAI and Gemini integrations.
URL intelligence| AI-assisted assessment of the submitted URL string; no independent reputation engine or live destination inspection.
Image OCR| Not implemented; the OCR service is a placeholder.
PDF/DOCX extraction| Not implemented.
Analysis history| Retrieval of persisted analysis records is implemented.
Dashboard statistics| Derived from saved analysis records.
Database migrations| No migration files are currently tracked in the inspected repository.
Automated tests| No test script is declared in "package.json".

Persistence failure handling

Analysis generation and database persistence are separate steps. If the AI provider returns a result but the subsequent database insert fails, the current Scan Centre reports an error and does not display the generated result. A future reliability improvement is to preserve the generated result and allow the database save to be retried without repeating the AI-provider request.

Development priorities

These are planned improvements, not claims of completed functionality:

- Improve recovery when analysis generation succeeds but persistence fails.
- Add tracked database migrations and verify RLS policies and table constraints.
- Add automated tests for critical analysis, persistence, and access-control workflows.
- Implement genuine OCR if image analysis is introduced.
- Implement actual PDF and DOCX text extraction if document analysis is introduced.
- Explore independent URL and domain reputation sources.
- Improve operational observability and error reporting.

Contributing

Contributions should be focused, reviewable, and consistent with the project's security principles.

1. Understand the affected components and dependencies.
2. Identify relevant security assumptions and data boundaries.
3. Implement focused changes.
4. Run the production build and relevant checks.
5. Document new configuration requirements and known limitations.

Do not commit secrets, real user credentials, or private user data.

License

Uliong-AI is licensed under the Apache License, Version 2.0. See "LICENSE" (LICENSE) for the complete license text.

---

<p align="center">
  <strong>ULIONG-AI</strong>
  <br />
  Evidence before verdicts.
  <br />
  <sub>Security through engineering.</sub>
  <br /><br />
  <a href="https://github.com/Josh-Fynly">Josh Fynly</a>
  · Backend and Systems Engineering
</p>
