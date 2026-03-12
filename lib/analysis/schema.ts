import { z } from "zod";

export const campusScenarioSchema = z.object({
  student: z.object({
    name: z.string(),
    highSchool: z.string(),
    intendedMajor: z.string(),
    location: z.string(),
    graduationYear: z.number(),
  }),
  communications: z.array(
    z.object({
      id: z.string(),
      sender: z.string(),
      subject: z.string(),
      channel: z.enum(["email", "portal", "text"]),
      receivedAt: z.string(),
      body: z.string(),
      tag: z.enum([
        "admissions",
        "financial-aid",
        "scholarship",
        "housing",
        "advisor",
      ]),
    }),
  ),
});

export const analysisResultSchema = z.object({
  generatedAt: z.string(),
  summary: z.object({
    headline: z.string(),
    narrative: z.string(),
    urgentTaskCount: z.number(),
    scholarshipRiskCount: z.number(),
    nextDeadlineLabel: z.string(),
    riskFlags: z.array(z.string()),
  }),
  tasks: z.array(
    z.object({
      id: z.string(),
      title: z.string(),
      dueAt: z.string().nullable(),
      priorityScore: z.number(),
      priorityBand: z.enum(["critical", "high", "medium", "low"]),
      riskFlag: z.string(),
      recommendedAction: z.string(),
      whyItMatters: z.string(),
      evidence: z.array(
        z.object({
          communicationId: z.string(),
          subject: z.string(),
          sender: z.string(),
          quote: z.string(),
          rationale: z.string(),
        }),
      ),
    }),
  ),
  timeline: z.array(
    z.object({
      id: z.string(),
      label: z.string(),
      dueAt: z.string(),
      band: z.enum(["critical", "high", "medium", "low"]),
    }),
  ),
  followUpDrafts: z.array(
    z.object({
      id: z.string(),
      communicationId: z.string(),
      to: z.string(),
      subject: z.string(),
      body: z.string(),
      tone: z.enum(["proactive", "clarifying", "confirmation"]),
    }),
  ),
  provider: z.object({
    mode: z.enum(["mock", "bedrock"]),
    label: z.string(),
    model: z.string(),
    grounded: z.boolean(),
    notes: z.string().optional(),
  }),
});
