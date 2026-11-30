"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, LayoutGrid, Search, Heart, ShoppingBag } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function MobileBottomNav() {
  const {
    totalCartCount,
    wishlist,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsSearchOpen,
  } = useCart();

  const pathname = usePathname();

  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E7E5DF] px-2 py-1 pb-[calc(env(safe-area-inset-bottom,0px)+6px)] flex items-center justify-around"
      aria-label="شريط التنقل السفلي"
    >
      <Link
        href="/"
        className={`min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 p-1 text-[10px] font-medium transition-all duration-150 active:scale-90 ${
          pathname === "/" ? "text-[#161615] font-semibold" : "text-[#6B6963]"
        }`}
      >
        <Home className="w-5 h-5 stroke-[1.6]" />
        <span>الرئيسية</span>
      </Link>

      <Link
        href="/shop"
        className={`min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 p-1 text-[10px] font-medium transition-all duration-150 active:scale-90 ${
          pathname.startsWith("/shop") ? "text-[#161615] font-semibold" : "text-[#6B6963]"
        }`}
      >
        <LayoutGrid className="w-5 h-5 stroke-[1.6]" />
        <span>المتجر</span>
      </Link>

      <button
        type="button"
        className="min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 p-1 text-[10px] font-medium text-[#6B6963] hover:text-[#161615] transition-all duration-150 active:scale-90 cursor-pointer"
        onClick={() => setIsSearchOpen(true)}
        aria-label="بحث"
      >
        <Search className="w-5 h-5 stroke-[1.6]" />
        <span>بحث</span>
      </button>

      <button
        type="button"
        className="min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 p-1 text-[10px] font-medium text-[#6B6963] hover:text-[#161615] transition-all duration-150 active:scale-90 relative cursor-pointer"
        onClick={() => setIsWishlistOpen(true)}
        aria-label={`المفضلة (${wishlist.length})`}
      >
        <div className="relative">
          <Heart className={`w-5 h-5 stroke-[1.6] ${wishlist.length > 0 ? "fill-[#161615] text-[#161615]" : ""}`} />
          {wishlist.length > 0 && (
            <span
              key={wishlist.length}
              className="animate-badge-pop absolute -top-1 -right-2 min-w-4 h-4 px-1 rounded-full bg-[#161615] text-white font-semibold text-[9px] flex items-center justify-center"
            >
              {wishlist.length}
            </span>
          )}
        </div>
        <span>المفضلة</span>
      </button>

      <button
        type="button"
        className="min-h-[44px] min-w-[44px] flex flex-col items-center justify-center gap-0.5 p-1 text-[10px] font-medium text-[#6B6963] hover:text-[#161615] transition-all duration-150 active:scale-90 relative cursor-pointer"
        onClick={() => setIsCartOpen(true)}
        aria-label={`حقيبة التسوق (${totalCartCount})`}
      >
        <div className="relative">
          <ShoppingBag className="w-5 h-5 stroke-[1.6] text-[#161615]" />
          {totalCartCount > 0 && (
            <span
              key={totalCartCount}
              className="animate-badge-pop absolute -top-1 -right-2 min-w-4 h-4 px-1 rounded-full bg-[#161615] text-white font-semibold text-[9px] flex items-center justify-center"
            >
              {totalCartCount}
            </span>
          )}
        </div>
        <span>الحقيبة</span>
      </button>
    </nav>
  );
}
