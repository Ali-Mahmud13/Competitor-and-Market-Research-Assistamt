import Link from "next/link";
import { ArrowRight, Trash2 } from "lucide-react";
import type { Project } from "@/lib/types";

export function ProjectCard({
  project,
  onDelete
}: {
  project: Project;
  onDelete: (projectId: string) => void;
}) {
  return (
    <article className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-950">
            {project.projectName}
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            {project.industry || "Industry not set"} ·{" "}
            {project.productCategory || "Category not set"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onDelete(project.projectId)}
          className="rounded-md p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rosewood"
          aria-label={`Delete ${project.projectName}`}
          title="Delete project"
        >
          <Trash2 className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-700">
        {project.description || "No description yet."}
      </p>
      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm">
        <span className="text-slate-500">
          Updated {new Date(project.updatedAt).toLocaleDateString()}
        </span>
        <Link
          href={`/projects/${project.projectId}`}
          className="inline-flex items-center gap-1 font-semibold text-ocean hover:text-teal-800"
        >
          Open
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
