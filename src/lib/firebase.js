import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";

function getFirebaseConfig() {
  return {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
}

function hasValidConfig(config) {
  return (
    !!config.apiKey &&
    !!config.authDomain &&
    !!config.projectId &&
    !!config.appId
  );
}

export function getFirebaseApp() {
  // Never initialize Firebase Auth on the server.
  if (typeof window === "undefined") return null;
  const config = getFirebaseConfig();
  if (!hasValidConfig(config)) return null;
  return getApps().length ? getApps()[0] : initializeApp(config);
}

export function getFirebaseAuth() {
  try {
    const app = getFirebaseApp();
    if (!app) return null;
    return getAuth(app);
  } catch (err) {
    console.error("Firebase auth init error:", err);
    return null;
  }
}
