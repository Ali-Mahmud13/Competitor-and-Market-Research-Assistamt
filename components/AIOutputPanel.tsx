"use client";

import { Clipboard, Clock } from "lucide-react";
import type { AIOutput } from "@/lib/types";

const labels: Record<AIOutput["outputType"], string> = {
  competitor_summary: "Competitor Summary",
  swot_analysis: "SWOT Insights",
  competitor_matrix: "Competitor Matrix",
  opportunity_score: "Opportunity Score",
  research_brief: "Research Brief"
};

export function AIOutputPanel({ outputs }: { outputs: AIOutput[] }) {
  const visible = outputs.filter(
    (output) => output.outputType !== "research_brief"
  );

  return (
    <section className="grid gap-4">
      <div>
        <h2 className="text-base font-semibold text-slate-950">
          AI-generated insights
        </h2>
        <p className="text-sm text-slate-600">
          Review AI outputs before using them in stakeholder materials.
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-white px-5 py-8 text-center text-sm text-slate-600">
          Generated summaries, SWOT analyses, matrices, and opportunity scores
          will appear here.
        </div>
      ) : (
        <div className="grid gap-3">
          {visible.map((output) => (
            <article
              key={output.outputId}
              className="rounded-lg border border-slate-200 bg-white p-4 shadow-soft"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-slate-950">
                    {labels[output.outputType]}
                    {typeof output.score === "number"
                      ? ` · Score ${output.score}/10`
                      : ""}
                  </h3>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {new Date(output.createdAt).toLocaleString()}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigator.clipboard.writeText(output.content)}
                  className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  <Clipboard className="h-4 w-4" aria-hidden="true" />
                  Copy
                </button>
              </div>
              <pre className="mt-4 whitespace-pre-wrap rounded-md bg-slate-50 p-4 text-sm leading-6 text-slate-800">
                {output.content}
              </pre>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
