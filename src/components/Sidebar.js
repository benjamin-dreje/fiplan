"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./Sidebar.module.css";

const NAV_LINKS = [
  { href: "/", label: "ראשי", icon: HomeIcon },
  { href: "/info-collection", label: "איסוף מידע", icon: InfoIcon },
  { href: "/fixed-expenses", label: "הוצאות קבועות", icon: ExpensesIcon },
  { href: "/credit-cards", label: "כרטיסי אשראי", icon: CardIcon },
  { href: "/suppliers", label: "ספקים", icon: SuppliersIcon },
];

const BOTTOM_LINKS = [{ href: "/self-management", label: "ניהול עצמי", icon: ChecklistIcon }];

function HomeIcon({ className }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function InfoIcon({ className }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="16" x2="12" y2="12" />
      <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
  );
}

function ExpensesIcon({ className }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <line x1="12" y1="1" x2="12" y2="23" />
      <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
    </svg>
  );
}

function CardIcon({ className }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
      <line x1="1" y1="10" x2="23" y2="10" />
    </svg>
  );
}

function SuppliersIcon({ className }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}

function ChecklistIcon({ className }) {
  return (
    <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M9 11l3 3L22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  );
}

export default function Sidebar() {
  const pathname = usePathname();

  const renderLink = (href, label, Icon) => (
    <Link
      href={href}
      className={`${styles.link} ${pathname === href ? styles.linkActive : ""}`}
      aria-label={label}
    >
      <Icon className={styles.icon} />
      <span className={styles.label}>{label}</span>
    </Link>
  );

  return (
    <aside className={styles.sidebar}>
      <nav className={styles.nav} aria-label="ניווט ראשי">
        <ul className={styles.list}>
          {NAV_LINKS.map(({ href, label, icon }) => (
            <li key={href}>{renderLink(href, label, icon)}</li>
          ))}
        </ul>
        <hr className={styles.separator} />
        <ul className={styles.list}>
          {BOTTOM_LINKS.map(({ href, label, icon }) => (
            <li key={href}>{renderLink(href, label, icon)}</li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
