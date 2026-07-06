"use client";

import { Clipboard, Download, Printer } from "lucide-react";
import type { AIOutput } from "@/lib/types";

export function ResearchBriefPanel({ outputs }: { outputs: AIOutput[] }) {
  const brief = outputs.find((output) => output.outputType === "research_brief");

  function downloadBrief() {
    if (!brief) {
      return;
    }

    const blob = new Blob([brief.content], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "research-brief.md";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  return (
    <section className="print-panel rounded-lg border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-950">
            Stakeholder research brief
          </h2>
          <p className="text-sm text-slate-600">
            Markdown output with copy, download, and print-to-PDF support.
          </p>
        </div>
        <div className="no-print flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!brief}
            onClick={() => brief && navigator.clipboard.writeText(brief.content)}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Clipboard className="h-4 w-4" aria-hidden="true" />
            Copy
          </button>
          <button
            type="button"
            disabled={!brief}
            onClick={downloadBrief}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Markdown
          </button>
          <button
            type="button"
            disabled={!brief}
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Print
          </button>
        </div>
      </div>

      {brief ? (
        <pre className="mt-4 whitespace-pre-wrap rounded-md bg-slate-50 p-4 text-sm leading-6 text-slate-800">
          {brief.content}
        </pre>
      ) : (
        <div className="mt-4 rounded-lg border border-dashed border-slate-300 px-5 py-8 text-center text-sm text-slate-600">
          Generate a research brief after adding competitor data.
        </div>
      )}
    </section>
  );
}
