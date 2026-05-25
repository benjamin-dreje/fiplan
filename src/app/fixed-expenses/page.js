import styles from "./page.module.css";
import FixedExpensesForm from "@/components/FixedExpensesForm";

export default function FixedExpensesPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>הוצאות קבועות</h1>
      <p className={styles.subtitle}>הוסף הוצאות קבועות ושמור אותן.</p>
      <FixedExpensesForm />
    </div>
  );
}
