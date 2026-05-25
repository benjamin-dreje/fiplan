"use client";

import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { RECOMMENDATION_QUERY_KEY } from "@/lib/queryKeys";
import styles from "./IncomesSection.module.css";

const INCOME_TYPES = [
  { value: "", label: "בחר סוג" },
  { value: "משכורת", label: "משכורת" },
  { value: "עצמאי", label: "עצמאי" },
  { value: "השקעות", label: "השקעות" },
  { value: "הכנסה פאסיבית", label: "הכנסה פאסיבית" },
  { value: "אחר", label: "אחר" },
];

const emptyRow = () => ({ name: "", amount: "", incomeType: "" });

export default function IncomesSection() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [rows, setRows] = useState([emptyRow()]);
  const [saved, setSaved] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({ name: "", amount: "", incomeType: "" });

  useEffect(() => {
    if (!user?.uid) return;
    setLoading(true);
    fetch(`/api/incomes?userId=${encodeURIComponent(user.uid)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.incomes?.length) setSaved(data.incomes);
      })
      .catch(() => setMessage("שגיאה בטעינת הנתונים"))
      .finally(() => setLoading(false));
  }, [user?.uid]);

  const addRow = () => setRows((r) => [...r, emptyRow()]);

  const removeRow = (index) => {
    if (rows.length <= 1) return;
    setRows((r) => r.filter((_, i) => i !== index));
  };

  const updateRow = (index, field, value) => {
    setRows((r) => {
      const next = [...r];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user?.uid) return;
    const toSend = rows
      .map((row) => ({
        name: String(row.name).trim(),
        amount: row.amount === "" ? 0 : Number(row.amount),
        incomeType: String(row.incomeType).trim(),
      }))
      .filter((row) => row.name || row.amount || row.incomeType);

    if (toSend.length === 0) {
      setMessage("יש למלא לפחות שורת הכנסה אחת.");
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/incomes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.uid, incomes: toSend }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "שגיאה בשמירה");
        return;
      }
      setMessage(`נשמרו ${data.inserted} הכנסות.`);
      queryClient.invalidateQueries({ queryKey: [RECOMMENDATION_QUERY_KEY] });
      setRows([emptyRow()]);
      setSaved((prev) => [
        ...toSend.map((e, i) => ({
          _id: data.ids?.[i],
          ...e,
          createdAt: new Date(),
        })),
        ...prev,
      ]);
    } catch {
      setMessage("שגיאה בשמירה");
    } finally {
      setSaving(false);
    }
  };

  const startEdit = (e) => {
    setEditingId(e._id);
    setEditValues({
      name: e.name ?? "",
      amount: e.amount ?? "",
      incomeType: e.incomeType ?? "",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const updateEditField = (field, value) => {
    setEditValues((prev) => ({ ...prev, [field]: value }));
  };

  const saveEdit = async () => {
    if (!user?.uid || !editingId) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/incomes/${editingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.uid,
          name: String(editValues.name).trim(),
          amount: editValues.amount === "" ? 0 : Number(editValues.amount),
          incomeType: String(editValues.incomeType).trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "שגיאה בעדכון");
        return;
      }
      setSaved((prev) =>
        prev.map((i) => (i._id === editingId ? { ...i, ...data.income } : i))
      );
      queryClient.invalidateQueries({ queryKey: [RECOMMENDATION_QUERY_KEY] });
      setEditingId(null);
      setMessage("ההכנסה עודכנה.");
    } catch {
      setMessage("שגיאה בעדכון");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <p className={styles.hint}>יש להתחבר כדי לנהל הכנסות.</p>
    );
  }

  return (
    <section className={styles.section} aria-labelledby="incomes-heading">
      <h2 id="incomes-heading" className={styles.sectionTitle}>הכנסות</h2>

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.toolbar}>
          <button type="button" onClick={addRow} className={styles.addBtn}>
            + הוסף שורה
          </button>
        </div>

        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th className={styles.th}>שם ההכנסה</th>
                <th className={styles.th}>סכום (₪)</th>
                <th className={styles.th}>סוג הכנסה</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index}>
                  <td className={styles.td}>
                    <input
                      type="text"
                      value={row.name}
                      onChange={(e) => updateRow(index, "name", e.target.value)}
                      placeholder="שם ההכנסה"
                      className={styles.input}
                      dir="rtl"
                    />
                  </td>
                  <td className={styles.td}>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={row.amount}
                      onChange={(e) => updateRow(index, "amount", e.target.value)}
                      placeholder="0"
                      className={styles.input}
                    />
                  </td>
                  <td className={styles.td}>
                    <select
                      value={row.incomeType}
                      onChange={(e) => updateRow(index, "incomeType", e.target.value)}
                      className={styles.select}
                      dir="rtl"
                    >
                      {INCOME_TYPES.map((opt) => (
                        <option key={opt.value || "empty"} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {message && <p className={styles.message}>{message}</p>}

        <button type="submit" className={styles.submitBtn} disabled={saving}>
          {saving ? "שומר…" : "שמור הכנסות"}
        </button>
      </form>

      {loading ? (
        <p className={styles.hint}>טוען…</p>
      ) : saved.length > 0 ? (
        <div className={styles.saved}>
          <h3 className={styles.savedTitle}>הכנסות שמורות</h3>
          <ul className={styles.savedList}>
            {saved.map((e) => {
              const id = e._id?.toString?.() ?? e._id;
              const isEditing = editingId === id;
              return (
                <li key={id} className={styles.savedItem}>
                  {isEditing ? (
                    <>
                      <span className={styles.savedCell}>
                        <input
                          type="text"
                          value={editValues.name}
                          onChange={(ev) => updateEditField("name", ev.target.value)}
                          className={styles.editInput}
                          dir="rtl"
                        />
                      </span>
                      <span className={styles.savedCell}>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={editValues.amount}
                          onChange={(ev) => updateEditField("amount", ev.target.value)}
                          className={styles.editInput}
                        />
                      </span>
                      <span className={styles.savedCell}>
                        <select
                          value={editValues.incomeType}
                          onChange={(ev) => updateEditField("incomeType", ev.target.value)}
                          className={styles.editSelect}
                          dir="rtl"
                        >
                          {INCOME_TYPES.map((opt) => (
                            <option key={opt.value || "empty"} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </span>
                      <span className={styles.savedActions}>
                        <button
                          type="button"
                          onClick={saveEdit}
                          className={styles.saveEditBtn}
                          disabled={saving}
                        >
                          {saving ? "שומר…" : "שמור"}
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className={styles.cancelEditBtn}
                          disabled={saving}
                        >
                          ביטול
                        </button>
                      </span>
                    </>
                  ) : (
                    <>
                      <span className={styles.savedName}>{e.name}</span>
                      <span className={styles.savedAmount}>{Number(e.amount).toLocaleString("he-IL")} ₪</span>
                      <span className={styles.savedType}>{e.incomeType}</span>
                      <span className={styles.savedActions}>
                        <button
                          type="button"
                          onClick={() => startEdit(e)}
                          className={styles.editBtn}
                          aria-label="ערוך"
                        >
                          ערוך
                        </button>
                      </span>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
