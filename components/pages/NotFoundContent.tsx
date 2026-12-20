"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ParallaxBackground } from "@/components/ui/ParallaxBackground";

export function NotFoundContent() {
  const pathname = usePathname() ?? "";
  const arabic = pathname === "/ar" || pathname.startsWith("/ar/");
  const homeHref = arabic ? "/ar" : "/en";

  return (
    <div className="relative isolate min-h-[70vh] overflow-hidden" dir={arabic ? "rtl" : "ltr"}>
      <ParallaxBackground scene="lost" priority variant="page" />
      <div className="relative z-10 mx-auto flex min-h-[70vh] max-w-3xl flex-col items-start justify-center px-6 py-24">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          {arabic ? "الصفحة مش موجودة" : "Lost path"}
        </p>
        <h1 className="text-4xl font-semibold tracking-tight text-foreground md:text-5xl">
          {arabic ? "الباب ده مش هنا." : "This door is not here."}
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
          {arabic
            ? "الصفحة اللي بتدور عليها مش موجودة. ارجع للرحلة وكمّل من الأول."
            : "The page you are looking for is missing. Return to the journey and continue from the start."}
        </p>
        <Link
          href={homeHref}
          className="mt-8 inline-flex items-center justify-center rounded-full bg-gold px-6 py-3 text-sm font-semibold text-background transition hover:bg-gold-light"
        >
          {arabic ? "الرجوع للرئيسية" : "Back to home"}
        </Link>
      </div>
    </div>
  );
}
