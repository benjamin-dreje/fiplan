import styles from "./page.module.css";

export const metadata = {
  title: "טיפים לניהול כלכלי נכון | FinPlan",
  description: "כתבה על ניהול תקציב והתנהלות כלכלית נכונה",
};

export default function TipsFinancialManagementPage() {
  return (
    <div className={styles.page}>
      <article className={styles.post}>
        <header className={styles.postHeader}>
          <h1 className={styles.postTitle}>טיפים לניהול כלכלי נכון</h1>
          <p className={styles.meta}>עודכן לאחרונה: 2026</p>
        </header>

        <p className={styles.paragraph}>
          ניהול כלכלי נכון מתחיל בהבנה פשוטה: לפני שמשקיעים, חוסכים או מתכננים
          קדימה, צריך להבין מה קורה כאן ועכשיו עם ההכנסות וההוצאות. המטרה היא לא
          לחיות בצמצום קיצוני, אלא ליצור איזון שמאפשר גם שקט נפשי וגם התקדמות
          לטווח ארוך.
        </p>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>1. שיקוף מלא של ההכנסות וההוצאות</h2>
          <p className={styles.paragraph}>
            רכזו במקום אחד את כל מקורות ההכנסה לצד כל ההוצאות הקבועות והמשתנות:
            משכנתא/שכירות, חשבונות, ביטוחים, קניות, בילויים ועוד. שיקוף כזה נותן
            תמונה אמיתית של המצב ומונע החלטות על בסיס תחושה בלבד.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>2. קביעת סדרי עדיפויות</h2>
          <p className={styles.paragraph}>
            לא כל הוצאה זהה בחשיבות שלה. לאחר שרואים את הנתונים, הגדירו מה חיוני,
            מה חשוב ומה אפשר לדחות. גם "הוצאות קטנות" מצטברות לסכומים משמעותיים,
            ולכן חשוב לבחון כל קטגוריה לאורך החודש.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>3. בניית תקציב חודשי ריאלי</h2>
          <p className={styles.paragraph}>
            הגדירו תקציב יעד לכל תחום, כך שסך ההוצאות יהיה נמוך מסך ההכנסות.
            התחילו בקיצוץ מדורג ולא דרמטי, והעדיפו עקביות על פני פתרונות קיצוניים
            שקשה להתמיד בהם.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>4. מעקב ושיפור מתמשך</h2>
          <p className={styles.paragraph}>
            תקציב הוא תהליך מתמשך, לא קובץ חד-פעמי. מומלץ לבצע בדיקה קצרה אחת
            לשבוע וסיכום חודשי: איפה עמדנו ביעדים, מה חרג, ומה צריך לשפר לחודש
            הבא.
          </p>
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>5. חיסכון קבוע לפני הכל</h2>
          <p className={styles.paragraph}>
            הגדירו סכום חיסכון חודשי קבוע (גם אם קטן) מיד כשנכנסת משכורת. כך
            החיסכון הופך להרגל ולא למה שנשאר "אם יישאר בסוף החודש". לאורך זמן,
            זו אחת ההחלטות שמשפיעות הכי הרבה על היציבות הכלכלית.
          </p>
        </section>
      </article>
    </div>
  );
}
