"use client";

import styles from "./FirstLoginPopup.module.css";

export default function FirstLoginPopup({ open, onClose }) {
  if (!open) return null;

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true" aria-labelledby="first-login-title">
      <div className={styles.card}>
        <h2 id="first-login-title" className={styles.title}>
          אנחנו הולכים לשאול אותך עכשיו המון שאלות...
        </h2>
        <p className={styles.body}>סתם, לא באמת...</p>
        <p className={styles.body}>
          פשוט הזינו את הנתונים שיש לכם ואנחנו כבר נעשה את ההתאמות.
        </p>
        <button type="button" onClick={onClose} className={styles.button}>
          הבנתי
        </button>
      </div>
    </div>
  );
}
