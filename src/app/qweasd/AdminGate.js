"use client";

import { useState } from "react";
import UsersTable from "./UsersTable";
import styles from "./page.module.css";

const ADMIN_PASSWORD = process.env.NEXT_PUBLIC_ADMIN_PASSWORD;

export default function AdminGate() {
  const [password, setPassword] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = (e) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setUnlocked(true);
      setError("");
      return;
    }
    setError("סיסמה שגויה");
  };

  if (unlocked) {
    return (
      <>
        <div className={styles.card}>
          כאן אפשר להוסיף בהמשך כלי ניהול, דוחות ובקרות מערכת.
        </div>
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>משתמשים רשומים</h2>
          <UsersTable />
        </section>
      </>
    );
  }

  return (
    <form onSubmit={onSubmit} className={styles.card}>
      <label htmlFor="admin-password" className={styles.label}>
        הכנס סיסמה לעמוד ניהול
      </label>
      <input
        id="admin-password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className={styles.input}
        placeholder="סיסמה"
      />
      {error && <p className={styles.error}>{error}</p>}
      <button type="submit" className={styles.button}>
        כניסה
      </button>
    </form>
  );
}
