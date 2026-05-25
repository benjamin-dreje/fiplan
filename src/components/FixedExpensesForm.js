"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { RECOMMENDATION_QUERY_KEY } from "@/lib/queryKeys";
import styles from "./FixedExpensesForm.module.css";

const EXPENSES_QUERY_KEY = "expenses";

const EXPENSE_TYPES = [
  { value: "", label: "בחר סוג" },
  { value: "משכנתא", label: "משכנתא" },
  { value: "חשבונות", label: "חשבונות" },
  { value: "ביטוח", label: "ביטוח" },
  { value: "תחזוקה", label: "תחזוקה" },
  { value: "אחר", label: "אחר" },
];

const emptyRow = () => ({ name: "", amount: "", expenseType: "" });

function fetchExpenses(userId) {
  return fetch(`/api/expenses?userId=${encodeURIComponent(userId)}`)
    .then((res) => res.json())
    .then((data) => {
      if (data.error) throw new Error(data.error);
      return data.expenses ?? [];
    });
}

export default function FixedExpensesForm() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [rows, setRows] = useState([emptyRow()]);
  const [editingId, setEditingId] = useState(null);
  const [editValues, setEditValues] = useState({ name: "", amount: "", expenseType: "" });
  const [message, setMessage] = useState(null);

  const { data: saved = [], isLoading, error } = useQuery({
    queryKey: [EXPENSES_QUERY_KEY, user?.uid],
    queryFn: () => fetchExpenses(user.uid),
    enabled: !!user?.uid,
  });

  const addRow = () => setRows((r) => [...r, emptyRow()]);

  const updateRow = (index, field, value) => {
    setRows((r) => {
      const next = [...r];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const deleteMutation = useMutation({
    mutationFn: (expenseId) =>
      fetch(`/api/expenses/${expenseId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.uid }),
      }).then((res) => res.json()),
    onSuccess: (data, expenseId) => {
      if (data.error) {
        setMessage(data.error || "שגיאה במחיקה");
        return;
      }
      queryClient.setQueryData([EXPENSES_QUERY_KEY, user.uid], (prev) =>
        (prev ?? []).filter((e) => (e._id?.toString?.() ?? e._id) !== expenseId)
      );
      setMessage("ההוצאה נמחקה.");
      queryClient.invalidateQueries({ queryKey: [RECOMMENDATION_QUERY_KEY] });
    },
    onError: () => setMessage("שגיאה במחיקה"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) =>
      fetch(`/api/expenses/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.uid, ...payload }),
      }).then((res) => res.json()),
    onSuccess: (data, { id, payload }) => {
      if (data.error) {
        setMessage(data.error || "שגיאה בעדכון");
        return;
      }
      queryClient.setQueryData([EXPENSES_QUERY_KEY, user.uid], (prev) =>
        (prev ?? []).map((e) =>
          (e._id?.toString?.() ?? e._id) === id
            ? { ...e, ...payload }
            : e
        )
      );
      setEditingId(null);
      setMessage("ההוצאה עודכנה.");
      queryClient.invalidateQueries({ queryKey: [RECOMMENDATION_QUERY_KEY] });
    },
    onError: () => setMessage("שגיאה בעדכון"),
  });

  const addMutation = useMutation({
    mutationFn: (toSend) =>
      fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.uid, expenses: toSend }),
      }).then((res) => res.json()),
    onSuccess: (data, toSend) => {
      if (data.error) {
        setMessage(data.error || "שגיאה בשמירה");
        return;
      }
      const newItems = toSend.map((e, i) => ({
        _id: data.ids?.[i],
        ...e,
        createdAt: new Date(),
      }));
      queryClient.setQueryData([EXPENSES_QUERY_KEY, user.uid], (prev) => [
        ...newItems,
        ...(prev ?? []),
      ]);
      setMessage(`נשמרו ${data.inserted} הוצאות.`);
      setRows([emptyRow()]);
      queryClient.invalidateQueries({ queryKey: [RECOMMENDATION_QUERY_KEY] });
    },
    onError: () => setMessage("שגיאה בשמירה"),
  });

  const startEdit = (expense) => {
    const id = expense._id?.toString?.() ?? expense._id;
    setEditingId(id);
    setEditValues({
      name: expense.name ?? "",
      amount: expense.amount ?? "",
      expenseType: expense.expenseType ?? "",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const updateEditField = (field, value) => {
    setEditValues((prev) => ({ ...prev, [field]: value }));
  };

  const saveEdit = () => {
    if (!user?.uid || !editingId) return;
    setMessage(null);
    const payload = {
      name: String(editValues.name).trim(),
      amount: editValues.amount === "" ? 0 : Number(editValues.amount),
      expenseType: String(editValues.expenseType).trim(),
    };
    updateMutation.mutate({ id: editingId, payload });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!user?.uid) return;
    const toSend = rows
      .map((row) => ({
        name: String(row.name).trim(),
        amount: row.amount === "" ? 0 : Number(row.amount),
        expenseType: String(row.expenseType).trim(),
      }))
      .filter((row) => row.name || row.amount || row.expenseType);

    if (toSend.length === 0) {
      setMessage("יש למלא לפחות שורת הוצאה אחת.");
      return;
    }
    setMessage(null);
    addMutation.mutate(toSend);
  };

  const handleDeleteExpense = (expenseId) => {
    if (!user?.uid || !expenseId) return;
    setMessage(null);
    deleteMutation.mutate(expenseId);
  };

  if (!user) {
    return (
      <p className={styles.hint}>יש להתחבר כדי לנהל הוצאות קבועות.</p>
    );
  }

  return (
    <div className={styles.wrapper}>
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
                <th className={styles.th}>שם ההוצאה</th>
                <th className={styles.th}>סכום (₪)</th>
                <th className={styles.th}>סוג הוצאה</th>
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
                      placeholder="שם ההוצאה"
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
                      value={row.expenseType}
                      onChange={(e) => updateRow(index, "expenseType", e.target.value)}
                      className={styles.select}
                      dir="rtl"
                    >
                      {EXPENSE_TYPES.map((opt) => (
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

        <button type="submit" className={styles.submitBtn} disabled={addMutation.isPending}>
          {addMutation.isPending ? "שומר…" : "שמור הוצאות"}
        </button>
      </form>

      {error && <p className={styles.hint}>שגיאה בטעינת הנתונים.</p>}
      {isLoading ? (
        <p className={styles.hint}>טוען…</p>
      ) : saved.length > 0 ? (
        <section className={styles.saved}>
          <h2 className={styles.savedTitle}>הוצאות שמורות</h2>
          <ul className={styles.savedList}>
            {saved.map((e) => {
              const id = e._id?.toString?.() ?? e._id;
              const isEditing = editingId === id;
              return (
                <li key={id || e.name + e.amount} className={styles.savedItem}>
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
                          value={editValues.expenseType}
                          onChange={(ev) => updateEditField("expenseType", ev.target.value)}
                          className={styles.editSelect}
                          dir="rtl"
                        >
                          {EXPENSE_TYPES.map((opt) => (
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
                          disabled={updateMutation.isPending}
                        >
                          {updateMutation.isPending ? "שומר..." : "שמור"}
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className={styles.cancelEditBtn}
                          disabled={updateMutation.isPending}
                        >
                          ביטול
                        </button>
                      </span>
                    </>
                  ) : (
                    <>
                      <span className={styles.savedName}>{e.name}</span>
                      <span className={styles.savedAmount}>
                        {Number(e.amount).toLocaleString("he-IL")} ₪
                      </span>
                      <span className={styles.savedType}>{e.expenseType}</span>
                      <span className={styles.savedActions}>
                        <button
                          type="button"
                          className={styles.editBtn}
                          onClick={() => startEdit(e)}
                          aria-label="ערוך הוצאה"
                        >
                          ערוך
                        </button>
                        <button
                          type="button"
                          className={styles.deleteBtn}
                          onClick={() => handleDeleteExpense(id)}
                          disabled={deleteMutation.isPending && deleteMutation.variables === id}
                          aria-label="מחק הוצאה"
                        >
                          {deleteMutation.isPending && deleteMutation.variables === id ? "מוחק..." : "מחק"}
                        </button>
                      </span>
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
