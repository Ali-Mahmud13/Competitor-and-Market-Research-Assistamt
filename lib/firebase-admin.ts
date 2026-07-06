import { applicationDefault, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

export function getAdminDb() {
  const projectId =
    process.env.FIREBASE_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT;

  if (!projectId) {
    throw new Error(
      "Firestore is not configured. Set FIREBASE_PROJECT_ID or GOOGLE_CLOUD_PROJECT."
    );
  }

  if (!getApps().length) {
    initializeApp({
      credential: applicationDefault(),
      projectId
    });
  }

  return getFirestore();
}
