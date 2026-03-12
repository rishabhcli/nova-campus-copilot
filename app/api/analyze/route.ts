import { NextResponse } from "next/server";
import { ZodError } from "zod";

import { campusScenarioSchema } from "../../../lib/analysis/schema";
import { analyzeInbox } from "../../../lib/nova";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const scenario = campusScenarioSchema.parse(payload);
    const result = await analyzeInbox(scenario);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          error: "Invalid request body.",
          details: error.flatten(),
        },
        { status: 400 },
      );
    }

    return NextResponse.json(
      {
        error: "Campus triage failed.",
        message: error instanceof Error ? error.message : "Unknown error.",
      },
      { status: 500 },
    );
  }
}
