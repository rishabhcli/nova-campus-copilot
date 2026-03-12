import type {
  AnalysisResult,
  CampusCommunication,
  CampusScenario,
  EvidenceItem,
  FollowUpDraft,
  PriorityBand,
  TaskItem,
  TimelineEntry,
} from "../../types";
import type { CampusCopilotAdapter } from "../types";

const monthLookup: Record<string, number> = {
  january: 0,
  february: 1,
  march: 2,
  april: 3,
  may: 4,
  june: 5,
  july: 6,
  august: 7,
  september: 8,
  october: 9,
  november: 10,
  december: 11,
};

type TaskBlueprint = {
  kind: string;
  matcher: RegExp;
  title: (message: CampusCommunication) => string;
  action: string;
  impact: string;
  risk: (message: CampusCommunication) => string;
  tone: "proactive" | "clarifying" | "confirmation";
  keywords: string[];
};

const taskBlueprints: TaskBlueprint[] = [
  {
    kind: "housing",
    matcher: /(deposit|room selection|housing)/i,
    title: () => "Submit the housing deposit",
    action: "Pay the deposit and save a receipt before the hold expires.",
    impact: "Missing this deadline can forfeit the current housing assignment.",
    risk: () => "Housing placement could be lost within hours.",
    tone: "confirmation",
    keywords: ["deposit", "48 hours", "hold the assignment", "room"],
  },
  {
    kind: "interview",
    matcher: /(interview slot|finalist round|released from consideration)/i,
    title: () => "Confirm the scholarship interview slot",
    action: "Pick a slot, add it to the calendar, and confirm any prep requirements.",
    impact: "The scholarship committee will move to an alternate candidate if this slips.",
    risk: () =>
      "Scholarship consideration can disappear if the interview slot is not confirmed.",
    tone: "proactive",
    keywords: ["interview", "confirm", "released from consideration", "finalist"],
  },
  {
    kind: "verification",
    matcher: /(verification worksheet|tax return|aid package is on hold)/i,
    title: () => "Upload the verification worksheet and tax return",
    action:
      "Collect the signed worksheet and tax return, then upload both in the aid portal.",
    impact: "Delayed verification can push financial aid past billing deadlines.",
    risk: () => "Aid disbursement is currently blocked until the documents arrive.",
    tone: "confirmation",
    keywords: ["verification", "tax return", "aid package is on hold", "upload"],
  },
  {
    kind: "fafsa",
    matcher: /(fafsa|signature section is incomplete|grant)/i,
    title: () => "Correct and resend the FAFSA",
    action: "Add the missing parent signature and re-send the processed FAFSA.",
    impact: "Grant funds cannot be released until the corrected FAFSA is on file.",
    risk: () => "Scholarship money is at risk until the FAFSA correction clears.",
    tone: "clarifying",
    keywords: ["fafsa", "parent signature", "grant", "eligible"],
  },
  {
    kind: "transcript",
    matcher: /(final transcript|registration and move-in access paused)/i,
    title: () => "Arrange the final transcript delivery",
    action:
      "Ask the counseling office about the request now so the transcript can be sent right after graduation.",
    impact:
      "Enrollment systems can be paused if the transcript misses the post-graduation deadline.",
    risk: () => "Enrollment access later in the summer depends on this handoff.",
    tone: "proactive",
    keywords: ["final transcript", "july 1", "move-in access", "registration"],
  },
];

function splitSentences(body: string) {
  return body
    .split(/(?<=[.!?])\s+/)
    .map((segment) => segment.trim())
    .filter(Boolean);
}

