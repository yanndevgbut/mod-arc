"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

/**
 * Reduced-motion preference that is safe to branch markup on.
 * Returns false until after hydration so the first client render matches
 * the server render (useReducedMotion reads the media query during render,
 * which would otherwise cause a hydration mismatch on reduced-motion users),
 * then reports the real preference.
 */
export function useHydratedReducedMotion() {
  const reduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return mounted && Boolean(reduced);
}
