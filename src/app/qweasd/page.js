import styles from "./page.module.css";
import AdminGate from "./AdminGate";

export const metadata = {
  title: "Admin | FinPlan",
  description: "Admin page",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

export default function AdminPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Admin</h1>
      <AdminGate />
    </div>
  );
}