function extractDate(message: CampusCommunication) {
  const text = `${message.subject} ${message.body}`;
  const monthMatch = text.match(
    /\b(January|February|March|April|May|June|July|August|September|October|November|December)\s+(\d{1,2})(?:,\s*(\d{4}))?(?:\s+at\s+(\d{1,2})(?::(\d{2}))?\s*(AM|PM))?/i,
  );

  if (monthMatch) {
    const [, monthName, dayValue, yearValue, hourValue, minuteValue, meridiem] =
      monthMatch;
    const baseYear = yearValue ? Number(yearValue) : 2026;
    let hours = hourValue ? Number(hourValue) : 12;
    const minutes = minuteValue ? Number(minuteValue) : 0;

    if (meridiem) {
      const upper = meridiem.toUpperCase();
      if (upper === "PM" && hours !== 12) {
        hours += 12;
      }
      if (upper === "AM" && hours === 12) {
        hours = 0;
      }
    }

    const date = new Date(
      Date.UTC(baseYear, monthLookup[monthName.toLowerCase()], Number(dayValue), hours + 7, minutes),
    );
    return date.toISOString();
  }

  const relativeMatch = text.match(/within\s+(\d+)\s+hours/i);
  if (relativeMatch) {
    const receivedAt = new Date(message.receivedAt).getTime();
    const dueAt = receivedAt + Number(relativeMatch[1]) * 60 * 60 * 1000;
    return new Date(dueAt).toISOString();
  }

  return null;
}

function priorityFromDate(dueAt: string | null) {
  if (!dueAt) {
    return { score: 45, band: "low" as const };
  }

  const differenceMs = new Date(dueAt).getTime() - Date.now();
  const differenceHours = differenceMs / (1000 * 60 * 60);

  if (differenceHours <= 0) {
    return { score: 100, band: "critical" as const };
  }

  if (differenceHours <= 48) {
    return { score: 97, band: "critical" as const };
  }

  if (differenceHours <= 120) {
    return { score: 86, band: "high" as const };
  }

  if (differenceHours <= 336) {
    return { score: 72, band: "medium" as const };
  }

  return { score: 58, band: "low" as const };
}

function adjustPriority(
  kind: string,
  current: { score: number; band: PriorityBand },
): { score: number; band: PriorityBand } {
  if (kind === "interview" || kind === "verification") {
    return {
      score: Math.min(100, current.score + 4),
      band:
        current.band === "low"
          ? "medium"
          : current.band === "medium"
            ? "high"
            : current.band,
    };
  }

  return current;
}

function collectEvidence(
  message: CampusCommunication,
  keywords: string[],
): EvidenceItem[] {
  const sentences = splitSentences(message.body);
  const matches = sentences.filter((sentence) =>
    keywords.some((keyword) =>
      sentence.toLowerCase().includes(keyword.toLowerCase()),
    ),
  );

  const chosen = (matches.length > 0 ? matches : sentences).slice(0, 2);

  return chosen.map((quote) => ({
    communicationId: message.id,
    subject: message.subject,
    sender: message.sender,
    quote,
    rationale:
      "This line names the action window or consequence that drives the priority.",
  }));
}

function buildDraft(
  message: CampusCommunication,
  task: TaskItem,
  studentName: string,
  dueAtLabel: string,
  tone: FollowUpDraft["tone"],
): FollowUpDraft {
  const opening =
    tone === "clarifying"
      ? "I received your update and want to make sure I complete the next step correctly."
      : tone === "confirmation"
        ? "I saw your note and I am moving on this right away."
        : "Thank you for the update.";

  const body = [
    `Hi ${message.sender},`,
    "",
    opening,
    `I noted the request to ${task.recommendedAction.toLowerCase()}${dueAtLabel ? ` by ${dueAtLabel}` : ""}.`,
    "If there are any additional documents, confirmation steps, or processing delays I should plan for, please let me know.",
    "",
    "Best,",
    studentName,
  ].join("\n");

  return {
    id: `draft-${message.id}`,
    communicationId: message.id,
    to: message.sender,
    subject: `Following up on: ${message.subject}`,
    body,
    tone,
  };
}

function formatDueAtLabel(dueAt: string | null) {
  if (!dueAt) {
    return "";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(dueAt));
}

