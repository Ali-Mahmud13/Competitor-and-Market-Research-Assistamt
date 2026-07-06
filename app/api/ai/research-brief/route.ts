import { generateResearchBrief } from "@/lib/ai-workflows";
import { handleRouteError, ok, readJson } from "@/lib/api";
import { projectAiRequestSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const { projectId } = projectAiRequestSchema.parse(await readJson(request));
    const output = await generateResearchBrief(projectId);
    return ok({ output });
  } catch (error) {
    return handleRouteError(error);
  }
}
