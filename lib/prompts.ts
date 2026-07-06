import type { Competitor, Project } from "@/lib/types";

const systemRules = `You are an AI assistant helping a business analyst organize competitor research.
Use only the provided user-entered research notes and structured fields.
Do not invent market facts, prices, competitors, product claims, or source details.
If information is missing, write "Not enough information provided."
Use a concise, business-friendly analyst tone.
Include a reminder that AI-generated insights should be reviewed before stakeholder use.`;

function projectBlock(project: Project) {
  return `Project:
- Name: ${project.projectName}
- Industry: ${project.industry || "Not enough information provided."}
- Product category: ${project.productCategory || "Not enough information provided."}
- Target market: ${project.targetMarket || "Not enough information provided."}
- Description: ${project.description || "Not enough information provided."}`;
}

function competitorBlock(competitor: Competitor) {
  return `Competitor:
- Name: ${competitor.competitorName}
- Website: ${competitor.website || "Not enough information provided."}
- Category: ${competitor.category || "Not enough information provided."}
- Target customers: ${competitor.targetCustomers || "Not enough information provided."}
- Pricing model: ${competitor.pricingModel || "Not enough information provided."}
- Price range: ${competitor.priceRange || "Not enough information provided."}
- Main features: ${competitor.mainFeatures || "Not enough information provided."}
- Unique selling points: ${competitor.uniqueSellingPoints || "Not enough information provided."}
- Strengths: ${competitor.strengths || "Not enough information provided."}
- Weaknesses: ${competitor.weaknesses || "Not enough information provided."}
- Customer pain points: ${competitor.customerPainPoints || "Not enough information provided."}
- Positioning: ${competitor.positioning || "Not enough information provided."}
- Research notes: ${competitor.researchNotes || "Not enough information provided."}
- Source references: ${competitor.sourceReferences || "Not enough information provided."}
- Date researched: ${competitor.dateResearched || "Not enough information provided."}`;
}

function competitorsBlock(competitors: Competitor[]) {
  return competitors.map(competitorBlock).join("\n\n---\n\n");
}

export function buildCompetitorSummaryPrompt(
  project: Project,
  competitor: Competitor
) {
  return `${systemRules}

${projectBlock(project)}

${competitorBlock(competitor)}

Return Markdown with these headings:
1. Short Competitor Overview
2. Target Customers
3. Key Strengths
4. Key Weaknesses
5. Positioning Summary
6. Missing Information
7. Analyst Recommendation
8. Review Note`;
}

export function buildSwotPrompt(project: Project, competitor: Competitor) {
  return `${systemRules}

${projectBlock(project)}

${competitorBlock(competitor)}

Return Markdown with these headings:
1. Strengths
2. Weaknesses
3. Opportunities
4. Threats
5. Missing Information
6. Review Note`;
}

export function buildMatrixPrompt(project: Project, competitors: Competitor[]) {
  return `${systemRules}

${projectBlock(project)}

Competitor data:
${competitorsBlock(competitors)}

Return a structured Markdown comparison matrix with columns:
Competitor | Features | Pricing | Target Customers | Strengths | Weaknesses | Positioning | Opportunity Score.
After the table, add a short "Matrix Notes" section.`;
}

export function buildOpportunityScorePrompt(
  project: Project,
  competitor: Competitor
) {
  return `${systemRules}

${projectBlock(project)}

${competitorBlock(competitor)}

Generate a market opportunity score from 1 to 10 using only:
- Feature gap potential
- Pricing advantage
- Customer pain point severity
- Differentiation opportunity
- Positioning weakness

Return Markdown with:
Score: <number from 1 to 10>

Reasoning:
- Feature gap potential:
- Pricing advantage:
- Customer pain point severity:
- Differentiation opportunity:
- Positioning weakness:

Missing Information:

Review Note:`;
}

export function buildResearchBriefPrompt(
  project: Project,
  competitors: Competitor[]
) {
  return `${systemRules}

${projectBlock(project)}

Competitor data:
${competitorsBlock(competitors)}

Write a stakeholder-ready competitor research brief in Markdown using this structure:
1. Executive Summary
2. Research Scope
3. Competitor Overview
4. Feature Comparison
5. Pricing Comparison
6. SWOT-Style Insights
7. Market Opportunities
8. Product Recommendations
9. Risks and Limitations
10. Next Steps
11. Review Note`;
}
