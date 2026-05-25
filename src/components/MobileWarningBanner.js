"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import styles from "./MobileWarningBanner.module.css";

const MOBILE_MAX_WIDTH = 768;

export default function MobileWarningBanner() {
  const { user } = useAuth();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < MOBILE_MAX_WIDTH);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  if (!user || !isMobile) return null;

  return (
    <div className={styles.banner} role="status">
      <p className={styles.text}>
        האפליקציה לא מותאמת למובייל. מוזמנים להתחבר ממחשב או טאבלט לחוויית שימוש מיטבית.
      </p>
    </div>
  );
}
