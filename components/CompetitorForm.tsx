"use client";

import { useEffect, useState } from "react";
import { Save, X } from "lucide-react";
import type { Competitor, CompetitorInput } from "@/lib/types";

const emptyCompetitor: CompetitorInput = {
  competitorName: "",
  website: "",
  category: "",
  targetCustomers: "",
  pricingModel: "",
  priceRange: "",
  mainFeatures: "",
  uniqueSellingPoints: "",
  strengths: "",
  weaknesses: "",
  customerPainPoints: "",
  positioning: "",
  researchNotes: "",
  sourceReferences: "",
  dateResearched: ""
};

const shortFields: Array<{
  key: keyof CompetitorInput;
  label: string;
  placeholder?: string;
}> = [
  { key: "competitorName", label: "Competitor name", placeholder: "Framer AI" },
  { key: "website", label: "Website", placeholder: "https://..." },
  { key: "category", label: "Category", placeholder: "Website builder" },
  { key: "targetCustomers", label: "Target customers" },
  { key: "pricingModel", label: "Pricing model", placeholder: "Freemium" },
  { key: "priceRange", label: "Price range", placeholder: "Sample only" },
  { key: "dateResearched", label: "Date researched", placeholder: "2026-07-07" }
];

const longFields: Array<{
  key: keyof CompetitorInput;
  label: string;
  placeholder?: string;
}> = [
  { key: "mainFeatures", label: "Main features" },
  { key: "uniqueSellingPoints", label: "Unique selling points" },
  { key: "strengths", label: "Strengths" },
  { key: "weaknesses", label: "Weaknesses" },
  { key: "customerPainPoints", label: "Customer pain points" },
  { key: "positioning", label: "Marketing positioning" },
  { key: "researchNotes", label: "Research notes" },
  { key: "sourceReferences", label: "Source references" }
];

export function CompetitorForm({
  editingCompetitor,
  onCancelEdit,
  onSubmit
}: {
  editingCompetitor?: Competitor | null;
  onCancelEdit: () => void;
  onSubmit: (
    input: CompetitorInput,
    competitorId?: string
  ) => Promise<void>;
}) {
  const [values, setValues] = useState<CompetitorInput>(emptyCompetitor);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!editingCompetitor) {
      setValues(emptyCompetitor);
      return;
    }

    const { competitorId, projectId, createdAt, updatedAt, ...input } =
      editingCompetitor;
    void competitorId;
    void projectId;
    void createdAt;
    void updatedAt;
    setValues(input);
  }, [editingCompetitor]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit(values, editingCompetitor?.competitorId);
      setValues(emptyCompetitor);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-950">
            {editingCompetitor ? "Edit competitor" : "Add competitor"}
          </h2>
          <p className="text-sm text-slate-600">
            Competitor name plus main features or research notes are required.
          </p>
        </div>
        {editingCompetitor ? (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Cancel
          </button>
        ) : null}
      </div>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {shortFields.map((field) => (
          <label
            key={field.key}
            className="grid gap-1 text-sm font-medium text-slate-700"
          >
            {field.label}
            <input
              value={values[field.key]}
              onChange={(event) =>
                setValues({ ...values, [field.key]: event.target.value })
              }
              className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none ring-ocean/20 focus:ring-4"
              placeholder={field.placeholder}
            />
          </label>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {longFields.map((field) => (
          <label
            key={field.key}
            className="grid gap-1 text-sm font-medium text-slate-700"
          >
            {field.label}
            <textarea
              value={values[field.key]}
              onChange={(event) =>
                setValues({ ...values, [field.key]: event.target.value })
              }
              className="min-h-24 rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none ring-ocean/20 focus:ring-4"
              placeholder={field.placeholder}
            />
          </label>
        ))}
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-fit items-center gap-2 rounded-md bg-ocean px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <Save className="h-4 w-4" aria-hidden="true" />
        {submitting
          ? "Saving..."
          : editingCompetitor
            ? "Save competitor"
            : "Add competitor"}
      </button>
    </form>
  );
}
