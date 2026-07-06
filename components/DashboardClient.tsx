"use client";

import { useEffect, useState } from "react";
import { Database, Search, ShieldCheck } from "lucide-react";
import { ErrorMessage } from "@/components/ErrorMessage";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ProjectCard } from "@/components/ProjectCard";
import { ProjectForm } from "@/components/ProjectForm";
import type { Project, ProjectInput } from "@/lib/types";

async function parseApi<T>(response: Response): Promise<T> {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Request failed.");
  }

  return data as T;
}

export function DashboardClient() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadProjects() {
    setLoading(true);
    setError("");
    try {
      const data = await parseApi<{ projects: Project[] }>(
        await fetch("/api/projects")
      );
      setProjects(data.projects);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to load.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProjects();
  }, []);

  async function createNewProject(input: ProjectInput) {
    setError("");
    try {
      const data = await parseApi<{ project: Project }>(
        await fetch("/api/projects", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input)
        })
      );
      setProjects((current) => [data.project, ...current]);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Project could not be saved."
      );
    }
  }

  async function deleteProject(projectId: string) {
    if (!window.confirm("Delete this project and all related records?")) {
      return;
    }

    setError("");
    try {
      await parseApi<{ success: boolean }>(
        await fetch(`/api/projects/${projectId}`, { method: "DELETE" })
      );
      setProjects((current) =>
        current.filter((project) => project.projectId !== projectId)
      );
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Project could not be deleted."
      );
    }
  }

  return (
    <main className="min-h-screen">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 py-8 lg:grid-cols-[1fr_360px] lg:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-md border border-teal-200 bg-teal-50 px-3 py-1 text-sm font-semibold text-ocean">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Google tools MVP
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-normal text-slate-950 md:text-4xl">
              Competitor & Market Research Assistant
            </h1>
            <p className="mt-3 max-w-3xl text-base leading-7 text-slate-650">
              Organize competitor research, generate Gemini-assisted analyst
              outputs, and sync structured records to BigQuery for Looker Studio.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-lg border border-slate-200 bg-panel p-4">
              <Search className="h-5 w-5 text-ocean" aria-hidden="true" />
              <div className="mt-3 text-2xl font-bold text-slate-950">
                {projects.length}
              </div>
              <div className="text-slate-600">Research projects</div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-panel p-4">
              <Database className="h-5 w-5 text-citrus" aria-hidden="true" />
              <div className="mt-3 text-2xl font-bold text-slate-950">4</div>
              <div className="text-slate-600">BigQuery tables</div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-8 lg:grid-cols-[420px_1fr]">
        <section className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="text-base font-semibold text-slate-950">
            Create research project
          </h2>
          <p className="mb-4 mt-1 text-sm text-slate-600">
            Start with the business context, then add competitors inside the
            workspace.
          </p>
          <ProjectForm onSubmit={createNewProject} />
        </section>

        <section className="grid gap-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-950">
                Projects
              </h2>
              <p className="text-sm text-slate-600">
                Firestore-backed research workspaces.
              </p>
            </div>
            {loading ? <LoadingSpinner label="Loading projects" /> : null}
          </div>
          <ErrorMessage message={error} />
          {!loading && projects.length === 0 ? (
            <div className="rounded-lg border border-dashed border-slate-300 bg-white px-5 py-10 text-center text-sm text-slate-600">
              No projects yet. Use the form to create one, or run the seed
              script after configuring Firebase credentials.
            </div>
          ) : (
            <div className="grid gap-4 xl:grid-cols-2">
              {projects.map((project) => (
                <ProjectCard
                  key={project.projectId}
                  project={project}
                  onDelete={deleteProject}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
