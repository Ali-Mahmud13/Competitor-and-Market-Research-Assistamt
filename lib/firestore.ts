import {
  FieldValue,
  Timestamp,
  type DocumentData
} from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebase-admin";
import type {
  AIOutput,
  AIOutputType,
  Competitor,
  CompetitorInput,
  Project,
  ProjectBundle,
  ProjectInput
} from "@/lib/types";

function toIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (typeof value === "string") {
    return value;
  }

  return new Date().toISOString();
}

function serializeProject(id: string, data: DocumentData): Project {
  return {
    projectId: id,
    projectName: String(data.projectName ?? ""),
    industry: String(data.industry ?? ""),
    productCategory: String(data.productCategory ?? ""),
    targetMarket: String(data.targetMarket ?? ""),
    description: String(data.description ?? ""),
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt)
  };
}

function serializeCompetitor(
  projectId: string,
  id: string,
  data: DocumentData
): Competitor {
  return {
    competitorId: id,
    projectId,
    competitorName: String(data.competitorName ?? ""),
    website: String(data.website ?? ""),
    category: String(data.category ?? ""),
    targetCustomers: String(data.targetCustomers ?? ""),
    pricingModel: String(data.pricingModel ?? ""),
    priceRange: String(data.priceRange ?? ""),
    mainFeatures: String(data.mainFeatures ?? ""),
    uniqueSellingPoints: String(data.uniqueSellingPoints ?? ""),
    strengths: String(data.strengths ?? ""),
    weaknesses: String(data.weaknesses ?? ""),
    customerPainPoints: String(data.customerPainPoints ?? ""),
    positioning: String(data.positioning ?? ""),
    researchNotes: String(data.researchNotes ?? ""),
    sourceReferences: String(data.sourceReferences ?? ""),
    dateResearched: String(data.dateResearched ?? ""),
    createdAt: toIso(data.createdAt),
    updatedAt: toIso(data.updatedAt)
  };
}

function serializeAIOutput(
  projectId: string,
  id: string,
  data: DocumentData
): AIOutput {
  return {
    outputId: id,
    projectId,
    competitorId: data.competitorId ? String(data.competitorId) : undefined,
    outputType: data.outputType as AIOutputType,
    content: String(data.content ?? ""),
    score: typeof data.score === "number" ? data.score : undefined,
    createdAt: toIso(data.createdAt)
  };
}

export async function listProjects() {
  const snapshot = await getAdminDb()
    .collection("projects")
    .orderBy("updatedAt", "desc")
    .get();

  return snapshot.docs.map((doc) => serializeProject(doc.id, doc.data()));
}

export async function createProject(input: ProjectInput) {
  const docRef = getAdminDb().collection("projects").doc();
  await docRef.set({
    ...input,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  });

  const created = await docRef.get();
  return serializeProject(created.id, created.data() ?? {});
}

export async function updateProject(projectId: string, input: ProjectInput) {
  const docRef = getAdminDb().collection("projects").doc(projectId);
  await docRef.update({
    ...input,
    updatedAt: FieldValue.serverTimestamp()
  });

  const updated = await docRef.get();
  if (!updated.exists) {
    throw new Error("Project not found.");
  }

  return serializeProject(updated.id, updated.data() ?? {});
}

export async function deleteProject(projectId: string) {
  const db = getAdminDb();
  const projectRef = db.collection("projects").doc(projectId);
  const [competitors, aiOutputs] = await Promise.all([
    projectRef.collection("competitors").get(),
    projectRef.collection("aiOutputs").get()
  ]);

  const batch = db.batch();
  competitors.docs.forEach((doc) => batch.delete(doc.ref));
  aiOutputs.docs.forEach((doc) => batch.delete(doc.ref));
  batch.delete(projectRef);
  await batch.commit();
}

export async function getProjectBundle(
  projectId: string
): Promise<ProjectBundle> {
  const projectRef = getAdminDb().collection("projects").doc(projectId);
  const [projectDoc, competitorsSnapshot, aiOutputsSnapshot] =
    await Promise.all([
      projectRef.get(),
      projectRef.collection("competitors").orderBy("updatedAt", "desc").get(),
      projectRef.collection("aiOutputs").orderBy("createdAt", "desc").get()
    ]);

  if (!projectDoc.exists) {
    throw new Error("Project not found.");
  }

  return {
    project: serializeProject(projectDoc.id, projectDoc.data() ?? {}),
    competitors: competitorsSnapshot.docs.map((doc) =>
      serializeCompetitor(projectId, doc.id, doc.data())
    ),
    aiOutputs: aiOutputsSnapshot.docs.map((doc) =>
      serializeAIOutput(projectId, doc.id, doc.data())
    )
  };
}

export async function getCompetitor(projectId: string, competitorId: string) {
  const doc = await getAdminDb()
    .collection("projects")
    .doc(projectId)
    .collection("competitors")
    .doc(competitorId)
    .get();

  if (!doc.exists) {
    throw new Error("Competitor not found.");
  }

  return serializeCompetitor(projectId, doc.id, doc.data() ?? {});
}

export async function createCompetitor(
  projectId: string,
  input: CompetitorInput
) {
  const db = getAdminDb();
  const projectRef = db.collection("projects").doc(projectId);
  const project = await projectRef.get();

  if (!project.exists) {
    throw new Error("Project not found.");
  }

  const docRef = projectRef.collection("competitors").doc();
  await docRef.set({
    ...input,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp()
  });
  await projectRef.update({ updatedAt: FieldValue.serverTimestamp() });

  const created = await docRef.get();
  return serializeCompetitor(projectId, created.id, created.data() ?? {});
}

export async function updateCompetitor(
  projectId: string,
  competitorId: string,
  input: CompetitorInput
) {
  const projectRef = getAdminDb().collection("projects").doc(projectId);
  const docRef = projectRef.collection("competitors").doc(competitorId);
  await docRef.update({
    ...input,
    updatedAt: FieldValue.serverTimestamp()
  });
  await projectRef.update({ updatedAt: FieldValue.serverTimestamp() });

  const updated = await docRef.get();
  if (!updated.exists) {
    throw new Error("Competitor not found.");
  }

  return serializeCompetitor(projectId, updated.id, updated.data() ?? {});
}

export async function deleteCompetitor(
  projectId: string,
  competitorId: string
) {
  const projectRef = getAdminDb().collection("projects").doc(projectId);
  await projectRef.collection("competitors").doc(competitorId).delete();
  await projectRef.update({ updatedAt: FieldValue.serverTimestamp() });
}

export async function saveAIOutput(input: {
  projectId: string;
  competitorId?: string;
  outputType: AIOutputType;
  content: string;
  score?: number;
}) {
  const docRef = getAdminDb()
    .collection("projects")
    .doc(input.projectId)
    .collection("aiOutputs")
    .doc();

  await docRef.set({
    competitorId: input.competitorId ?? null,
    outputType: input.outputType,
    content: input.content,
    score: input.score ?? null,
    createdAt: FieldValue.serverTimestamp()
  });

  const created = await docRef.get();
  return serializeAIOutput(input.projectId, created.id, created.data() ?? {});
}
