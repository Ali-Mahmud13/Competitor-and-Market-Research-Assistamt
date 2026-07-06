import { BigQuery, type TableField } from "@google-cloud/bigquery";
import type { AIOutput, Competitor, ProjectBundle } from "@/lib/types";

const projectsSchema: TableField[] = [
  { name: "project_id", type: "STRING" },
  { name: "project_name", type: "STRING" },
  { name: "industry", type: "STRING" },
  { name: "product_category", type: "STRING" },
  { name: "target_market", type: "STRING" },
  { name: "description", type: "STRING" },
  { name: "created_at", type: "TIMESTAMP" },
  { name: "updated_at", type: "TIMESTAMP" }
];

const competitorsSchema: TableField[] = [
  { name: "competitor_id", type: "STRING" },
  { name: "project_id", type: "STRING" },
  { name: "competitor_name", type: "STRING" },
  { name: "website", type: "STRING" },
  { name: "category", type: "STRING" },
  { name: "target_customers", type: "STRING" },
  { name: "pricing_model", type: "STRING" },
  { name: "price_range", type: "STRING" },
  { name: "main_features", type: "STRING" },
  { name: "unique_selling_points", type: "STRING" },
  { name: "strengths", type: "STRING" },
  { name: "weaknesses", type: "STRING" },
  { name: "customer_pain_points", type: "STRING" },
  { name: "positioning", type: "STRING" },
  { name: "research_notes", type: "STRING" },
  { name: "source_references", type: "STRING" },
  { name: "date_researched", type: "STRING" },
  { name: "created_at", type: "TIMESTAMP" },
  { name: "updated_at", type: "TIMESTAMP" }
];

const aiOutputsSchema: TableField[] = [
  { name: "output_id", type: "STRING" },
  { name: "project_id", type: "STRING" },
  { name: "competitor_id", type: "STRING" },
  { name: "output_type", type: "STRING" },
  { name: "content", type: "STRING" },
  { name: "score", type: "INTEGER" },
  { name: "created_at", type: "TIMESTAMP" }
];

const opportunityScoresSchema: TableField[] = [
  { name: "output_id", type: "STRING" },
  { name: "project_id", type: "STRING" },
  { name: "competitor_id", type: "STRING" },
  { name: "score", type: "INTEGER" },
  { name: "reasoning", type: "STRING" },
  { name: "created_at", type: "TIMESTAMP" }
];

function getClient() {
  const projectId = process.env.GOOGLE_CLOUD_PROJECT;

  if (!projectId) {
    throw new Error("BigQuery is not configured. Set GOOGLE_CLOUD_PROJECT.");
  }

  return new BigQuery({ projectId });
}

function datasetId() {
  return process.env.BIGQUERY_DATASET || "market_research";
}

async function ensureDatasetAndTable(
  bigquery: BigQuery,
  tableId: string,
  schema: TableField[]
) {
  const dataset = bigquery.dataset(datasetId());
  const [datasetExists] = await dataset.exists();

  if (!datasetExists) {
    try {
      await dataset.create({ location: "US" });
    } catch (error) {
      if (!isAlreadyExistsError(error)) {
        throw error;
      }
    }
  }

  const table = dataset.table(tableId);
  const [tableExists] = await table.exists();

  if (!tableExists) {
    try {
      await table.create({
        schema: {
          fields: schema
        }
      });
    } catch (error) {
      if (!isAlreadyExistsError(error)) {
        throw error;
      }
    }
  }
}

function isAlreadyExistsError(error: unknown) {
  if (!(error instanceof Error)) {
    return false;
  }

  return /already exists/i.test(error.message);
}

function quoteTable(tableId: string) {
  const projectId = process.env.GOOGLE_CLOUD_PROJECT;
  return `\`${projectId}.${datasetId()}.${tableId}\``;
}

async function clearProjectRows(bigquery: BigQuery, projectId: string) {
  const tables = ["projects", "competitors", "ai_outputs", "opportunity_scores"];

  await Promise.all(
    tables.map((table) =>
      bigquery.query({
        query: `DELETE FROM ${quoteTable(table)} WHERE project_id = @projectId`,
        params: { projectId }
      })
    )
  );
}

function projectRow(bundle: ProjectBundle) {
  const project = bundle.project;
  return {
    project_id: project.projectId,
    project_name: project.projectName,
    industry: project.industry,
    product_category: project.productCategory,
    target_market: project.targetMarket,
    description: project.description,
    created_at: project.createdAt,
    updated_at: project.updatedAt
  };
}

function competitorRow(competitor: Competitor) {
  return {
    competitor_id: competitor.competitorId,
    project_id: competitor.projectId,
    competitor_name: competitor.competitorName,
    website: competitor.website,
    category: competitor.category,
    target_customers: competitor.targetCustomers,
    pricing_model: competitor.pricingModel,
    price_range: competitor.priceRange,
    main_features: competitor.mainFeatures,
    unique_selling_points: competitor.uniqueSellingPoints,
    strengths: competitor.strengths,
    weaknesses: competitor.weaknesses,
    customer_pain_points: competitor.customerPainPoints,
    positioning: competitor.positioning,
    research_notes: competitor.researchNotes,
    source_references: competitor.sourceReferences,
    date_researched: competitor.dateResearched,
    created_at: competitor.createdAt,
    updated_at: competitor.updatedAt
  };
}

function aiOutputRow(output: AIOutput) {
  return {
    output_id: output.outputId,
    project_id: output.projectId,
    competitor_id: output.competitorId ?? null,
    output_type: output.outputType,
    content: output.content,
    score: output.score ?? null,
    created_at: output.createdAt
  };
}

function opportunityScoreRow(output: AIOutput) {
  return {
    output_id: output.outputId,
    project_id: output.projectId,
    competitor_id: output.competitorId ?? null,
    score: output.score ?? null,
    reasoning: output.content,
    created_at: output.createdAt
  };
}

export async function syncProjectToBigQuery(bundle: ProjectBundle) {
  const bigquery = getClient();

  await Promise.all([
    ensureDatasetAndTable(bigquery, "projects", projectsSchema),
    ensureDatasetAndTable(bigquery, "competitors", competitorsSchema),
    ensureDatasetAndTable(bigquery, "ai_outputs", aiOutputsSchema),
    ensureDatasetAndTable(
      bigquery,
      "opportunity_scores",
      opportunityScoresSchema
    )
  ]);

  await clearProjectRows(bigquery, bundle.project.projectId);

  const dataset = bigquery.dataset(datasetId());
  const opportunityOutputs = bundle.aiOutputs.filter(
    (output) => output.outputType === "opportunity_score"
  );

  await Promise.all([
    dataset.table("projects").insert([projectRow(bundle)]),
    bundle.competitors.length
      ? dataset.table("competitors").insert(bundle.competitors.map(competitorRow))
      : Promise.resolve(),
    bundle.aiOutputs.length
      ? dataset.table("ai_outputs").insert(bundle.aiOutputs.map(aiOutputRow))
      : Promise.resolve(),
    opportunityOutputs.length
      ? dataset
          .table("opportunity_scores")
          .insert(opportunityOutputs.map(opportunityScoreRow))
      : Promise.resolve()
  ]);

  return {
    dataset: datasetId(),
    tables: {
      projects: 1,
      competitors: bundle.competitors.length,
      aiOutputs: bundle.aiOutputs.length,
      opportunityScores: opportunityOutputs.length
    }
  };
}
