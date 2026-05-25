"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import styles from "./LoginButton.module.css";

export default function LoginButton() {
  const { user, loading, signInWithGoogle, signOut } = useAuth();

  if (loading) {
    return (
      <div className={styles.wrapper}>
        <span className={styles.loading}>בודק התחברות…</span>
      </div>
    );
  }

  if (user) {
    return (
      <div className={styles.wrapper}>
        <Link href="/profile" className={styles.profileLink} aria-label="מעבר לפרופיל המשתמש">
          {user.photoURL && (
            <img
              src={user.photoURL}
              alt=""
              width={32}
              height={32}
              className={styles.avatar}
            />
          )}
          <span className={styles.user}>
            <strong>{user.displayName || user.email}</strong>
          </span>
        </Link>
        <button type="button" onClick={signOut} className={styles.buttonSecondary}>
          התנתק
        </button>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <button
        type="button"
        onClick={signInWithGoogle}
        className={styles.buttonPrimary}
        aria-label="התחבר עם גוגל"
      >
        <GoogleIcon className={styles.icon} />
        התחברות עם Google
      </button>
    </div>
  );
}

function GoogleIcon({ className }) {
  return (
    <svg className={className} width="20" height="20" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="currentColor"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="currentColor"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="currentColor"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}
