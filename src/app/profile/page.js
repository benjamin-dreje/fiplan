"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import styles from "./page.module.css";

export default function ProfilePage() {
  const { user } = useAuth();
  const [familyMembersCount, setFamilyMembersCount] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user?.uid) return;
    setLoading(true);
    setMessage("");
    fetch(`/api/users/profile?userId=${encodeURIComponent(user.uid)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.familyMembersCount != null) setFamilyMembersCount(String(data.familyMembersCount));
        if (data.phone != null) setPhone(data.phone);
        if (data.error) setMessage(data.error);
      })
      .catch(() => setMessage("שגיאה בטעינת הפרופיל."))
      .finally(() => setLoading(false));
  }, [user?.uid]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user?.uid) return;
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/users/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.uid,
          familyMembersCount: familyMembersCount === "" ? null : familyMembersCount,
          phone,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "שגיאה בשמירה.");
        return;
      }
      setMessage("הפרופיל נשמר בהצלחה.");
    } catch {
      setMessage("שגיאה בשמירה.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className={styles.page}>
        <h1 className={styles.title}>פרופיל משתמש</h1>
        <p className={styles.subtitle}>יש להתחבר כדי לצפות בפרופיל.</p>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>פרופיל משתמש</h1>
      <div className={styles.card}>
        {user.photoURL && (
          <img
            src={user.photoURL}
            alt=""
            width={72}
            height={72}
            className={styles.avatar}
          />
        )}
        <p className={styles.row}>
          <strong>שם:</strong> {user.displayName || "-"}
        </p>
        <p className={styles.row}>
          <strong>אימייל:</strong> {user.email || "-"}
        </p>

        <form onSubmit={handleSave} className={styles.form}>
          <div className={styles.field}>
            <label htmlFor="family-members" className={styles.label}>
              מספר בני משפחה בבית
            </label>
            <input
              id="family-members"
              type="number"
              min="0"
              max="99"
              step="1"
              value={familyMembersCount}
              onChange={(e) => setFamilyMembersCount(e.target.value)}
              className={styles.input}
              disabled={loading}
            />
          </div>
          <div className={styles.field}>
            <label htmlFor="phone" className={styles.label}>
              טלפון
            </label>
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={styles.input}
              placeholder="050-1234567"
              disabled={loading}
            />
          </div>
          {message && <p className={styles.message}>{message}</p>}
          <button type="submit" className={styles.saveButton} disabled={saving || loading}>
            {saving ? "שומר…" : "שמור"}
          </button>
        </form>
      </div>
    </div>
  );
}
