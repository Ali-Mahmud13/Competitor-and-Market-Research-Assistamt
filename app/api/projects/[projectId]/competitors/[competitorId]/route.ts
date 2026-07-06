import { deleteCompetitor, updateCompetitor } from "@/lib/firestore";
import { handleRouteError, ok, readJson } from "@/lib/api";
import { competitorInputSchema } from "@/lib/validators";

type RouteContext = {
  params: Promise<{ projectId: string; competitorId: string }>;
};

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { projectId, competitorId } = await context.params;
    const input = competitorInputSchema.parse(await readJson(request));
    const competitor = await updateCompetitor(projectId, competitorId, input);
    return ok({ competitor });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { projectId, competitorId } = await context.params;
    await deleteCompetitor(projectId, competitorId);
    return ok({ success: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
