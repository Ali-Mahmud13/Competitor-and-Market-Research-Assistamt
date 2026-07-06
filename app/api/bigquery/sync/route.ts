import { syncProjectToBigQuery } from "@/lib/bigquery";
import { getProjectBundle } from "@/lib/firestore";
import { handleRouteError, ok, readJson } from "@/lib/api";
import { bigQuerySyncRequestSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const { projectId } = bigQuerySyncRequestSchema.parse(await readJson(request));
    const bundle = await getProjectBundle(projectId);
    const result = await syncProjectToBigQuery(bundle);
    return ok({ result });
  } catch (error) {
    return handleRouteError(error);
  }
}
