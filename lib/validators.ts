import { z } from "zod";

const requiredText = (label: string) =>
  z.string().trim().min(1, `${label} is required`);

const optionalText = z.string().trim().default("");

export const projectInputSchema = z.object({
  projectName: requiredText("Project name"),
  industry: optionalText,
  productCategory: optionalText,
  targetMarket: optionalText,
  description: optionalText
});

export const competitorInputSchema = z
  .object({
    competitorName: requiredText("Competitor name"),
    website: optionalText,
    category: optionalText,
    targetCustomers: optionalText,
    pricingModel: optionalText,
    priceRange: optionalText,
    mainFeatures: optionalText,
    uniqueSellingPoints: optionalText,
    strengths: optionalText,
    weaknesses: optionalText,
    customerPainPoints: optionalText,
    positioning: optionalText,
    researchNotes: optionalText,
    sourceReferences: optionalText,
    dateResearched: optionalText
  })
  .refine(
    (value) => value.mainFeatures.length > 0 || value.researchNotes.length > 0,
    {
      message: "Add main features or research notes before saving.",
      path: ["mainFeatures"]
    }
  );

export const projectIdSchema = z.object({
  projectId: requiredText("Project ID")
});

export const competitorAiRequestSchema = z.object({
  projectId: requiredText("Project ID"),
  competitorId: requiredText("Competitor ID")
});

export const projectAiRequestSchema = z.object({
  projectId: requiredText("Project ID")
});

export const bigQuerySyncRequestSchema = z.object({
  projectId: requiredText("Project ID")
});

export const aiOutputTypeSchema = z.enum([
  "competitor_summary",
  "swot_analysis",
  "competitor_matrix",
  "opportunity_score",
  "research_brief"
]);

export function formatZodError(error: z.ZodError) {
  return error.issues.map((issue) => issue.message).join(" ");
}
