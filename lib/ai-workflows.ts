import {
  buildCompetitorSummaryPrompt,
  buildMatrixPrompt,
  buildOpportunityScorePrompt,
  buildResearchBriefPrompt,
  buildSwotPrompt
} from "@/lib/prompts";
import { extractOpportunityScore, generateWithGemini } from "@/lib/gemini";
import {
  getCompetitor,
  getProjectBundle,
  saveAIOutput
} from "@/lib/firestore";
import type { AIOutputType } from "@/lib/types";

function ensureCompetitors(count: number) {
  if (count === 0) {
    throw new Error("Add at least one competitor before generating this output.");
  }
}

async function saveGeneratedOutput(input: {
  projectId: string;
  competitorId?: string;
  outputType: AIOutputType;
  content: string;
  score?: number;
}) {
  return saveAIOutput(input);
}

export async function generateCompetitorSummary(
  projectId: string,
  competitorId: string
) {
  const [{ project }, competitor] = await Promise.all([
    getProjectBundle(projectId),
    getCompetitor(projectId, competitorId)
  ]);
  const content = await generateWithGemini(
    buildCompetitorSummaryPrompt(project, competitor)
  );

  return saveGeneratedOutput({
    projectId,
    competitorId,
    outputType: "competitor_summary",
    content
  });
}

export async function generateSwot(projectId: string, competitorId: string) {
  const [{ project }, competitor] = await Promise.all([
    getProjectBundle(projectId),
    getCompetitor(projectId, competitorId)
  ]);
  const content = await generateWithGemini(buildSwotPrompt(project, competitor));

  return saveGeneratedOutput({
    projectId,
    competitorId,
    outputType: "swot_analysis",
    content
  });
}

export async function generateOpportunityScore(
  projectId: string,
  competitorId: string
) {
  const [{ project }, competitor] = await Promise.all([
    getProjectBundle(projectId),
    getCompetitor(projectId, competitorId)
  ]);
  const content = await generateWithGemini(
    buildOpportunityScorePrompt(project, competitor)
  );
  const score = extractOpportunityScore(content);

  return saveGeneratedOutput({
    projectId,
    competitorId,
    outputType: "opportunity_score",
    content,
    score
  });
}

export async function generateCompetitorMatrix(projectId: string) {
  const { project, competitors } = await getProjectBundle(projectId);
  ensureCompetitors(competitors.length);

  const content = await generateWithGemini(
    buildMatrixPrompt(project, competitors)
  );

  return saveGeneratedOutput({
    projectId,
    outputType: "competitor_matrix",
    content
  });
}

export async function generateResearchBrief(projectId: string) {
  const { project, competitors } = await getProjectBundle(projectId);
  ensureCompetitors(competitors.length);

  const content = await generateWithGemini(
    buildResearchBriefPrompt(project, competitors)
  );

  return saveGeneratedOutput({
    projectId,
    outputType: "research_brief",
    content
  });
}
