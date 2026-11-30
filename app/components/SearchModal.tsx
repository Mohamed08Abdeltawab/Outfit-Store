"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import LazyImage from "./LazyImage";
import { useAnimatedPresence, useOverlayBehavior } from "./MotionPrimitives";

export default function SearchModal() {
  const { isSearchOpen, setIsSearchOpen, products, addToCart, formatPrice } = useCart();
  const [query, setQuery] = useState("");

  const { shouldRender, isShown } = useAnimatedPresence(isSearchOpen, 220);
  useOverlayBehavior(isSearchOpen, () => setIsSearchOpen(false));

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return products.filter((p) => {
      return (
        (p.name && p.name.toLowerCase().includes(q)) ||
        (p.sub && p.sub.toLowerCase().includes(q)) ||
        (p.cat && p.cat.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        (p.description && p.description.toLowerCase().includes(q)) ||
        (p.specifications?.material && String(p.specifications.material).toLowerCase().includes(q)) ||
        (p.specifications?.gender && String(p.specifications.gender).toLowerCase().includes(q))
      );
    });
  }, [query, products]);

  if (!shouldRender) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`fixed inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity duration-220 ease-out ${
          isShown ? "opacity-100" : "opacity-0"
        }`}
        onClick={() => setIsSearchOpen(false)}
      />

      <div
        className={`relative z-10 w-full max-w-2xl bg-white rounded-md shadow-2xl border border-[#E7E5DF] overflow-hidden mt-10 transition-all duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isShown ? "opacity-100 translate-y-0 scale-100" : "opacity-0 -translate-y-3 scale-[0.985]"
        }`}
      >
        <div className="px-4 py-3.5 border-b border-[#E7E5DF] flex items-center gap-3">
          <Search className="w-4 h-4 text-[#6B6963] shrink-0" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث عن تيشيرت، بنطلون، فستان، حذاء، شنطة..."
            autoFocus
            className="flex-1 bg-transparent text-sm font-medium text-[#161615] placeholder-[#6B6963] outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-[#6B6963] hover:text-[#161615] text-xs font-medium px-2 py-1 cursor-pointer transition-colors"
            >
              مسح
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsSearchOpen(false)}
            className="w-8 h-8 rounded-md hover:bg-[#F5F4F0] active:scale-90 text-[#161615] flex items-center justify-center cursor-pointer shrink-0 transition-all duration-150"
            aria-label="إغلاق البحث"
          >
            <X className="w-4 h-4 stroke-[1.7]" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-4 space-y-2">
          {!query.trim() ? (
            <div className="py-8 text-center text-xs text-[#6B6963] space-y-4">
              <span>ابحث بالاسم أو الخامة أو التصنيف</span>
              <div className="flex items-center justify-center gap-2 flex-wrap">
                {["أوفر سايز", "جينز", "فستان", "بدلة", "سنيكرز", "شنطة", "ساعة"].map((tag, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setQuery(tag)}
                    className="px-3 py-1.5 rounded-md bg-[#F5F4F0] hover:bg-[#E7E5DF] active:scale-95 text-[#161615] text-xs font-medium transition-all duration-150 cursor-pointer"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#6B6963] space-y-1.5">
              <span className="font-medium text-[#161615] block text-sm">
                لا توجد نتائج مطابقة لـ &quot;{query}&quot;
              </span>
              <span>جرّب البحث بكلمة أخرى أو تصفح الأقسام.</span>
            </div>
          ) : (
            <div className="divide-y divide-[#E7E5DF]">
              {results.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <Link
                    href={`/product/${p.id}`}
                    onClick={() => setIsSearchOpen(false)}
                    className="flex items-center gap-3 flex-1 min-w-0 group"
                  >
                    <LazyImage
                      src={p.image || "/img/placeholder.png"}
                      alt={p.name}
                      blurColor="bg-[#F3F2EE]"
                      wrapperClassName="w-12 h-12 bg-[#F3F2EE] shrink-0"
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="min-w-0">
                      <div className="text-[11px] text-[#6B6963]">{p.cat}</div>
                      <h4 className="text-xs sm:text-sm font-medium text-[#161615] truncate group-hover:underline underline-offset-4">
                        {p.name}
                      </h4>
                      <span className="text-xs font-semibold text-[#161615] block mt-0.5">
                        {formatPrice(p.price)}
                      </span>
                    </div>
                  </Link>

                  <button
                    type="button"
                    onClick={() => {
                      addToCart(p, 1);
                      setIsSearchOpen(false);
                    }}
                    className="px-3 py-1.5 rounded-md border border-[#E7E5DF] hover:border-[#161615] hover:bg-[#161615] hover:text-white active:scale-95 text-[#161615] font-medium text-xs shrink-0 cursor-pointer transition-all duration-150"
                  >
                    أضف للحقيبة
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {query.trim() && (
          <div className="p-3 bg-[#F5F4F0] border-t border-[#E7E5DF] text-center text-xs">
            <Link
              href={`/shop?search=${encodeURIComponent(query)}`}
              onClick={() => setIsSearchOpen(false)}
              className="text-[#161615] hover:underline underline-offset-4 font-medium"
            >
              عرض كل النتائج ({results.length}) في المتجر
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
