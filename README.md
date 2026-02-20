# AOP Builder

A production-ready web app that generates complete, board-ready **Annual Operating Plans (AOPs)** using Anthropic Claude — tailored to your business type, priorities, and financial profile.

---

## Features

| Feature | Details |
|---|---|
| 📋 12-section AOP | Cover → Sign-off, all structured sections |
| 🏢 Business-type aware | Modules auto-selected for SaaS, B2B, D2C, Manufacturing |
| 📊 KPI Scorecard | 8–12 KPIs with quarterly targets |
| 🗂️ Dept-wise plans | Initiatives, milestones, owners, risk tables |
| 📥 Download .md | Raw Markdown for Notion/Confluence import |
| 🌐 Download .html | Self-contained, print-ready HTML document |
| 🖨️ Print to PDF | Opens browser print dialog with A4 layout |
| ✅ Zod validation | All form fields validated before API call |
| 🔒 Rate limiting | 5 req/min per IP (in-memory) |

---

## Quick Start

### 1. Clone and install

```bash
git clone https://github.com/your-org/aop-builder.git
cd aop-builder
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Edit `.env.local` and add your Anthropic API key:

```
ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxxxxxxxxx
```

Get your key at [console.anthropic.com](https://console.anthropic.com).

### 3. Run locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Structure

```
aop-builder/
├── app/
│   ├── api/
│   │   └── generate/
│   │       └── route.ts        # POST /api/generate — calls Anthropic
│   ├── globals.css             # Tailwind + AOP preview styles
│   ├── layout.tsx              # Root layout
│   └── page.tsx                # Main UI (form + preview)
├── lib/
│   ├── schema.ts               # Zod schema + TypeScript types
│   ├── prompt.ts               # Loads prompt + injects client JSON
│   └── render.ts               # Markdown → print-ready HTML
├── prompts/
│   └── aop_prompt.txt          # Master AOP generation prompt
├── .env.example                # Environment variable template
├── next.config.ts
├── tailwind.config.ts
└── tsconfig.json
```

---

## API Reference

### `POST /api/generate`

**Request body:**
```json
{
  "formData": {
    "companyName": "Acme Corp",
    "industryType": "SAAS",
    "companyStage": "growth",
    "headcount": "80",
    "planningYear": "FY 2025-26",
    "currency": "USD",
    "annualRevenue": "$6M ARR",
    "revenueTarget": "$10M ARR",
    "priority1": "Expand US mid-market",
    "priority2": "Reduce churn below 7%",
    "priority3": "Launch mobile app",
    "budgetApproach": "hybrid",
    "biggestChallenge": "Engineering talent shortage",
    "keyMetricsBaseline": "NPS 38, Churn 11%, CAC $15K",
    "outputPreference": "balanced",
    "tone": "standard",
    "length": "standard",
    "financialDepth": "medium"
  }
}
```

**Success response (200):**
```json
{
  "markdown": "# Acme Corp — Annual Operating Plan\n...",
  "tokensUsed": 4821
}
```

**Error response (4xx/5xx):**
```json
{
  "error": "Human-readable error message",
  "details": "Optional technical detail"
}
```

---

## Deploy to Vercel

### One-click deploy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

### Manual steps

```bash
# Install Vercel CLI (if not already installed)
npm i -g vercel

# Deploy
vercel

# Set environment variables (first time or updates)
vercel env add ANTHROPIC_API_KEY
# Paste your key when prompted, select all environments

# Deploy to production
vercel --prod
```

### Vercel environment variables (Dashboard)

1. Go to your project on [vercel.com](https://vercel.com)
2. Settings → Environment Variables
3. Add `ANTHROPIC_API_KEY` with your key value
4. Set scope to **Production + Preview + Development**
5. Redeploy

---

## Customising the AOP Prompt

The master prompt lives in `prompts/aop_prompt.txt`. You can:

- Add or remove sections
- Change the output structure
- Adjust the table column rules
- Modify department module definitions

The `{{CLIENT_JSON}}` placeholder is where `lib/prompt.ts` injects the client data. Do not remove it.

---

## Updating the Model

To change the Claude model, edit `app/api/generate/route.ts`:

```ts
const message = await client.messages.create({
  model: 'claude-sonnet-4-5-20250929',  // change here
  ...
});
```

Available models: `claude-opus-4-5-20251101`, `claude-sonnet-4-5-20250929`, `claude-haiku-4-5-20251001`

---

## Local Development Tips

- The prompt file is loaded at request time via `fs.readFileSync` — edit `prompts/aop_prompt.txt` and refresh without restarting the server.
- Use **Load Example** to pre-fill the form with a realistic SaaS company scenario.
- To test the API directly: `curl -X POST http://localhost:3000/api/generate -H "Content-Type: application/json" -d '{"formData": {...}}'`

---

## License

MIT — free for internal and commercial use.
