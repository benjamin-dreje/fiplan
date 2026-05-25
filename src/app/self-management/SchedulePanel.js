"use client";

import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import styles from "./page.module.css";

export default function SchedulePanel() {
  const { user } = useAuth();
  const [schedule, setSchedule] = useState("");
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleCreateSchedule = async () => {
    if (!user?.uid) return;
    setLoading(true);
    setError("");
    setSchedule("");
    setReason("");
    try {
      const res = await fetch("/api/action-items/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.uid }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "שגיאה בבקשה.");
        return;
      }
      setSchedule(data.schedule ?? "");
      setReason(data.reason ?? "");
    } catch {
      setError("שגיאה בתקשורת. נסה שוב.");
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <p className={styles.scheduleHint}>יש להתחבר כדי ליצור לוח זמנים.</p>
    );
  }

  return (
    <div className={styles.schedulePanel}>
      <button
        type="button"
        className={styles.scheduleButton}
        onClick={handleCreateSchedule}
        disabled={loading}
      >
        {loading ? "יוצר לוח זמנים…" : "צור לוח זמנים"}
      </button>
      {error && <p className={styles.scheduleError}>{error}</p>}
      {schedule && (
        <>
          <div className={styles.scheduleResult} dir="rtl">
            {schedule}
          </div>
          {reason && (
            <div className={styles.scheduleReason} dir="rtl">
              <strong>הסיבה:</strong> {reason}
            </div>
          )}
        </>
      )}
    </div>
  );
}
