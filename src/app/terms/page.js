import styles from "./page.module.css";

export const metadata = {
  title: "תנאי שימוש | FinPlan",
  description: "תנאי השימוש של FinPlan",
};

export default function TermsPage() {
  return (
    <div className={styles.page}>
      <h1 className={styles.title}>תנאי שימוש</h1>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>1. אופי השירות</h2>
        <p className={styles.paragraph}>
          האתר והכלים שבו נועדו למטרות מידע והמלצה בלבד. התוכן המוצג באתר אינו מהווה ייעוץ פיננסי, משפטי או מקצועי מכל סוג, ואין לראות בו תחליף לייעוץ אישי המתאים לצרכים שלך.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>2. אחריות</h2>
        <p className={styles.paragraph}>
          אנו איננו אחראים לכל נזק, הפסד או תוצאה הנובעים משימוש באתר או מהסתמכות על המידע, ההמלצות או החישובים המוצגים בו. השימוש באתר הוא על אחריותך הבלעדית.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>3. אי־אחריות לתוצאות</h2>
        <p className={styles.paragraph}>
          כל החלטה פיננסית שתקבל על סמך האתר היא על אחריותך בלבד. אנו לא נושאים באחריות לכל החלטה, פעולה או מחדל שנעשו בעקבות השימוש בשירות, לרבות טעויות בחישובים או בנתונים המוזנים או המוצגים.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>4. המלצות כלליות</h2>
        <p className={styles.paragraph}>
          ההמלצות והתוכן באתר הם כלליים בלבד ואינם מותאמים למצבו האישי של כל משתמש. לצורך תכנון פיננסי מלא ומדויק יש לפנות ליועץ או לרואה חשבון מוסמך.
        </p>
      </section>

      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>5. שינויים</h2>
        <p className={styles.paragraph}>
          אנו שומרים לעצמנו את הזכות לעדכן את תנאי השימוש ואת תוכן האתר בכל עת, ללא הודעה מוקדמת. המשך השימוש באתר לאחר שינויים מהווה הסכמה לתנאים המעודכנים.
        </p>
      </section>
    </div>
  );
}
