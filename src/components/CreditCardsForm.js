"use client";

import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { RECOMMENDATION_QUERY_KEY } from "@/lib/queryKeys";
import styles from "./CreditCardsForm.module.css";

function getLastThreeMonths() {
  const formatter = new Intl.DateTimeFormat("he-IL", {
    month: "long",
    year: "numeric",
  });

  const now = new Date();
  const months = [];
  for (let i = 2; i >= 0; i -= 1) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      monthKey: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      monthLabel: formatter.format(d),
      amount: "",
    });
  }
  return months;
}

export default function CreditCardsForm() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const baseMonths = useMemo(() => getLastThreeMonths(), []);
  const [rows, setRows] = useState(baseMonths);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    if (!user?.uid) return;
    let cancelled = false;
    setLoading(true);
    setMessage(null);

    fetch(`/api/credit-cards?userId=${encodeURIComponent(user.uid)}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled || data.error) return;
        const byMonth = new Map((data.items || []).map((item) => [item.monthKey, item]));
        setRows(
          baseMonths.map((m) => ({
            ...m,
            amount: byMonth.get(m.monthKey)?.amount ?? "",
          }))
        );
      })
      .catch(() => {
        if (!cancelled) setMessage("שגיאה בטעינת נתוני כרטיסי האשראי");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.uid, baseMonths]);

  const updateAmount = (index, value) => {
    setRows((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], amount: value };
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user?.uid) return;

    setSaving(true);
    setMessage(null);
    try {
      const payload = rows.map((row) => ({
        monthKey: row.monthKey,
        monthLabel: row.monthLabel,
        amount: row.amount === "" ? 0 : Number(row.amount),
      }));

      const res = await fetch("/api/credit-cards", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.uid, items: payload }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "שגיאה בשמירה");
        return;
      }
      queryClient.invalidateQueries({ queryKey: [RECOMMENDATION_QUERY_KEY] });
      setMessage("הנתונים נשמרו בהצלחה.");
    } catch {
      setMessage("שגיאה בשמירה");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return <p className={styles.hint}>יש להתחבר כדי להזין נתוני כרטיסי אשראי.</p>;
  }

  return (
    <form onSubmit={handleSubmit} className={styles.form}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.th}>חודש</th>
            <th className={styles.th}>סה״כ הוצאות בכרטיסי אשראי (₪)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, index) => (
            <tr key={row.monthKey}>
              <td className={styles.td}>{row.monthLabel}</td>
              <td className={styles.td}>
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  value={row.amount}
                  onChange={(ev) => updateAmount(index, ev.target.value)}
                  className={styles.input}
                  placeholder="0"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {loading && <p className={styles.hint}>טוען נתונים…</p>}
      {message && <p className={styles.message}>{message}</p>}

      <button type="submit" className={styles.submitBtn} disabled={saving}>
        {saving ? "שומר…" : "שמור נתוני אשראי"}
      </button>
    </form>
  );
}
