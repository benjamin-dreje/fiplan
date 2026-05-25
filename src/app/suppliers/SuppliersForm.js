"use client";

import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/contexts/AuthContext";
import { RECOMMENDATION_QUERY_KEY } from "@/lib/queryKeys";
import styles from "./page.module.css";

const ELECTRICITY_OPTIONS = ["חברת החשמל לישראל", "אלקטרה פאוור", "פרטנר", "סלקום", "בזק"];
const TV_OPTIONS = ["HOT", "yes", "סלקום", "פרטנר", "FreeTV"];
const WATER_OPTIONS = ["תמי 4", "נביעות", "מי עדן", "עין גדי", "עין גדי פלוס", "מי עין גדי", "שטראוס מים"];
const WATER_HEATING_OPTIONS = ["גז","דוד", "חשמל"];
const INTERNET_OPTIONS = ["בזק", "HOT", "פרטנר", "סלקום", "בזק בינלאומי", "018 אקספון", "019 מובייל", "טריפל סי", "אינטרנט רימון"];
const PHONE_OPTIONS = ["פלאפון", "סלקום", "פרטנר", "HOT Mobile", "גולן טלקום", "רמי לוי תקשורת", "019 מובייל", "018 אקספון", "הלו 015"];
const GAS_OPTIONS = ["דלק", "פזגז", "אמישראגז"];

export default function SuppliersForm() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [electricitySupplier, setElectricitySupplier] = useState("");
  const [tvSupplier, setTvSupplier] = useState("");
  const [waterSupplier, setWaterSupplier] = useState("");
  const [waterHeatingSupplier, setWaterHeatingSupplier] = useState("");
  const [internetSupplier, setInternetSupplier] = useState("");
  const [phoneSupplier, setPhoneSupplier] = useState("");
  const [gasSupplier, setGasSupplier] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user?.uid) return;
    let cancelled = false;
    setLoading(true);
    setMessage("");

    fetch(`/api/suppliers?userId=${encodeURIComponent(user.uid)}`)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled || data.error || !data.supplierSettings) return;
        setElectricitySupplier(data.supplierSettings.electricitySupplier || "");
        setTvSupplier(data.supplierSettings.tvSupplier || "");
        setWaterSupplier(data.supplierSettings.waterSupplier || "");
        setWaterHeatingSupplier(data.supplierSettings.waterHeatingSupplier || "");
        setInternetSupplier(data.supplierSettings.internetSupplier || "");
        setPhoneSupplier(data.supplierSettings.phoneSupplier || "");
        setGasSupplier(data.supplierSettings.gasSupplier || "");
      })
      .catch(() => {
        if (!cancelled) setMessage("שגיאה בטעינת הספקים השמורים.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user?.uid]);

  const onSave = async () => {
    if (!user?.uid) return;
    setSaving(true);
    setMessage("");
    try {
      const res = await fetch("/api/suppliers", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.uid,
          electricitySupplier,
          tvSupplier,
          waterSupplier,
          waterHeatingSupplier,
          internetSupplier,
          phoneSupplier,
          gasSupplier,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "שגיאה בשמירה.");
        return;
      }
      queryClient.invalidateQueries({ queryKey: [RECOMMENDATION_QUERY_KEY] });
      setMessage("הנתונים נשמרו בהצלחה.");
    } catch {
      setMessage("שגיאה בשמירה.");
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return <p className={styles.subtitle}>יש להתחבר כדי לשמור ספקים.</p>;
  }

  return (
    <>
      <div className={styles.fields}>
        <div className={styles.field}>
          <label htmlFor="electricity-supplier" className={styles.label}>
            חשמל
          </label>
          <select
            id="electricity-supplier"
            className={styles.select}
            value={electricitySupplier}
            onChange={(e) => setElectricitySupplier(e.target.value)}
          >
            <option value="">בחר ספק חשמל</option>
            {ELECTRICITY_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="tv-supplier" className={styles.label}>
            טלויזיה
          </label>
          <select
            id="tv-supplier"
            className={styles.select}
            value={tvSupplier}
            onChange={(e) => setTvSupplier(e.target.value)}
          >
            <option value="">בחר ספק טלויזיה</option>
            {TV_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="water-supplier" className={styles.label}>
            מים
          </label>
          <select
            id="water-supplier"
            className={styles.select}
            value={waterSupplier}
            onChange={(e) => setWaterSupplier(e.target.value)}
          >
            <option value="">בחר ספק מים</option>
            {WATER_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="water-heating-supplier" className={styles.label}>
            חימום מים
          </label>
          <select
            id="water-heating-supplier"
            className={styles.select}
            value={waterHeatingSupplier}
            onChange={(e) => setWaterHeatingSupplier(e.target.value)}
          >
            <option value="">בחר ספק חימום מים</option>
            {WATER_HEATING_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="internet-supplier" className={styles.label}>
            אינטרנט
          </label>
          <select
            id="internet-supplier"
            className={styles.select}
            value={internetSupplier}
            onChange={(e) => setInternetSupplier(e.target.value)}
          >
            <option value="">בחר ספק אינטרנט</option>
            {INTERNET_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="phone-supplier" className={styles.label}>
            טלפון
          </label>
          <select
            id="phone-supplier"
            className={styles.select}
            value={phoneSupplier}
            onChange={(e) => setPhoneSupplier(e.target.value)}
          >
            <option value="">בחר ספק טלפון</option>
            {PHONE_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="gas-supplier" className={styles.label}>
            גז
          </label>
          <select
            id="gas-supplier"
            className={styles.select}
            value={gasSupplier}
            onChange={(e) => setGasSupplier(e.target.value)}
          >
            <option value="">בחר ספק גז</option>
            {GAS_OPTIONS.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="button"
        className={styles.saveButton}
        onClick={onSave}
        disabled={saving || loading}
      >
        {saving ? "שומר..." : "שמור"}
      </button>
      {message && <p className={styles.message}>{message}</p>}
    </>
  );
}
