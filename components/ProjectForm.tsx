"use client";

import { useState } from "react";
import { Plus, Save } from "lucide-react";
import type { ProjectInput } from "@/lib/types";

const emptyProject: ProjectInput = {
  projectName: "",
  industry: "",
  productCategory: "",
  targetMarket: "",
  description: ""
};

type ProjectFormProps = {
  onSubmit: (input: ProjectInput) => Promise<void>;
  submitLabel?: string;
};

export function ProjectForm({
  onSubmit,
  submitLabel = "Create project"
}: ProjectFormProps) {
  const [values, setValues] = useState<ProjectInput>(emptyProject);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await onSubmit(values);
      setValues(emptyProject);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="grid gap-3">
      <div className="grid gap-3 md:grid-cols-2">
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          Project name
          <input
            value={values.projectName}
            onChange={(event) =>
              setValues({ ...values, projectName: event.target.value })
            }
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none ring-ocean/20 focus:ring-4"
            placeholder="AI Website Builder Market Research"
          />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          Industry
          <input
            value={values.industry}
            onChange={(event) =>
              setValues({ ...values, industry: event.target.value })
            }
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none ring-ocean/20 focus:ring-4"
            placeholder="SaaS"
          />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          Product category
          <input
            value={values.productCategory}
            onChange={(event) =>
              setValues({ ...values, productCategory: event.target.value })
            }
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none ring-ocean/20 focus:ring-4"
            placeholder="AI website builder"
          />
        </label>
        <label className="grid gap-1 text-sm font-medium text-slate-700">
          Target market
          <input
            value={values.targetMarket}
            onChange={(event) =>
              setValues({ ...values, targetMarket: event.target.value })
            }
            className="rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none ring-ocean/20 focus:ring-4"
            placeholder="Small businesses and creators"
          />
        </label>
      </div>
      <label className="grid gap-1 text-sm font-medium text-slate-700">
        Description
        <textarea
          value={values.description}
          onChange={(event) =>
            setValues({ ...values, description: event.target.value })
          }
          className="min-h-20 rounded-md border border-slate-300 bg-white px-3 py-2 text-slate-900 outline-none ring-ocean/20 focus:ring-4"
          placeholder="What decision will this research support?"
        />
      </label>
      <button
        type="submit"
        disabled={submitting}
        className="inline-flex w-fit items-center gap-2 rounded-md bg-ocean px-4 py-2 text-sm font-semibold text-white shadow-soft transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitLabel === "Create project" ? (
          <Plus className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Save className="h-4 w-4" aria-hidden="true" />
        )}
        {submitting ? "Saving..." : submitLabel}
      </button>
    </form>
  );
}
