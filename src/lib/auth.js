"use client";

import {
  signInWithPopup,
  signOut as firebaseSignOut,
  GoogleAuthProvider,
  onAuthStateChanged,
} from "firebase/auth";
import { getFirebaseAuth } from "./firebase";

/**
 * Sign in with Google. Opens the Google OAuth popup.
 * @returns Promise resolving to the user credential, or rejects on error.
 */
export async function signInWithGoogle() {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error("Firebase is not configured");
  const provider = new GoogleAuthProvider();
  return signInWithPopup(auth, provider);
}

/**
 * Sign out the current user.
 */
export async function signOut() {
  const auth = getFirebaseAuth();
  if (!auth) throw new Error("Firebase is not configured");
  return firebaseSignOut(auth);
}

/**
 * Subscribe to auth state changes (e.g. login/logout).
 * @param {(user: import("firebase/auth").User | null) => void} callback
 * @returns Unsubscribe function.
 */
export function subscribeToAuthState(callback) {
  const auth = getFirebaseAuth();
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}
