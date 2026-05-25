import Link from "next/link";
import styles from "./Footer.module.css";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <Link href="/terms" className={styles.link}>
        תנאי שימוש
      </Link>
      <span className={styles.text}>שירות לקוחות: 054-5779917</span>
      <Link href="/blog" className={styles.link}>
        בלוג
      </Link>
    </footer>
  );
}
