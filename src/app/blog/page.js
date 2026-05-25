import Link from "next/link";
import styles from "./page.module.css";

export const metadata = {
  title: "בלוג | FinPlan",
  description: "בלוג FinPlan",
};

export default function BlogPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>בלוג</h1>
      <p className={styles.subtitle}>כתבות וטיפים לניהול כלכלי נכון.</p>

      <div className={styles.postsList}>
        <article className={styles.postCard}>
          <h2 className={styles.postTitle}>טיפים לניהול כלכלי נכון</h2>
          <p className={styles.meta}>עודכן לאחרונה: 2026</p>
          <p className={styles.excerpt}>
            איך לבנות תקציב משפחתי חכם, לקבוע סדרי עדיפויות, ולעבור ממעקב אקראי
            לניהול כלכלי שוטף שמייצר יציבות לאורך זמן.
          </p>
          <Link href="/blog/tips-financial-management" className={styles.readMore}>
            לקריאת הכתבה
          </Link>
        </article>
      </div>
    </div>
  );
}
