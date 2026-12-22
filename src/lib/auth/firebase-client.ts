"use client";

import { getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  browserSessionPersistence,
  initializeAuth,
  signOut,
  type Auth,
} from "firebase/auth";

export interface PublicFirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  appId: string;
}

const CLIENT_APP_NAME = "temple-client";

let cachedConfigPromise: Promise<PublicFirebaseConfig> | null = null;
let cachedAuth: Auth | null = null;

async function fetchPublicFirebaseConfig(): Promise<PublicFirebaseConfig> {
  const response = await fetch("/api/config", { cache: "no-store" });
  const contentType = response.headers.get("content-type") ?? "";
  if (!response.ok || !contentType.includes("application/json")) {
    throw new Error("Firebase web configuration is not available yet.");
  }
  const data = (await response.json()) as Partial<PublicFirebaseConfig>;
  if (!data.apiKey || !data.authDomain || !data.projectId || !data.appId) {
    throw new Error("Incomplete Firebase web configuration.");
  }
  return {
    apiKey: data.apiKey,
    authDomain: data.authDomain,
    projectId: data.projectId,
    storageBucket: data.storageBucket ?? "",
    appId: data.appId,
  };
}

export async function getFirebaseClientApp(): Promise<FirebaseApp> {
  const existing = getApps().find((app) => app.name === CLIENT_APP_NAME);
  if (existing) return existing;

  if (!cachedConfigPromise) {
    cachedConfigPromise = fetchPublicFirebaseConfig().catch((err) => {
      cachedConfigPromise = null;
      throw err;
    });
  }

  const config = await cachedConfigPromise;
  return initializeApp(config, CLIENT_APP_NAME);
}

/**
 * Initializes Firebase client Auth strictly with browserSessionPersistence
 * (cleared on tab close) so direct Storage SDK uploads in Stage 4 satisfy
 * storage.rules (request.auth != null). The HttpOnly __session cookie remains
 * the sole auth gate for Server Actions and API routes.
 */
export async function getFirebaseClientAuth(): Promise<Auth> {
  if (cachedAuth) return cachedAuth;
  const app = await getFirebaseClientApp();
  cachedAuth = initializeAuth(app, {
    persistence: browserSessionPersistence,
  });
  return cachedAuth;
}

export async function signOutFirebaseClient(): Promise<void> {
  const existing = getApps().find((app) => app.name === CLIENT_APP_NAME);
  if (!existing || !cachedAuth) return;
  await signOut(cachedAuth);
}
