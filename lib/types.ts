export type Project = {
  projectId: string;
  projectName: string;
  industry: string;
  productCategory: string;
  targetMarket: string;
  description: string;
  createdAt: string;
  updatedAt: string;
};

export type ProjectInput = Omit<Project, "projectId" | "createdAt" | "updatedAt">;

export type Competitor = {
  competitorId: string;
  projectId: string;
  competitorName: string;
  website: string;
  category: string;
  targetCustomers: string;
  pricingModel: string;
  priceRange: string;
  mainFeatures: string;
  uniqueSellingPoints: string;
  strengths: string;
  weaknesses: string;
  customerPainPoints: string;
  positioning: string;
  researchNotes: string;
  sourceReferences: string;
  dateResearched: string;
  createdAt: string;
  updatedAt: string;
};

export type CompetitorInput = Omit<
  Competitor,
  "competitorId" | "projectId" | "createdAt" | "updatedAt"
>;

export type AIOutputType =
  | "competitor_summary"
  | "swot_analysis"
  | "competitor_matrix"
  | "opportunity_score"
  | "research_brief";

export type AIOutput = {
  outputId: string;
  projectId: string;
  competitorId?: string;
  outputType: AIOutputType;
  content: string;
  score?: number;
  createdAt: string;
};

export type ProjectBundle = {
  project: Project;
  competitors: Competitor[];
  aiOutputs: AIOutput[];
};

export type ApiError = {
  error: string;
};
