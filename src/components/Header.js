"use client";

import Image from "next/image";
import Link from "next/link";
import LoginButton from "@/components/LoginButton";
import styles from "./Header.module.css";

export default function Header() {
  return (
    <header className={styles.header}>

      <div>
        <LoginButton />
      </div>

      <p>v1.0</p>


      <Link href="/" className={styles.logo}>
        <Image src="/logo2.png" alt="FinPlan" width={170} height={54} priority className={styles.logoImage} />
      </Link>

    </header>
  );
}