function analyzeMessage(
  message: CampusCommunication,
  studentName: string,
): { task: TaskItem; draft: FollowUpDraft; timelineEntry: TimelineEntry } | null {
  const blueprint = taskBlueprints.find((item) =>
    item.matcher.test(`${message.subject} ${message.body}`),
  );
  if (!blueprint) {
    return null;
  }

  const dueAt = extractDate(message);
  const datedPriority = adjustPriority(blueprint.kind, priorityFromDate(dueAt));
  const evidence = collectEvidence(message, blueprint.keywords);
  const dueAtLabel = formatDueAtLabel(dueAt);

  const task: TaskItem = {
    id: `task-${message.id}`,
    title: blueprint.title(message),
    dueAt,
    priorityScore: datedPriority.score,
    priorityBand: datedPriority.band,
    riskFlag: blueprint.risk(message),
    recommendedAction: blueprint.action,
    whyItMatters: blueprint.impact,
    evidence,
  };

  return {
    task,
    draft: buildDraft(message, task, studentName, dueAtLabel, blueprint.tone),
    timelineEntry: dueAt
      ? {
          id: `timeline-${message.id}`,
          label: task.title,
          dueAt,
          band: task.priorityBand,
        }
      : {
          id: `timeline-${message.id}`,
          label: task.title,
          dueAt: new Date(message.receivedAt).toISOString(),
          band: task.priorityBand,
        },
  };
}

function buildSummary(tasks: TaskItem[]) {
  const urgentTaskCount = tasks.filter((task) =>
    ["critical", "high"].includes(task.priorityBand),
  ).length;
  const scholarshipRiskCount = tasks.filter((task) =>
    /scholarship|grant|aid/i.test(task.riskFlag + task.whyItMatters),
  ).length;
  const nextTask = [...tasks]
    .filter((task) => task.dueAt)
    .sort(
      (left, right) =>
        new Date(left.dueAt!).getTime() - new Date(right.dueAt!).getTime(),
    )[0];

  const riskFlags = Array.from(
    new Set(tasks.slice(0, 4).map((task) => task.riskFlag)),
  ).slice(0, 4);
  const headline =
    urgentTaskCount > 0
      ? `${urgentTaskCount} urgent actions need attention before this week closes.`
      : "Inbox is organized and no immediate action is blocked.";
  const narrative = nextTask
    ? `The top priority is ${nextTask.title.toLowerCase()} because the deadline lands on ${formatDueAtLabel(
        nextTask.dueAt,
      )} and the consequence is explicit in the source message.`
    : "No hard deadlines were detected, but the inbox still contains useful planning signals.";

  return {
    headline,
    narrative,
    urgentTaskCount,
    scholarshipRiskCount,
    nextDeadlineLabel: nextTask?.dueAt
      ? formatDueAtLabel(nextTask.dueAt)
      : "No hard deadline detected",
    riskFlags,
  };
}

export class MockCampusCopilotAdapter implements CampusCopilotAdapter {
  async analyzeInbox(input: CampusScenario): Promise<AnalysisResult> {
    const analyzed = input.communications
      .map((message) => analyzeMessage(message, input.student.name))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));

    const tasks = analyzed
      .map((item) => item.task)
      .sort((left, right) => right.priorityScore - left.priorityScore);

    const drafts = analyzed
      .map((item) => item.draft)
      .sort((left, right) => left.subject.localeCompare(right.subject));

    const timeline = analyzed
      .map((item) => item.timelineEntry)
      .sort(
        (left, right) =>
          new Date(left.dueAt).getTime() - new Date(right.dueAt).getTime(),
      );

    return {
      generatedAt: new Date().toISOString(),
      summary: buildSummary(tasks),
      tasks,
      timeline,
      followUpDrafts: drafts,
      provider: {
        mode: "mock",
        label: "Nova-ready demo mode",
        model: "deterministic-grounded-pipeline",
        grounded: true,
        notes:
          "Deterministic local inference keeps the demo stable while preserving the same structured contract used by the Amazon Nova Bedrock adapter.",
      },
    };
  }
}
