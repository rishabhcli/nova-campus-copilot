import type { AnalysisResult, CampusScenario } from "../types";

export interface CampusCopilotAdapter {
  analyzeInbox(input: CampusScenario): Promise<AnalysisResult>;
}
