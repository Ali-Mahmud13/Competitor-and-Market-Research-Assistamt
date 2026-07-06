"use client";

import { CloudUpload } from "lucide-react";

export function BigQuerySyncButton({
  projectId,
  syncing,
  onSync
}: {
  projectId: string;
  syncing: boolean;
  onSync: (projectId: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSync(projectId)}
      disabled={syncing}
      className="inline-flex items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-900 transition hover:bg-amber-100 disabled:cursor-wait disabled:opacity-60"
    >
      <CloudUpload className="h-4 w-4" aria-hidden="true" />
      {syncing ? "Syncing..." : "Sync Project to BigQuery"}
    </button>
  );
}
