import { createCompetitor } from "@/lib/firestore";
import { handleRouteError, ok, readJson } from "@/lib/api";
import { competitorInputSchema } from "@/lib/validators";

type RouteContext = {
  params: Promise<{ projectId: string }>;
};

export async function POST(request: Request, context: RouteContext) {
  try {
    const { projectId } = await context.params;
    const input = competitorInputSchema.parse(await readJson(request));
    const competitor = await createCompetitor(projectId, input);
    return ok({ competitor }, { status: 201 });
  } catch (error) {
    return handleRouteError(error);
  }
}
