import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { defaultScenario } from "../lib/data/default-scenario";
import { MockCampusCopilotAdapter } from "../lib/nova/adapters/mock";

describe("MockCampusCopilotAdapter", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-03-12T09:00:00-07:00"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("prioritizes the most urgent student tasks first", async () => {
    const adapter = new MockCampusCopilotAdapter();
    const result = await adapter.analyzeInbox(defaultScenario);

    expect(result.provider.mode).toBe("mock");
    expect(result.tasks).toHaveLength(5);
    expect(result.tasks[0]?.title).toBe("Confirm the scholarship interview slot");
    expect(result.tasks[1]?.title).toBe("Submit the housing deposit");
    expect(result.summary.urgentTaskCount).toBeGreaterThanOrEqual(3);
  });

  it("includes grounded evidence and follow-up drafts", async () => {
    const adapter = new MockCampusCopilotAdapter();
    const result = await adapter.analyzeInbox(defaultScenario);
    const verificationTask = result.tasks.find((task) =>
      task.title.includes("verification worksheet"),
    );
    const fafsaDraft = result.followUpDrafts.find(
      (draft) => draft.communicationId === "fafsa-correction",
    );

    expect(verificationTask?.evidence[0]?.quote).toContain("aid package is on hold");
    expect(fafsaDraft?.body).toContain("I received your update");
    expect(result.summary.riskFlags.length).toBeGreaterThan(0);
  });
});
