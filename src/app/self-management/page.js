import styles from "./page.module.css";
import ActionItemsForm from "./ActionItemsForm";
import SchedulePanel from "./SchedulePanel";

export const metadata = {
  title: "ניהול עצמי | FinPlan",
  description: "ניהול עצמי ב-FinPlan",
};

export default function SelfManagementPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>ניהול עצמי</h1>
      <p className={styles.subtitle}>רשמו כאן הכל! מחשבות שיש לכם בראש, תזכורות מבן/בת הזוג, דברים שצריך לעשות וכו׳...</p>
      <div className={styles.twoCol}>
        <div className={styles.sideRight}>
          <div className={styles.container}>
            <ActionItemsForm />
          </div>
        </div>
        <div className={styles.sideLeft}>
          <SchedulePanel />
        </div>
      </div>
    </div>
  );
}
