import "server-only";

import {
  BedrockRuntimeClient,
  ConverseCommand,
} from "@aws-sdk/client-bedrock-runtime";

import { analysisResultSchema } from "../../analysis/schema";
import {
  buildCampusCopilotPrompt,
  CAMPUS_COPILOT_SYSTEM_PROMPT,
} from "../prompt";
import type { CampusCopilotAdapter } from "../types";
import type { AnalysisResult, CampusScenario } from "../../types";

function extractJson(text: string) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) {
    return fenced[1].trim();
  }

  const firstBrace = text.indexOf("{");
  const lastBrace = text.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || lastBrace <= firstBrace) {
    throw new Error("Nova response did not include a JSON object.");
  }

  return text.slice(firstBrace, lastBrace + 1);
}

export class BedrockCampusCopilotAdapter implements CampusCopilotAdapter {
  private client: BedrockRuntimeClient;
  private modelId: string;

  constructor(region: string, modelId: string) {
    this.client = new BedrockRuntimeClient({ region });
    this.modelId = modelId;
  }

  async analyzeInbox(input: CampusScenario): Promise<AnalysisResult> {
    const response = await this.client.send(
      new ConverseCommand({
        modelId: this.modelId,
        system: [{ text: CAMPUS_COPILOT_SYSTEM_PROMPT }],
        messages: [
          {
            role: "user",
            content: [{ text: buildCampusCopilotPrompt(input) }],
          },
        ],
        inferenceConfig: {
          temperature: 0.2,
          maxTokens: 4000,
        },
      }),
    );

    const rawText =
      response.output?.message?.content
        ?.map((item) => item.text ?? "")
        .join("\n")
        .trim() ?? "";

    const parsed = analysisResultSchema.parse(JSON.parse(extractJson(rawText)));

    return {
      ...parsed,
      provider: {
        mode: "bedrock",
        label: "Amazon Nova on Bedrock",
        model: this.modelId,
        grounded: true,
        notes: "Live Nova reasoning via AWS Bedrock.",
      },
    };
  }
}
