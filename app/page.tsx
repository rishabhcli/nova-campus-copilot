import { CampusCopilot } from "./components/campus-copilot";
import { defaultScenario } from "../lib/data/default-scenario";
import { analyzeInbox } from "../lib/nova";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const initialResult = await analyzeInbox(defaultScenario);

  return (
    <CampusCopilot
      initialScenario={defaultScenario}
      initialResult={initialResult}
    />
  );
}
