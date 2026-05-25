"use client";

import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import styles from "./page.module.css";

const ACTION_ITEMS_QUERY_KEY = "actionItems";

function fetchActionItems(userId) {
  return fetch(`/api/action-items?userId=${encodeURIComponent(userId)}`)
    .then((res) => res.json())
    .then((data) => {
      if (data.error) throw new Error(data.error);
      return data.actionItems ?? [];
    });
}

export default function ActionItemsForm() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const inputRef = useRef(null);
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");

  const {
    data: items = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: [ACTION_ITEMS_QUERY_KEY, user?.uid],
    queryFn: () => fetchActionItems(user.uid),
    enabled: !!user?.uid,
  });

  const addMutation = useMutation({
    mutationFn: (trimmed) =>
      fetch("/api/action-items", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.uid, text: trimmed }),
      }).then((res) => res.json()),
    onSuccess: (data) => {
      if (data.error) {
        setMessage(data.error || "שגיאה בשמירה.");
        return;
      }
      queryClient.setQueryData([ACTION_ITEMS_QUERY_KEY, user.uid], (prev) => [
        data.actionItem,
        ...(prev ?? []),
      ]);
      setText("");
      setMessage("נוסף בהצלחה.");
      setTimeout(() => inputRef.current?.focus(), 0);
    },
    onError: () => setMessage("שגיאה בשמירה."),
  });

  const deleteMutation = useMutation({
    mutationFn: ({ id }) =>
      fetch(
        `/api/action-items?id=${encodeURIComponent(id)}&userId=${encodeURIComponent(user.uid)}`,
        { method: "DELETE" }
      ).then((res) => res.json()),
    onSuccess: (data, { id }) => {
      if (data.error) {
        setMessage(data.error || "שגיאה במחיקה.");
        return;
      }
      queryClient.setQueryData([ACTION_ITEMS_QUERY_KEY, user.uid], (prev) =>
        (prev ?? []).filter((item) => item._id !== id)
      );
    },
    onError: () => setMessage("שגיאה במחיקה."),
  });

  const onSubmit = (e) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!user?.uid || !trimmed) return;
    setMessage("");
    addMutation.mutate(trimmed);
  };

  const onDelete = (id) => {
    if (!user?.uid || !id) return;
    setMessage("");
    deleteMutation.mutate({ id });
  };

  if (!user) {
    return (
      <p className={styles.subtitle}>יש להתחבר כדי לנהל פריטי פעולה.</p>
    );
  }

  return (
    <>
      <form onSubmit={onSubmit} className={styles.form}>
        <input
          ref={inputRef}
          type="text"
          className={styles.input}
          placeholder="הוסף פריט פעולה..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={addMutation.isPending}
          aria-label="פריט פעולה"
        />
        <button
          type="submit"
          className={styles.submitButton}
          disabled={addMutation.isPending || !text.trim()}
        >
          {addMutation.isPending ? "שומר..." : "הוסף"}
        </button>
      </form>
      {message && <p className={styles.message}>{message}</p>}
      {error && (
        <p className={styles.message}>שגיאה בטעינת פריטי הפעולה.</p>
      )}
      {isLoading ? (
        <p className={styles.subtitle}>טוען...</p>
      ) : (
        <ul className={styles.list} aria-label="פריטי פעולה">
          {items.length === 0 ? (
            <li className={styles.listEmpty}>אין עדיין פריטי פעולה.</li>
          ) : (
            items.map((item) => (
              <li key={item._id} className={styles.listItem}>
                <span className={styles.listItemText}>{item.text}</span>
                <button
                  type="button"
                  className={styles.deleteButton}
                  onClick={() => onDelete(item._id)}
                  disabled={deleteMutation.isPending && deleteMutation.variables?.id === item._id}
                  aria-label={`מחק ${item.text}`}
                >
                  {deleteMutation.isPending && deleteMutation.variables?.id === item._id ? "..." : "×"}
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </>
  );
}
