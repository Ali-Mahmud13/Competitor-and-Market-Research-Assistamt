"use client";

import {
  BarChart3,
  Edit3,
  FileText,
  Lightbulb,
  Sparkles,
  Trash2
} from "lucide-react";
import type { Competitor } from "@/lib/types";

type AiAction = "summary" | "swot" | "opportunity-score";

export function CompetitorTable({
  competitors,
  loadingAction,
  onEdit,
  onDelete,
  onAiAction
}: {
  competitors: Competitor[];
  loadingAction?: string;
  onEdit: (competitor: Competitor) => void;
  onDelete: (competitorId: string) => void;
  onAiAction: (action: AiAction, competitorId: string) => void;
}) {
  if (competitors.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white px-5 py-8 text-center text-sm text-slate-600">
        Add competitors to unlock comparison, AI insights, and BigQuery export.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-soft">
      <table className="min-w-[1100px] w-full border-collapse text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
          <tr>
            <th className="px-4 py-3">Competitor</th>
            <th className="px-4 py-3">Target customer</th>
            <th className="px-4 py-3">Pricing</th>
            <th className="px-4 py-3">Top features</th>
            <th className="px-4 py-3">Strengths</th>
            <th className="px-4 py-3">Weaknesses</th>
            <th className="px-4 py-3">Positioning</th>
            <th className="px-4 py-3">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {competitors.map((competitor) => (
            <tr key={competitor.competitorId} className="align-top">
              <td className="px-4 py-4">
                <div className="font-semibold text-slate-950">
                  {competitor.competitorName}
                </div>
                <div className="mt-1 max-w-48 break-words text-xs text-slate-500">
                  {competitor.website || "No website"}
                </div>
              </td>
              <td className="px-4 py-4 text-slate-700">
                {competitor.targetCustomers || "Not provided"}
              </td>
              <td className="px-4 py-4 text-slate-700">
                <span className="font-medium">
                  {competitor.pricingModel || "Not provided"}
                </span>
                <br />
                <span className="text-xs text-slate-500">
                  {competitor.priceRange || "No range"}
                </span>
              </td>
              <td className="px-4 py-4 text-slate-700">
                {competitor.mainFeatures || "Not provided"}
              </td>
              <td className="px-4 py-4 text-slate-700">
                {competitor.strengths || "Not provided"}
              </td>
              <td className="px-4 py-4 text-slate-700">
                {competitor.weaknesses || "Not provided"}
              </td>
              <td className="px-4 py-4 text-slate-700">
                {competitor.positioning || "Not provided"}
              </td>
              <td className="px-4 py-4">
                <div className="flex min-w-44 flex-wrap gap-2">
                  <IconButton
                    label="Generate summary"
                    active={loadingAction === `summary-${competitor.competitorId}`}
                    onClick={() =>
                      onAiAction("summary", competitor.competitorId)
                    }
                  >
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                  <IconButton
                    label="Generate SWOT"
                    active={loadingAction === `swot-${competitor.competitorId}`}
                    onClick={() => onAiAction("swot", competitor.competitorId)}
                  >
                    <BarChart3 className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                  <IconButton
                    label="Generate opportunity score"
                    active={
                      loadingAction ===
                      `opportunity-score-${competitor.competitorId}`
                    }
                    onClick={() =>
                      onAiAction("opportunity-score", competitor.competitorId)
                    }
                  >
                    <Lightbulb className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                  <IconButton
                    label="Edit"
                    onClick={() => onEdit(competitor)}
                    variant="neutral"
                  >
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                  <IconButton
                    label="Delete"
                    onClick={() => onDelete(competitor.competitorId)}
                    variant="danger"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </IconButton>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function IconButton({
  children,
  label,
  active,
  variant = "primary",
  onClick
}: {
  children: React.ReactNode;
  label: string;
  active?: boolean;
  variant?: "primary" | "neutral" | "danger";
  onClick: () => void;
}) {
  const colors = {
    primary: "border-teal-200 bg-teal-50 text-ocean hover:bg-teal-100",
    neutral: "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100",
    danger: "border-rose-200 bg-rose-50 text-rosewood hover:bg-rose-100"
  };

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={active}
      title={label}
      aria-label={label}
      className={`inline-flex h-9 w-9 items-center justify-center rounded-md border transition disabled:cursor-wait disabled:opacity-60 ${colors[variant]}`}
    >
      {active ? <FileText className="h-4 w-4 animate-pulse" /> : children}
    </button>
  );
}
