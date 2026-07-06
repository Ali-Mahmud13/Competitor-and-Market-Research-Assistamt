import {
  deleteProject,
  getProjectBundle,
  updateProject
} from "@/lib/firestore";
import { handleRouteError, ok, readJson } from "@/lib/api";
import { projectInputSchema } from "@/lib/validators";

type RouteContext = {
  params: Promise<{ projectId: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { projectId } = await context.params;
    const bundle = await getProjectBundle(projectId);
    return ok(bundle);
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function PUT(request: Request, context: RouteContext) {
  try {
    const { projectId } = await context.params;
    const input = projectInputSchema.parse(await readJson(request));
    const project = await updateProject(projectId, input);
    return ok({ project });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  try {
    const { projectId } = await context.params;
    await deleteProject(projectId);
    return ok({ success: true });
  } catch (error) {
    return handleRouteError(error);
  }
}
