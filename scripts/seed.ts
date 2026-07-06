import { loadEnvConfig } from "@next/env";
import { createCompetitor, createProject } from "../lib/firestore";
import type { CompetitorInput } from "../lib/types";

loadEnvConfig(process.cwd());

const sampleCompetitors: CompetitorInput[] = [
  {
    competitorName: "Wix ADI",
    website: "https://www.wix.com",
    category: "AI website builder",
    targetCustomers: "Sample data: small businesses and non-technical creators",
    pricingModel: "Sample data: freemium with paid tiers",
    priceRange: "Sample data only. Verify before stakeholder use.",
    mainFeatures:
      "Sample data: guided site generation, templates, hosting, app marketplace, basic business tools.",
    uniqueSellingPoints:
      "Sample data: broad website builder ecosystem and beginner-friendly onboarding.",
    strengths:
      "Sample data: strong brand awareness, many templates, and simple editing workflow.",
    weaknesses:
      "Sample data: advanced customization may feel limited compared with design-first tools.",
    customerPainPoints:
      "Sample data: users may need faster setup, clearer AI edits, and easier performance tuning.",
    positioning:
      "Sample data: accessible website creation for small business owners.",
    researchNotes:
      "Sample placeholder notes. Replace with verified research before using AI outputs.",
    sourceReferences:
      "Sample references only. Add real URLs or notes after manual research.",
    dateResearched: "2026-07-07"
  },
  {
    competitorName: "Framer AI",
    website: "https://www.framer.com",
    category: "AI website builder",
    targetCustomers: "Sample data: designers, startups, and landing page teams",
    pricingModel: "Sample data: free plan plus paid site plans",
    priceRange: "Sample data only. Verify before stakeholder use.",
    mainFeatures:
      "Sample data: prompt-based page creation, visual editor, CMS, animations, publishing.",
    uniqueSellingPoints:
      "Sample data: design-quality landing pages with fast iteration.",
    strengths:
      "Sample data: polished visual output, modern editor, and strong landing page workflow.",
    weaknesses:
      "Sample data: less oriented toward complex operational websites.",
    customerPainPoints:
      "Sample data: users may need clearer content strategy and conversion guidance.",
    positioning:
      "Sample data: fast, design-forward website creation for modern teams.",
    researchNotes:
      "Sample placeholder notes. Replace with verified research before using AI outputs.",
    sourceReferences:
      "Sample references only. Add real URLs or notes after manual research.",
    dateResearched: "2026-07-07"
  },
  {
    competitorName: "Durable AI",
    website: "https://durable.co",
    category: "AI website builder",
    targetCustomers: "Sample data: local service businesses and solo operators",
    pricingModel: "Sample data: paid SaaS tiers",
    priceRange: "Sample data only. Verify before stakeholder use.",
    mainFeatures:
      "Sample data: AI-generated website, CRM-style tools, invoicing, business assistant features.",
    uniqueSellingPoints:
      "Sample data: rapid business website launch with adjacent small business tooling.",
    strengths:
      "Sample data: practical for service businesses and fast initial setup.",
    weaknesses:
      "Sample data: generated pages may need manual refinement for differentiation.",
    customerPainPoints:
      "Sample data: customers may need better industry-specific copy and lead management.",
    positioning:
      "Sample data: launch and manage a small business website quickly.",
    researchNotes:
      "Sample placeholder notes. Replace with verified research before using AI outputs.",
    sourceReferences:
      "Sample references only. Add real URLs or notes after manual research.",
    dateResearched: "2026-07-07"
  },
  {
    competitorName: "Webflow",
    website: "https://webflow.com",
    category: "Visual website builder",
    targetCustomers: "Sample data: designers, agencies, and marketing teams",
    pricingModel: "Sample data: free plan plus paid workspace and site plans",
    priceRange: "Sample data only. Verify before stakeholder use.",
    mainFeatures:
      "Sample data: visual development canvas, CMS, hosting, interactions, design system workflows.",
    uniqueSellingPoints:
      "Sample data: high-control visual development without traditional handoff.",
    strengths:
      "Sample data: powerful customization, CMS depth, and agency adoption.",
    weaknesses:
      "Sample data: steeper learning curve than simple AI-first website builders.",
    customerPainPoints:
      "Sample data: users may need faster onboarding and AI assistance for content and structure.",
    positioning:
      "Sample data: professional visual development platform for custom websites.",
    researchNotes:
      "Sample placeholder notes. Replace with verified research before using AI outputs.",
    sourceReferences:
      "Sample references only. Add real URLs or notes after manual research.",
    dateResearched: "2026-07-07"
  }
];

async function main() {
  const project = await createProject({
    projectName: "AI Website Builder Market Research",
    industry: "SaaS",
    productCategory: "AI website builder",
    targetMarket: "Small businesses and creators",
    description:
      "Sample project for comparing AI website builder competitors. All competitor fields are sample placeholders and should be replaced with verified research."
  });

  await Promise.all(
    sampleCompetitors.map((competitor) =>
      createCompetitor(project.projectId, competitor)
    )
  );

  console.log(`Seeded project ${project.projectName} (${project.projectId}).`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
