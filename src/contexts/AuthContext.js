"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { subscribeToAuthState, signInWithGoogle as authSignInWithGoogle, signOut as authSignOut } from "@/lib/auth";
import FirstLoginPopup from "@/components/FirstLoginPopup";

const AuthContext = createContext({
  user: null,
  loading: true,
  signInWithGoogle: async () => {},
  signOut: async () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showFirstLoginPopup, setShowFirstLoginPopup] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToAuthState((u) => {
      setUser(u);
      if (!u) setShowFirstLoginPopup(false);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) return;

    let cancelled = false;
    (async () => {
      try {
        const idToken = await user.getIdToken();
        if (cancelled) return;
        const res = await fetch("/api/users/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            idToken,
            uid: user.uid,
            email: user.email ?? null,
            displayName: user.displayName ?? null,
            photoURL: user.photoURL ?? null,
          }),
        });
        if (!res.ok && !cancelled) {
          console.error("User sync failed:", await res.text());
        }

        const popupRes = await fetch("/api/users/first-login-popup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            idToken,
            uid: user.uid,
          }),
        });
        if (!popupRes.ok || cancelled) return;
        const popupData = await popupRes.json();
        if (!cancelled && popupData?.show) {
          setShowFirstLoginPopup(true);
        }
      } catch (err) {
        if (!cancelled) console.error("User sync error:", err);
      }
    })();
    return () => { cancelled = true; };
  }, [user]);

  const signInWithGoogle = async () => {
    setLoading(true);
    try {
      await authSignInWithGoogle();
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    await authSignOut();
  };

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, signOut }}>
      {children}
      <FirstLoginPopup
        open={showFirstLoginPopup}
        onClose={() => setShowFirstLoginPopup(false)}
      />
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
