# Nova Campus Copilot

Nova Campus Copilot is a demo-ready student operations assistant that turns scattered college, financial aid, scholarship, and housing messages into a prioritized action plan. The app ingests a realistic sample inbox, flags what is urgent, surfaces grounded evidence from each message, and drafts follow-up replies the student can send immediately.

## What it does

- Ingests sample college and scholarship communications in a polished web dashboard
- Prioritizes next actions by deadline pressure and consequence
- Highlights risk flags such as lost funding, missed interview windows, and housing forfeiture
- Grounds every recommendation in quoted evidence from the source message
- Generates professional follow-up drafts for scholarship teams, aid offices, and housing contacts
- Runs locally in mock mode by default, with an Amazon Nova adapter ready for AWS Bedrock

## Why it fits Amazon Nova

- Uses a dedicated Amazon Nova adapter boundary built for AWS Bedrock
- Keeps demos deterministic while preserving the same grounded JSON contract used in the Nova path
- Applies reasoning to a high-stakes operational workflow where missed deadlines have real consequences

## Architecture

- `app/`: Next.js App Router frontend and API route
- `lib/nova/`: adapter boundary for mock mode and Amazon Nova on Bedrock
- `lib/data/`: sample student inbox data for demos
- `tests/`: unit and route tests for the triage pipeline
- `scripts/smoke.ts`: end-to-end smoke check against a running local server

The app defaults to `NOVA_PROVIDER=mock`, which keeps development and demos fully runnable without AWS credentials. To switch to Amazon Nova on Bedrock, set:

```bash
NOVA_PROVIDER=bedrock
AWS_REGION=us-east-1
NOVA_MODEL_ID=amazon.nova-lite-v1:0
```

If Bedrock is unavailable and `NOVA_FALLBACK_TO_MOCK` is not set to `false`, the app will fall back to local mock mode and surface that in the UI.

## Quick start

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deployment

- Production: `https://amazon-nova-seven.vercel.app`
- Public repo: `https://github.com/rishabhcli/nova-campus-copilot`

## Scripts

```bash
npm run dev
npm run build
npm run start
npm test
npm run smoke
```

## Demo flow

1. Load the sample inbox and review the incoming communications.
2. Edit a message in the scenario editor to simulate a changing deadline or requirement.
3. Re-run analysis and watch the task stack reorder itself based on the new evidence.
4. Use the generated drafts to show how the student can respond without losing context.

## Notes

- The mock pipeline is deterministic so local demos and automated tests stay stable.
- The Bedrock adapter uses a strict JSON contract so the UI does not change between mock and live Nova modes.
