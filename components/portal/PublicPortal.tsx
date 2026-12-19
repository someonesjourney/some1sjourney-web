import Script from "next/script";
import pages from "./pages.generated.json";
type PortalLocale = keyof typeof pages;
type PortalPage = keyof typeof pages.ar;
export function PublicPortal({ locale, page }: { locale: PortalLocale; page: PortalPage }) {
  return <div dir={locale === "ar" ? "rtl" : "ltr"} className={`journey-portal journey-portal--${page}`}>
    <link rel="stylesheet" href="/journey-portal/portal-css.css" />
    <div dangerouslySetInnerHTML={{ __html: pages[locale][page] }} />
    {page === "home"
      ? <Script type="module" src="/journey-portal/home.mjs" strategy="afterInteractive" />
      : <><Script type="module" src="/journey-portal/interior-controls.mjs" strategy="afterInteractive" />
          <Script type="module" src="/journey-portal/interior-cards.mjs" strategy="afterInteractive" /></>}
    {page === "accessories" && <Script type="module" src="/journey-portal/frames/app.mjs" strategy="afterInteractive" />}
  </div>;
}
