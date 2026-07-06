"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, FileSpreadsheet, FileText, Sparkles } from "lucide-react";
import { AIOutputPanel } from "@/components/AIOutputPanel";
import { BigQuerySyncButton } from "@/components/BigQuerySyncButton";
import { CompetitorForm } from "@/components/CompetitorForm";
import { CompetitorTable } from "@/components/CompetitorTable";
import { ErrorMessage } from "@/components/ErrorMessage";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import { ResearchBriefPanel } from "@/components/ResearchBriefPanel";
import type {
  AIOutput,
  Competitor,
  CompetitorInput,
  ProjectBundle
} from "@/lib/types";

type AiAction = "summary" | "swot" | "opportunity-score";

async function parseApi<T>(response: Response): Promise<T> {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Request failed.");
  }

  return data as T;
}

const aiRoutes: Record<AiAction, string> = {
  summary: "/api/ai/competitor-summary",
  swot: "/api/ai/swot",
  "opportunity-score": "/api/ai/opportunity-score"
};

export function ProjectWorkspace({ projectId }: { projectId: string }) {
  const [bundle, setBundle] = useState<ProjectBundle | null>(null);
  const [editingCompetitor, setEditingCompetitor] =
    useState<Competitor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [status, setStatus] = useState("");
  const [loadingAction, setLoadingAction] = useState("");

  const loadProject = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await parseApi<ProjectBundle>(
        await fetch(`/api/projects/${projectId}`)
      );
      setBundle(data);
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "Project could not be loaded."
      );
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    void loadProject();
  }, [loadProject]);

  const completeness = useMemo(() => {
    const competitors = bundle?.competitors ?? [];

    if (competitors.length === 0) {
      return 0;
    }

    const fields: Array<keyof Competitor> = [
      "mainFeatures",
      "strengths",
      "weaknesses",
      "pricingModel",
      "targetCustomers",
      "positioning",
      "researchNotes"
    ];
    const filled = competitors.reduce(
      (total, competitor) =>
        total +
        fields.filter((field) => String(competitor[field] ?? "").trim().length)
          .length,
      0
    );

    return Math.round((filled / (competitors.length * fields.length)) * 100);
  }, [bundle?.competitors]);

  async function saveCompetitor(
    input: CompetitorInput,
    competitorId?: string
  ) {
    setError("");
    setStatus("");
    const url = competitorId
      ? `/api/projects/${projectId}/competitors/${competitorId}`
      : `/api/projects/${projectId}/competitors`;

    try {
      await parseApi<{ competitor: Competitor }>(
        await fetch(url, {
          method: competitorId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input)
        })
      );
      setEditingCompetitor(null);
      setStatus("Competitor saved.");
      await loadProject();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Competitor could not be saved."
      );
    }
  }

  async function deleteCompetitor(competitorId: string) {
    if (!window.confirm("Delete this competitor?")) {
      return;
    }

    setError("");
    setStatus("");
    try {
      await parseApi<{ success: boolean }>(
        await fetch(`/api/projects/${projectId}/competitors/${competitorId}`, {
          method: "DELETE"
        })
      );
      setStatus("Competitor deleted.");
      await loadProject();
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : "Competitor could not be deleted."
      );
    }
  }

  async function runCompetitorAi(action: AiAction, competitorId: string) {
    setError("");
    setStatus("");
    setLoadingAction(`${action}-${competitorId}`);
    try {
      const data = await parseApi<{ output: AIOutput }>(
        await fetch(aiRoutes[action], {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ projectId, competitorId })
        })
      );
      setBundle((current) =>
        current
          ? { ...current, aiOutputs: [data.output, ...current.aiOutputs] }
          : current
      );
      setStatus("AI output generated and saved.");
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "AI generation failed."
      );
    } finally {
      setLoadingAction("");
    }
  }

  async function runProjectAi(kind: "matrix" | "research-brief") {
    setError("");
    setStatus("");
    setLoadingAction(kind);
    try {
      const data = await parseApi<{ output: AIOutput }>(
        await fetch(`/api/ai/${kind}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ projectId })
        })
      );
      setBundle((current) =>
        current
          ? { ...current, aiOutputs: [data.output, ...current.aiOutputs] }
          : current
      );
      setStatus("Project-level AI output generated and saved.");
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "AI generation failed."
      );
    } finally {
      setLoadingAction("");
    }
  }

  async function syncBigQuery(syncProjectId: string) {
    setError("");
    setStatus("");
    setLoadingAction("bigquery");
    try {
      const data = await parseApi<{
        result: {
          dataset: string;
          tables: Record<string, number>;
        };
      }>(
        await fetch("/api/bigquery/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ projectId: syncProjectId })
        })
      );
      setStatus(
        `Synced to BigQuery dataset ${data.result.dataset}. Competitors exported: ${data.result.tables.competitors}.`
      );
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "BigQuery sync failed."
      );
    } finally {
      setLoadingAction("");
    }
  }

  if (loading) {
    return (
      <main className="mx-auto flex min-h-screen max-w-7xl items-center px-5">
        <LoadingSpinner label="Loading project workspace" />
      </main>
    );
  }

  if (!bundle) {
    return (
      <main className="mx-auto grid min-h-screen max-w-3xl place-items-center px-5">
        <ErrorMessage message={error || "Project not found."} />
      </main>
    );
  }

  const { project, competitors, aiOutputs } = bundle;

  return (
    <main className="min-h-screen">
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-ocean hover:text-teal-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Dashboard
          </Link>
          <div className="mt-5 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-normal text-slate-950">
                {project.projectName}
              </h1>
              <p className="mt-2 max-w-4xl text-sm leading-6 text-slate-600">
                {project.industry || "Industry not set"} ·{" "}
                {project.productCategory || "Category not set"} ·{" "}
                {project.targetMarket || "Target market not set"}
              </p>
              {project.description ? (
                <p className="mt-3 max-w-4xl text-sm leading-6 text-slate-700">
                  {project.description}
                </p>
              ) : null}
            </div>
            <div className="no-print flex flex-wrap gap-2">
              <button
                type="button"
                disabled={loadingAction === "matrix"}
                onClick={() => runProjectAi("matrix")}
                className="inline-flex items-center gap-2 rounded-md border border-teal-200 bg-teal-50 px-4 py-2 text-sm font-semibold text-ocean transition hover:bg-teal-100 disabled:cursor-wait disabled:opacity-60"
              >
                <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />
                {loadingAction === "matrix" ? "Generating..." : "Generate Matrix"}
              </button>
              <button
                type="button"
                disabled={loadingAction === "research-brief"}
                onClick={() => runProjectAi("research-brief")}
                className="inline-flex items-center gap-2 rounded-md bg-ocean px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-teal-800 disabled:cursor-wait disabled:opacity-60"
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                {loadingAction === "research-brief"
                  ? "Generating..."
                  : "Generate Brief"}
              </button>
              <BigQuerySyncButton
                projectId={project.projectId}
                syncing={loadingAction === "bigquery"}
                onSync={syncBigQuery}
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-6">
        <div className="grid gap-3 md:grid-cols-4">
          <Stat label="Competitors" value={competitors.length.toString()} />
          <Stat label="Research completeness" value={`${completeness}%`} />
          <Stat
            label="Generated outputs"
            value={aiOutputs.length.toString()}
          />
          <Stat
            label="Last updated"
            value={new Date(project.updatedAt).toLocaleDateString()}
          />
        </div>

        <ErrorMessage message={error} />
        {status ? (
          <div className="flex items-center gap-2 rounded-md border border-teal-200 bg-teal-50 px-3 py-2 text-sm text-ocean">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            {status}
          </div>
        ) : null}

        <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
          <CompetitorForm
            editingCompetitor={editingCompetitor}
            onCancelEdit={() => setEditingCompetitor(null)}
            onSubmit={saveCompetitor}
          />
        </section>

        <section className="grid gap-4">
          <div>
            <h2 className="text-base font-semibold text-slate-950">
              Competitor comparison
            </h2>
            <p className="text-sm text-slate-600">
              Side-by-side research fields for pricing, features, positioning,
              strengths, and weaknesses.
            </p>
          </div>
          <CompetitorTable
            competitors={competitors}
            loadingAction={loadingAction}
            onEdit={setEditingCompetitor}
            onDelete={deleteCompetitor}
            onAiAction={runCompetitorAi}
          />
        </section>

        <AIOutputPanel outputs={aiOutputs} />
        <ResearchBriefPanel outputs={aiOutputs} />
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft">
      <div className="text-2xl font-bold text-slate-950">{value}</div>
      <div className="mt-1 text-sm text-slate-600">{label}</div>
    </div>
  );
}
