"use client";

import { useState, useEffect, ReactNode } from "react";
import { usePathname } from "next/navigation";

/**
 * Manages mount + visibility states so drawers and modals animate
 * smoothly on both enter and exit before unmounting from the DOM.
 */
export function useAnimatedPresence(isOpen: boolean, durationMs: number = 250) {
  const [shouldRender, setShouldRender] = useState(isOpen);
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    let rafId: number | null = null;
    let timerId: ReturnType<typeof setTimeout> | null = null;

    if (isOpen) {
      setShouldRender(true);
      rafId = requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsShown(true);
        });
      });
    } else {
      setIsShown(false);
      timerId = setTimeout(() => {
        setShouldRender(false);
      }, durationMs);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (timerId !== null) clearTimeout(timerId);
    };
  }, [isOpen, durationMs]);

  return { shouldRender, isShown };
}

/**
 * Locks document scroll cleanly and registers Escape key handler when overlays open.
 */
export function useOverlayBehavior(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [isOpen, onClose]);
}

/**
 * Subtle route transition wrapper keyed solely on pathname so query filter
 * changes within /shop stay instantaneous without re-animating the page shell.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="animate-page-enter">
      {children}
    </div>
  );
}

/**
 * Minimal studio skeleton matching ProductCard proportions.
 */
export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col" aria-hidden="true">
      <div className="aspect-square w-full animate-shimmer" />
      <div className="pt-3 space-y-2">
        <div className="h-3.5 w-4/5 animate-shimmer rounded-xs" />
        <div className="flex items-center justify-between">
          <div className="h-3.5 w-16 animate-shimmer rounded-xs" />
          <div className="flex gap-1">
            <div className="w-2.5 h-2.5 rounded-full bg-[#EAE8E1]" />
            <div className="w-2.5 h-2.5 rounded-full bg-[#EAE8E1]" />
          </div>
        </div>
      </div>
    </div>
  );
}
