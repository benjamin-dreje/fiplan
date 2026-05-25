"use client";

import { useQuery } from "@tanstack/react-query";
import styles from "./page.module.css";

const ADMIN_USERS_QUERY_KEY = "adminUsers";

function fetchUsers() {
  return fetch("/api/admin/users")
    .then((res) => res.json())
    .then((data) => {
      if (data.error) throw new Error(data.error);
      return data.users ?? [];
    });
}

export default function UsersTable() {
  const { data: users = [], isLoading, error } = useQuery({
    queryKey: [ADMIN_USERS_QUERY_KEY],
    queryFn: fetchUsers,
    staleTime: 60 * 1000,
  });

  if (isLoading) {
    return <p className={styles.tableHint}>טוען משתמשים…</p>;
  }

  if (error) {
    return <p className={styles.tableError}>שגיאה בטעינת המשתמשים.</p>;
  }

  if (users.length === 0) {
    return <p className={styles.tableHint}>אין משתמשים רשומים.</p>;
  }

  return (
    <div className={styles.tableWrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th className={styles.th}>אימייל</th>
            <th className={styles.th}>שם</th>
            <th className={styles.th}>טלפון</th>
            <th className={styles.th}>בני משפחה</th>
            <th className={styles.th}>נרשם</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td className={styles.td}>{u.email}</td>
              <td className={styles.td}>{u.displayName}</td>
              <td className={styles.td}>{u.phone || "—"}</td>
              <td className={styles.td}>
                {u.familyMembersCount != null ? u.familyMembersCount : "—"}
              </td>
              <td className={styles.td}>
                {u.createdAt
                  ? new Date(u.createdAt).toLocaleDateString("he-IL", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })
                  : "—"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
