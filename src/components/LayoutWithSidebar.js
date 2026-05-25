"use client";

import { useAuth } from "@/contexts/AuthContext";
import Sidebar from "@/components/Sidebar";
import styles from "./LayoutWithSidebar.module.css";

export default function LayoutWithSidebar({ children }) {
  const { user } = useAuth();

  if (!user) {
    return <div className={styles.mainOnly}>{children}</div>;
  }

  return (
    <div className={styles.wrapper}>
      <Sidebar />
      <main className={styles.main}>{children}</main>
    </div>
  );
}
