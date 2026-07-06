import { ProjectWorkspace } from "@/components/ProjectWorkspace";

type PageProps = {
  params: Promise<{ projectId: string }>;
};

export default async function ProjectPage({ params }: PageProps) {
  const { projectId } = await params;
  return <ProjectWorkspace projectId={projectId} />;
}
