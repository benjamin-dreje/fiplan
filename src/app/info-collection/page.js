import styles from "./page.module.css";
import IncomesSection from "@/components/IncomesSection";

export default function InfoCollectionPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>איסוף מידע</h1>

      <div className={styles.container}>
        <IncomesSection />
      </div>

    </div>
  );
}
