import type { CampusScenario } from "../types";

export const CAMPUS_COPILOT_SYSTEM_PROMPT = `
You are Nova Campus Copilot, an admissions and scholarship inbox triage assistant.

Rules:
- Return strict JSON only.
- Ground every task in quoted evidence from the source communications.
- Prioritize deadlines, risk of lost funding, lost admission or housing, and administrative holds.
- Draft concise, professional follow-up messages for the student to send.
- Keep the output schema exactly aligned with the requested JSON shape.
`.trim();

export function buildCampusCopilotPrompt(input: CampusScenario) {
  return `
Analyze the following college and scholarship communications for a student.

Output JSON with these top-level keys:
- generatedAt
- summary
- tasks
- timeline
- followUpDrafts
- provider

For tasks:
- include id, title, dueAt, priorityScore, priorityBand, riskFlag, recommendedAction, whyItMatters, evidence[]
- evidence items must include communicationId, subject, sender, quote, rationale

For summary:
- include headline, narrative, urgentTaskCount, scholarshipRiskCount, nextDeadlineLabel, riskFlags[]

For followUpDrafts:
- include id, communicationId, to, subject, body, tone

For provider:
- set mode to "bedrock", grounded to true, and explain the Nova model used

Student profile:
${JSON.stringify(input.student, null, 2)}

Communications:
${JSON.stringify(input.communications, null, 2)}
`.trim();
}
