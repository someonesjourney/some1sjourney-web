"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { HeaderAuthButton } from "@/components/layout/HeaderAuthButton";
import { useLocaleContext } from "@/components/providers/LocaleProvider";
import { localizeHref, switchLocalePath, type NavLink } from "@/lib/i18n";
import styles from "./SiteHeader.module.css";

type Panel = "play" | "explore" | "menu" | "account";

function HeaderIcon({ name }: { name: "account" | "menu" | "chevron" }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {name === "account" ? <><circle cx="12" cy="7.5" r="3" /><path d="M5 20v-1a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v1" /></>
        : name === "menu" ? <path d="M4 6h16M4 12h16M4 18h11" />
          : <path d="m7 10 5 5 5-5" />}
    </svg>
  );
}

export function SiteHeader() {
  const { locale, content, navLinks } = useLocaleContext();
  const pathname = usePathname();
  const [panel, setPanel] = useState<Panel | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const close = () => setPanel(null);
  const ar = locale === "ar";
  const playLabel = ar ? "العب" : "Play";
  const exploreLabel = ar ? "استكشف" : "Explore";
  const menuLabel = ar ? "القائمة" : "Menu";
  const accountLabel = content.navigation.mobileMenu.account;
  const localized = (href: string, label: string): NavLink => ({ href: localizeHref(locale, href), label });

  const playLinks = [
    ...navLinks.filter((link) => link.id === "game-hub"),
    localized("/combat", ar ? "نظام القتال" : "Combat System"),
    localized("/app", ar ? "افتح التطبيق" : "Open the App"),
  ];
  const exploreLinks = navLinks.filter((link) => link.id !== "game-hub");

  useEffect(() => {
    if (!panel) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    const dismissAtBreakpoint = () => setPanel(null);
    function pointerOutside(event: PointerEvent) {
      if (event.target instanceof Node && !headerRef.current?.contains(event.target)) setPanel(null);
    }
    function onEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      const trigger = headerRef.current?.querySelector<HTMLButtonElement>(`[aria-controls="journey-header-${panel}"]`);
      if (headerRef.current?.contains(document.activeElement)) trigger?.focus();
      setPanel(null);
    }
    desktop.addEventListener("change", dismissAtBreakpoint);
    document.addEventListener("pointerdown", pointerOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      desktop.removeEventListener("change", dismissAtBreakpoint);
      document.removeEventListener("pointerdown", pointerOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, [panel]);

  function links(items: NavLink[]) {
    return (
      <ul className={styles.links}>
        {items.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} prefetch={false} aria-current={pathname === href ? "page" : undefined} onClick={close}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    );
  }

  function disclosure(id: Panel, label: string, children: ReactNode, className = "") {
    const isOpen = panel === id;
    return (
      <div className={`${styles.control} ${className}`}>
        <button
          className={styles.trigger}
          type="button"
          aria-label={label}
          aria-expanded={isOpen}
          aria-controls={`journey-header-${id}`}
          onClick={() => setPanel(isOpen ? null : id)}
        >
          {id === "menu" && <HeaderIcon name="menu" />}
          {id === "account" && <HeaderIcon name="account" />}
          <span className={id === "account" ? styles.accountLabel : undefined}>{label}</span>
          {(id === "play" || id === "explore") && <HeaderIcon name="chevron" />}
        </button>
        <div className={styles.panel} id={`journey-header-${id}`} hidden={!isOpen}>{children}</div>
      </div>
    );
  }

  return (
    <header
      ref={headerRef}
      className={styles.header}
      onBlur={(event) => {
        if (event.relatedTarget instanceof Node && !event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      <div className={styles.row}>
        <nav className={styles.start} aria-label={ar ? "التنقل الرئيسي" : "Main navigation"}>
          {disclosure("play", playLabel, links(playLinks), styles.desktop)}
          {disclosure("explore", exploreLabel, links(exploreLinks), styles.desktop)}
          {disclosure("menu", menuLabel, (
            <>
              <p className={styles.groupLabel}>{playLabel}</p>
              {links(playLinks)}
              <p className={styles.groupLabel}>{exploreLabel}</p>
              {links(exploreLinks)}
            </>
          ), styles.mobile)}
        </nav>

        <Link className={styles.brand} href={localizeHref(locale, "/")} onClick={close}>
          <Image
            src="/journey-portal/app-logo.png"
            alt={content.brand.name}
            width={728}
            height={475}
            sizes="(max-width: 767px) 62px, 74px"
            preload
          />
        </Link>

        <div className={styles.end}>
          <Link
            className={styles.language}
            href={switchLocalePath(pathname, ar ? "en" : "ar")}
            aria-label={ar ? "Switch to English" : "غيّر اللغة إلى العربية"}
            lang={ar ? "en" : "ar"}
            onClick={close}
          >
            {ar ? "EN" : "عربي"}
          </Link>
          {disclosure("account", accountLabel, <HeaderAuthButton variant="mobile" onNavigate={close} />, styles.account)}
        </div>
      </div>
    </header>
  );
}
