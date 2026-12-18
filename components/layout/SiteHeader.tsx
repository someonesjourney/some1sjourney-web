"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { GameHubNavMenu } from "@/components/layout/GameHubNavMenu";
import { HeaderAuthButton } from "@/components/layout/HeaderAuthButton";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { MobileNavDrawer } from "@/components/layout/MobileNavDrawer";
import { useLocaleContext } from "@/components/providers/LocaleProvider";
import { localizeHref, type NavLink } from "@/lib/i18n";

export function SiteHeader() {
  const { locale, content, navLinks } = useLocaleContext();
  const menuCopy = content.navigation.mobileMenu;
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    function onResize() {
      if (window.matchMedia("(min-width: 1024px)").matches) {
        setMenuOpen(false);
      }
    }

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);
  const toggleMenu = () => setMenuOpen((open) => !open);

  const logo = (
    <Link
      href={localizeHref(locale, "/")}
      className="flex shrink-0 flex-col items-center"
      onClick={closeMenu}
    >
      <Image
        src={content.assets.logo}
        alt={content.brand.name}
        width={48}
        height={48}
        className="h-9 w-9 rounded-lg sm:h-10 sm:w-10 lg:h-12 lg:w-12 lg:rounded-xl"
        priority
      />
      <span className="sr-only">{content.brand.name}</span>
    </Link>
  );

  function renderNavLink(link: NavLink, onNavigate?: () => void) {
    if (link.id === "game-hub") {
      return (
        <GameHubNavMenu
          key={link.href}
          hubHref={link.href}
          label={link.label}
          variant="desktop"
          onNavigate={onNavigate}
        />
      );
    }

    return (
      <Link
        key={link.href}
        href={link.href}
        className="whitespace-nowrap text-xs text-muted transition hover:text-foreground lg:text-sm"
        onClick={onNavigate}
      >
        {link.label}
      </Link>
    );
  }

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top,0px)] transition duration-300 ${
          scrolled
            ? "border-b border-border bg-background/80 backdrop-blur-md"
            : "bg-transparent"
        }`}
      >
        <div className="mx-auto hidden max-w-6xl flex-col items-center px-6 lg:flex">
          <div className="flex h-16 items-center">{logo}</div>
          <div className="flex items-center gap-4 pb-3">
            <nav className="flex items-center gap-4" aria-label={locale === "ar" ? "التنقل" : "Navigation"}>
              {navLinks.map((link) => renderNavLink(link))}
            </nav>
            <LanguageSwitcher className="shrink-0" />
            <HeaderAuthButton />
          </div>
        </div>

        <div className="mx-auto flex h-14 max-w-6xl items-center gap-2 px-4 sm:h-16 sm:gap-3 sm:px-6 lg:hidden">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <button
              ref={menuButtonRef}
              type="button"
              className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border/80 bg-background/40 lg:hidden"
              aria-label={menuOpen ? menuCopy.close : menuCopy.open}
              aria-expanded={menuOpen}
              onClick={toggleMenu}
            >
              <span
                className={`absolute block h-0.5 w-4 bg-foreground transition duration-200 ${
                  menuOpen ? "translate-y-0 rotate-45" : "-translate-y-1"
                }`}
              />
              <span
                className={`absolute block h-0.5 w-4 bg-foreground transition duration-200 ${
                  menuOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute block h-0.5 w-4 bg-foreground transition duration-200 ${
                  menuOpen ? "translate-y-0 -rotate-45" : "translate-y-1"
                }`}
              />
            </button>

          </div>

          {logo}

          <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5 sm:gap-2">
            <LanguageSwitcher className="hidden shrink-0 md:flex" />
            <HeaderAuthButton />
            {/* Balance centered logo against the mobile menu button */}
            <div className="w-11 shrink-0 lg:hidden" aria-hidden />
          </div>
        </div>
      </header>

      <MobileNavDrawer
        open={menuOpen}
        onClose={closeMenu}
        navLinks={navLinks}
        menuButtonRef={menuButtonRef}
      />
    </>
  );
}
