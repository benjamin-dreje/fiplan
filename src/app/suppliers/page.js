import styles from "./page.module.css";
import SuppliersForm from "./SuppliersForm";

export const metadata = {
  title: "ספקים | FinPlan",
  description: "ניהול ספקים ב-FinPlan",
};

export default function SuppliersPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>ספקים</h1>
      <p className={styles.subtitle}>כאן תוכלו לנהל ספקים.</p>
      <div className={styles.container}>
        <SuppliersForm />
      </div>
    </div>
  );
}
