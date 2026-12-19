'use client';
import { useEffect } from "react";
const portal = /^\/(?:ar|en)(?:\/(?:game-hub|path-of-becoming|combat|how-it-works|accessories|pages|icons))?\/?$/;
export function PortalNavigation() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (e.button || e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const link = e.target instanceof Element ? e.target.closest("a[href]") : null;
      if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const to = new URL(link.href);
      if (to.origin !== location.origin || (to.pathname === location.pathname && to.search === location.search)) return;
      if (!portal.test(to.pathname) && !portal.test(location.pathname)) return;
      e.preventDefault(); e.stopPropagation(); location.assign(to.href);
    }
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);
  return null;
}
