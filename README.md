# Jumio Rule Studio Copilot

> AI-Powered Rule Authoring, Simulation & Troubleshooting — Hackathon Demo

## What It Does

Rule Studio transforms Jumio's complex rule syntax into a visual, no-code experience:

1. **Visual Rule Builder** — Create rules by selecting fields, operators and values — no Drools syntax required
2. **Advanced Editor** — Toggle to raw expression mode for power users
3. **Rule Simulator** — Test rules against real or demo transaction IDs with instant feedback
4. **AI Root Cause Analysis** — Explains exactly why a rule triggered or failed, per condition

## Demo Transaction IDs

Use these in the simulator:
- `adce849a-0575-4d72-89c0-28a44b94636c` — Colombia ID, Score 50, Warning
- `d87c809b-15d6-40fa-8d3f-3c88f22e55cd` — Germany Passport, Clean pass
- `b3a91c40-2e7f-44a1-b8c5-f6e8d2194821` — USA Driving License, PO BOX + Under 18 (Rejected)
- `c7f2a831-9b4e-4d62-a1f0-8e3c5b7d9012` — UK Passport, Under 18 Warning

## Getting Started

```bash
npm install
npm run dev
# → http://localhost:3000
```

## Deploy to Vercel

```bash
npx vercel --prod
```
No environment variables needed — all data is bundled.

## Stack

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS** with Jumio design tokens
- **Lucide React** icons
- All transaction + rule data bundled in `lib/mock-data.ts`

## Project Structure

```
app/
  page.tsx              Main shell — view routing
  layout.tsx            HTML root
  globals.css           Base styles
components/
  Sidebar.tsx           Jumio-style left nav
  RuleList.tsx          Ruleset table view
  RuleBuilder.tsx       Visual + advanced rule editor
  RuleSimulator.tsx     Transaction testing modal
lib/
  mock-data.ts          All mock rules, facts, transactions
  rule-engine.ts        Condition evaluator + expression generator
```
