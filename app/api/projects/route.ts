import { createProject, listProjects } from "@/lib/firestore";
import { fail, handleRouteError, ok, readJson } from "@/lib/api";
import { projectInputSchema } from "@/lib/validators";

export async function GET() {
  try {
    const projects = await listProjects();
    return ok({ projects });
  } catch (error) {
    return handleRouteError(error);
  }
}

export async function POST(request: Request) {
  try {
    const input = projectInputSchema.parse(await readJson(request));
    const project = await createProject(input);
    return ok({ project }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message.includes("Project name")) {
      return fail(error.message, 422);
    }

    return handleRouteError(error);
  }
}
