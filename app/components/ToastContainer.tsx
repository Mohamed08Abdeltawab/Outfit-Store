"use client";

import { Check } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function ToastContainer() {
  const { toasts } = useCart();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 flex flex-col gap-2 pointer-events-none w-full max-w-sm px-4"
      aria-live="polite"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="bg-[#161615] text-white border border-white/10 px-4 py-3 rounded-md shadow-xl text-xs sm:text-sm font-medium flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-2 duration-200 pointer-events-auto"
        >
          <span>{t.msg}</span>
          <Check className="w-4 h-4 text-white shrink-0" />
        </div>
      ))}
    </div>
  );
}
