"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { RECOMMENDATION_QUERY_KEY } from "@/lib/queryKeys";
import { formatCurrency } from "@/lib/utils";
import LoginButton from "@/components/LoginButton";
import handymanAds from "@/data/handyman-ads.json";
import styles from "./page.module.css";

const FALLBACK_RECOMMENDATION =
  "המלצה: עקוב אחר ההוצאות בכרטיסי אשראי ונסה להגדיר יעד חיסכון חודשי קבוע לפני הוצאות לא חיוניות.";

function whatsAppUrl(phone) {
  const digits = String(phone).replace(/\D/g, "");
  const national = digits.startsWith("0") ? digits.slice(1) : digits;
  const international = national.length === 9 ? `972${national}` : national;
  return `https://wa.me/${international}`;
}

function fetchRecommendation(userId) {
  return fetch(`/api/recommendation?userId=${encodeURIComponent(userId)}`)
    .then((res) => res.json())
    .then((data) => data?.recommendation ?? FALLBACK_RECOMMENDATION)
    .catch(() => FALLBACK_RECOMMENDATION);
}

export default function Home() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState({ incomesTotal: 0, expensesTotal: 0, creditCardsAvg: 0, net: 0 });

  useEffect(() => {
    if (!user?.uid) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    const q = encodeURIComponent(user.uid);
    Promise.all([
      fetch(`/api/incomes?userId=${q}`).then((r) => r.json()),
      fetch(`/api/expenses?userId=${q}`).then((r) => r.json()),
      fetch(`/api/credit-cards?userId=${q}`).then((r) => r.json()),
    ])
      .then(([incomesRes, expensesRes, creditCardsRes]) => {
        if (cancelled) return;
        if (incomesRes.error || expensesRes.error || creditCardsRes.error) {
          setError("שגיאה בטעינת הנתונים");
          return;
        }
        const incomesTotal = (incomesRes.incomes || []).reduce(
          (sum, i) => sum + (Number(i.amount) || 0),
          0
        );
        const fixedExpensesTotal = (expensesRes.expenses || []).reduce(
          (sum, e) => sum + (Number(e.amount) || 0),
          0
        );
        const creditCards = creditCardsRes.items || [];
        const creditCardsAvg =
          creditCards.length > 0
            ? creditCards.reduce((sum, c) => sum + (Number(c.amount) || 0), 0) /
            creditCards.length
            : 0;
        const expensesTotal = fixedExpensesTotal + creditCardsAvg;
        setSummary({
          incomesTotal,
          expensesTotal,
          creditCardsAvg,
          net: incomesTotal - expensesTotal,
        });
      })
      .catch(() => {
        if (!cancelled) setError("שגיאה בטעינת הנתונים");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  const {
    data: recommendation = "",
    isLoading: recommendationLoading,
  } = useQuery({
    queryKey: [RECOMMENDATION_QUERY_KEY, user?.uid],
    queryFn: () => fetchRecommendation(user.uid),
    enabled: !!user?.uid,
    staleTime: Number.POSITIVE_INFINITY,
  });

  const expenseRatio = summary.incomesTotal > 0 ? (summary.expensesTotal / summary.incomesTotal) * 100 : null;
  const cashflowIndicator = summary.net < 0 ? { label: "תזרים חודשי: בגירעון", tone: "danger" } : { label: "תזרים חודשי: חיובי", tone: "good" };

  const ratioIndicator =
    expenseRatio === null
      ? { label: "יחס הוצאות: אין מספיק נתונים", tone: "neutral" }
      : expenseRatio > 90
        ? { label: `יחס הוצאות/הכנסות: ${expenseRatio.toFixed(0)}% (גבוה)`, tone: "danger" }
        : expenseRatio > 70
          ? { label: `יחס הוצאות/הכנסות: ${expenseRatio.toFixed(0)}% (בינוני)`, tone: "warn" }
          : { label: `יחס הוצאות/הכנסות: ${expenseRatio.toFixed(0)}% (בריא)`, tone: "good" };

  return (
    <div className={`${styles.page} ${!user ? styles.pageLoggedOut : ""}`}>
      <main className={`${styles.main} ${!user ? styles.mainLoggedOut : ""}`}>
        {!user && (
          <div className={styles.bgVideoContainer}>
            <video className={styles.bgVideo} src="/bg-video.mp4" autoPlay muted loop playsInline aria-hidden />
            <div className={styles.titleContainer}>
              <p>סדר בכסף. שקט בראש.</p>
              <LoginButton />
            </div>
          </div>
        )}

        {user && (
          <div className={styles.mainRow}>
            <section className={styles.rightSection}>
              <div>
                <h1 className={styles.pageTitle}>ניהול כלכלי אישי ומשפחתי</h1>
                <p>הזינו את כל המידע שיש לכם בעמודים השונים. המערכת שלנו תתעדכן אוטמטית ותתן לכם המלצות ליעול.</p>
              </div>
              <div className={styles.rightSectionAds}>
                {handymanAds.map((ad) => (
                  <a
                    key={ad.id}
                    href={whatsAppUrl(ad.phone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.adCard}
                    aria-label={`שלח הודעה לוואטסאפ ל־${ad.name}`}
                  >
                    <h3 className={styles.adName}>{ad.name}</h3>
                    <p className={styles.adDescription}>{ad.description}</p>
                    <p className={styles.adMeta}>
                      <span className={styles.adArea}>{ad.area}</span>
                      <span className={styles.adPhone}>{ad.phone}</span>
                    </p>
                  </a>
                ))}
              </div>
            </section>


            <section className={styles.summary}>
              <h2 className={styles.summaryTitle}>סיכום חודשי משוער</h2>
              {loading ? (
                <p className={styles.summaryHint}>טוען נתונים…</p>
              ) : error ? (
                <p className={styles.summaryError}>{error}</p>
              ) : (
                <>
                  <div className={styles.indicators}>
                    <span
                      className={`${styles.indicator} ${cashflowIndicator.tone === "good"
                        ? styles.indicatorGood
                        : styles.indicatorDanger
                        }`}
                    >
                      {cashflowIndicator.label}
                    </span>
                    <span
                      className={`${styles.indicator} ${ratioIndicator.tone === "good"
                        ? styles.indicatorGood
                        : ratioIndicator.tone === "warn"
                          ? styles.indicatorWarn
                          : ratioIndicator.tone === "danger"
                            ? styles.indicatorDanger
                            : styles.indicatorNeutral
                        }`}
                    >
                      {ratioIndicator.label}
                    </span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span className={styles.summaryLabel}>סה״כ הכנסות:</span>
                    <span className={styles.summaryValue}>
                      {formatCurrency(summary.incomesTotal)}
                    </span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span className={styles.summaryLabel}>סה״כ הוצאות (כולל ממוצע אשראי):</span>
                    <span className={styles.summaryValue}>
                      {formatCurrency(summary.expensesTotal)}
                    </span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span className={styles.summaryLabel}>ממוצע חודשי בכרטיסי אשראי:</span>
                    <span className={styles.summaryValue}>
                      {formatCurrency(summary.creditCardsAvg)}
                    </span>
                  </div>
                  <div className={styles.summaryRow}>
                    <span className={styles.summaryLabel}>
                      תחזית לסוף החודש:
                    </span>
                    <span
                      className={`${styles.summaryValue} ${summary.net < 0 ? styles.summaryNegative : styles.summaryPositive
                        }`}
                    >
                      {formatCurrency(summary.net)}
                    </span>
                  </div>
                  <div className={styles.recommendationBox}>
                    <h2 className={styles.recommendationTitle}>המלצה אישית</h2>
                    <p className={styles.recommendationText}>
                      {recommendationLoading
                        ? "מחשב המלצה…"
                        : recommendation ||
                        "אין עדיין מספיק מידע. הזן נתונים נוספים לקבלת המלצה מדויקת יותר."}
                    </p>
                  </div>
                </>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
