import Script from "next/script";
import { ParallaxBackground } from "@/components/ui/ParallaxBackground";
import { backgroundSrcSet } from "@/lib/backgrounds";
import { decoratePortalHtml, portalPageScene } from "@/lib/portal-backgrounds";
import pages from "./pages.generated.json";

type PortalLocale = keyof typeof pages;
type PortalPage = keyof typeof pages.ar;

export function PublicPortal({ locale, page }: { locale: PortalLocale; page: PortalPage }) {
  const scene = portalPageScene(page);
  const html = decoratePortalHtml(page, pages[locale][page]);
  const pageBackground = page !== "home" && scene;

  return (
    <div
      dir={locale === "ar" ? "rtl" : "ltr"}
      className={`journey-portal journey-portal--${page}${scene ? " has-photo" : ""}`}
    >
      <link rel="stylesheet" href="/journey-portal/portal-css.css?v=cover-app-links-1" />
      {page === "home" ? (
        <link
          rel="preload"
          as="image"
          type="image/avif"
          imageSrcSet={backgroundSrcSet("raven", "avif")}
          imageSizes="100vw"
        />
      ) : null}
      {pageBackground ? <ParallaxBackground scene={pageBackground} priority variant="page" /> : null}
      <div dangerouslySetInnerHTML={{ __html: html }} />
      {page === "home" ? (
        <>
          <Script src="/journey-portal/home.mjs?v=journey-entry-home-1" strategy="afterInteractive" />
          <Script src="/journey-portal/section-priority-v1.mjs" strategy="afterInteractive" />
          <link rel="stylesheet" href="/journey-portal/section-priority-v1.css" />
        </>
      ) : (
        <>
          <Script src="/journey-portal/interior-controls.mjs" strategy="afterInteractive" />
          <Script src="/journey-portal/interior-cards.mjs" strategy="afterInteractive" />
        </>
      )}
      {page === "accessories" && (
        <Script type="module" crossOrigin="anonymous" src="/journey-portal/frames/app.mjs" strategy="afterInteractive" />
      )}
    </div>
  );
}
