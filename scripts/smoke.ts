const baseUrl = process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:3199";

async function main() {
  const scenarioModule = await import("../lib/data/default-scenario");
  const scenario = scenarioModule.defaultScenario;

  const homeResponse = await fetch(baseUrl, {
    headers: {
      Accept: "text/html",
    },
  });

  if (!homeResponse.ok) {
    throw new Error(`Home page request failed with ${homeResponse.status}.`);
  }

  const html = await homeResponse.text();
  if (!html.includes("Nova Campus Copilot")) {
    throw new Error("Home page did not render the expected product title.");
  }

  const analyzeResponse = await fetch(`${baseUrl}/api/analyze`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(scenario),
  });

  if (!analyzeResponse.ok) {
    throw new Error(`Analyze endpoint failed with ${analyzeResponse.status}.`);
  }

  const result = (await analyzeResponse.json()) as {
    tasks?: Array<{ title: string }>;
    summary?: { headline: string };
    provider?: { mode: string };
  };

  if (!result.tasks?.length) {
    throw new Error("Analyze endpoint returned no tasks.");
  }

  console.log("Smoke passed:");
  console.log(`- provider: ${result.provider?.mode}`);
  console.log(`- headline: ${result.summary?.headline}`);
  console.log(`- top task: ${result.tasks[0]?.title}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
