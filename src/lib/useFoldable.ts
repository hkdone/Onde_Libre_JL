"use client";

import { useEffect, useState } from "react";

/**
 * Détecte un écran pliant déplié en deux segments horizontaux (Dual-Pane)
 * via la media query W3C `(horizontal-viewport-segments: 2)`.
 */
export function useIsFoldDualPane(): boolean {
  const [isDualPane, setIsDualPane] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      return;
    }

    const mql = window.matchMedia("(horizontal-viewport-segments: 2)");
    const update = () => setIsDualPane(mql.matches);
    update();

    if (typeof mql.addEventListener === "function") {
      mql.addEventListener("change", update);
      return () => mql.removeEventListener("change", update);
    }

    mql.addListener(update);
    return () => mql.removeListener(update);
  }, []);

  return isDualPane;
}
