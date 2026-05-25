import styles from "./page.module.css";
import CreditCardsForm from "@/components/CreditCardsForm";

export default function CreditCardsPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>כרטיסי אשראי</h1>
      <p className={styles.subtitle}>הזינו את ההוצאות האחרונות שלכם בכרטיסי האשראי שלכם.</p>
      <div className={styles.container}>
        <CreditCardsForm />
      </div>
    </div>
  );
}
