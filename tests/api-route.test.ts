import { describe, expect, it } from "vitest";

import { defaultScenario } from "../lib/data/default-scenario";
import { POST } from "../app/api/analyze/route";

describe("POST /api/analyze", () => {
  it("returns triage results for a valid scenario", async () => {
    const request = new Request("http://localhost/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(defaultScenario),
    });

    const response = await POST(request);
    const body = (await response.json()) as {
      tasks?: Array<{ title: string }>;
      summary?: { headline: string };
    };

    expect(response.status).toBe(200);
    expect(body.summary?.headline).toContain("urgent");
    expect(body.tasks?.[0]?.title).toBeTruthy();
  });

  it("returns a validation error for malformed requests", async () => {
    const request = new Request("http://localhost/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ communications: [] }),
    });

    const response = await POST(request);
    const body = (await response.json()) as { error?: string };

    expect(response.status).toBe(400);
    expect(body.error).toBe("Invalid request body.");
  });
});
