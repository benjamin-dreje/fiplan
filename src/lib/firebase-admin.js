import admin from "firebase-admin";

function getAdminApp() {
  if (admin.apps.length > 0) return admin.app();

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (!projectId || !clientEmail || !privateKey) return null;

  const privateKeyParsed = privateKey.replace(/\\n/g, "\n");

  return admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      clientEmail,
      privateKey: privateKeyParsed,
    }),
  });
}

/**
 * Verify Firebase ID token. Returns decoded claims or null if Firebase Admin
 * is not configured (missing env vars).
 */
export async function verifyIdToken(idToken) {
  const app = getAdminApp();
  if (!app) return null;
  const decoded = await app.auth().verifyIdToken(idToken);
  return decoded;
}
