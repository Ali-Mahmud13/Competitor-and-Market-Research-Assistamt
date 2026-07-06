import { generateOpportunityScore } from "@/lib/ai-workflows";
import { handleRouteError, ok, readJson } from "@/lib/api";
import { competitorAiRequestSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const { projectId, competitorId } = competitorAiRequestSchema.parse(
      await readJson(request)
    );
    const output = await generateOpportunityScore(projectId, competitorId);
    return ok({ output });
  } catch (error) {
    return handleRouteError(error);
  }
}
