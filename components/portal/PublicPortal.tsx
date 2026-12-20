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
      <link rel="stylesheet" href="/journey-portal/portal-css.css" />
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
        <Script type="module" src="/journey-portal/home.mjs" strategy="afterInteractive" />
      ) : (
        <>
          <Script type="module" src="/journey-portal/interior-controls.mjs" strategy="afterInteractive" />
          <Script type="module" src="/journey-portal/interior-cards.mjs" strategy="afterInteractive" />
        </>
      )}
      {page === "accessories" && (
        <Script type="module" src="/journey-portal/frames/app.mjs" strategy="afterInteractive" />
      )}
    </div>
  );
}
