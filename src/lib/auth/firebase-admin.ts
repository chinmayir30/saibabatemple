import {
  applicationDefault,
  cert,
  getApps,
  initializeApp,
  type App,
} from "firebase-admin/app";
import { getAuth, type Auth } from "firebase-admin/auth";
import { getServerEnv } from "@/lib/env";
import { AuthError } from "./types";

const ADMIN_APP_NAME = "temple-admin";

/**
 * Named singleton Firebase Admin SDK initializer.
 * - On Firebase App Hosting (production): uses Google ADC automatically
 *   (leave FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY empty!).
 * - On local dev: uses FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY when both set.
 */
export function getAdminApp(): App {
  const existing = getApps().find((app) => app.name === ADMIN_APP_NAME);
  if (existing) return existing;

  const env = getServerEnv();
  if (!env.FIREBASE_PROJECT_ID) {
    throw new AuthError(503, "Firebase Authentication is not configured.");
  }

  if (env.FIREBASE_CLIENT_EMAIL && env.FIREBASE_PRIVATE_KEY) {
    const normalizedPrivateKey = env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n");
    return initializeApp(
      {
        credential: cert({
          projectId: env.FIREBASE_PROJECT_ID,
          clientEmail: env.FIREBASE_CLIENT_EMAIL,
          privateKey: normalizedPrivateKey,
        }),
        projectId: env.FIREBASE_PROJECT_ID,
        storageBucket: env.FIREBASE_STORAGE_BUCKET,
      },
      ADMIN_APP_NAME
    );
  }

  return initializeApp(
    {
      credential: applicationDefault(),
      projectId: env.FIREBASE_PROJECT_ID,
      storageBucket: env.FIREBASE_STORAGE_BUCKET,
    },
    ADMIN_APP_NAME
  );
}

export function getAdminAuth(): Auth {
  return getAuth(getAdminApp());
}
