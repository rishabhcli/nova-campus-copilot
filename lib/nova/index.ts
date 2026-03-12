import "server-only";

import { BedrockCampusCopilotAdapter } from "./adapters/bedrock";
import { MockCampusCopilotAdapter } from "./adapters/mock";
import type { CampusCopilotAdapter } from "./types";
import type { AnalysisResult, CampusScenario } from "../types";

function createAdapter(): CampusCopilotAdapter {
  const provider = process.env.NOVA_PROVIDER ?? "mock";

  if (provider === "bedrock") {
    const region = process.env.AWS_REGION ?? "us-east-1";
    const modelId = process.env.NOVA_MODEL_ID ?? "amazon.nova-lite-v1:0";
    return new BedrockCampusCopilotAdapter(region, modelId);
  }

  return new MockCampusCopilotAdapter();
}

export async function analyzeInbox(input: CampusScenario): Promise<AnalysisResult> {
  const fallbackAllowed = process.env.NOVA_FALLBACK_TO_MOCK !== "false";

  try {
    return await createAdapter().analyzeInbox(input);
  } catch (error) {
    if ((process.env.NOVA_PROVIDER ?? "mock") !== "bedrock" || !fallbackAllowed) {
      throw error;
    }

    const fallbackResult = await new MockCampusCopilotAdapter().analyzeInbox(input);
    return {
      ...fallbackResult,
      provider: {
        ...fallbackResult.provider,
        notes: `Bedrock failed, so the app fell back to mock mode. ${error instanceof Error ? error.message : "Unknown adapter error."}`,
      },
    };
  }
}
