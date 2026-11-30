"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { Search, Heart, ShoppingBag, User, Menu, LayoutDashboard } from "lucide-react";
import { useCart } from "../context/CartContext";
import { FASHION_CATEGORIES } from "../../lib/types";

function NavbarLinks() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentCat = searchParams.get("category");
  const currentFilter = searchParams.get("filter");

  const isShopAll = pathname === "/shop" && !currentCat && !currentFilter;

  return (
    <nav
      className="hidden lg:flex items-center gap-6 text-[13px] font-medium text-[#6B6963] whitespace-nowrap"
      aria-label="أقسام المتجر"
    >
      <Link
        href="/shop"
        prefetch={false}
        className={`py-1 transition-colors border-b ${
          isShopAll
            ? "text-[#161615] border-[#161615] font-semibold"
            : "border-transparent hover:text-[#161615]"
        }`}
      >
        الكل
      </Link>

      {FASHION_CATEGORIES.map((cat) => {
        const active = pathname === "/shop" && currentCat === cat.id;
        return (
          <Link
            key={cat.id}
            href={`/shop?category=${cat.id}`}
            prefetch={false}
            className={`py-1 transition-colors border-b ${
              active
                ? "text-[#161615] border-[#161615] font-semibold"
                : "border-transparent hover:text-[#161615]"
            }`}
          >
            {cat.name}
          </Link>
        );
      })}

      <Link
        href="/shop?filter=sale"
        prefetch={false}
        className={`py-1 transition-colors border-b ${
          pathname === "/shop" && currentFilter === "sale"
            ? "text-[#9E2A2B] border-[#9E2A2B] font-semibold"
            : "text-[#9E2A2B]/85 border-transparent hover:text-[#9E2A2B]"
        }`}
      >
        تخفيضات
      </Link>
    </nav>
  );
}

export default function Navbar() {
  const {
    totalCartCount,
    wishlist,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsSearchOpen,
    setIsMobileMenuOpen,
    isAdmin,
    settings,
    isSettingsLoaded,
  } = useCart();

  const storeName = settings?.store_name || "OUTFIT STORE";
  const showAnnouncement = settings?.free_shipping_enabled;
  const announcementText =
    settings?.free_shipping_message ||
    "شحن مجاني للطلبات الأعلى من 1,500 ج.م · المعاينة قبل الدفع";

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#E7E5DF]" id="siteHeader">
      {showAnnouncement && (
        <div className="bg-[#161615] text-white text-[11px] font-medium py-1.5 px-4 text-center tracking-wide">
          <span>{announcementText}</span>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4 h-16">
          {/* Right (RTL Start): Mobile Menu Trigger + Brand Wordmark */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              className="lg:hidden flex items-center justify-center w-10 h-10 -mr-2 text-[#161615] hover:bg-[#F5F4F0] rounded-md transition-colors cursor-pointer"
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="فتح القائمة"
            >
              <Menu className="w-5 h-5 stroke-[1.6]" />
            </button>

            <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
              {settings?.logo_url ? (
                <img
                  src={settings.logo_url}
                  alt={storeName}
                  className="h-7 sm:h-8 max-w-[140px] object-contain"
                />
              ) : (
                <span className="font-bold text-lg sm:text-xl tracking-[0.12em] uppercase text-[#161615]">
                  {storeName}
                </span>
              )}
            </Link>
          </div>

          {/* Center: Clean Editorial Category Navigation */}
          <Suspense fallback={<div className="hidden lg:block h-5 w-96" />}>
            <NavbarLinks />
          </Suspense>

          {/* Left (RTL End): Minimal Action Icons */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsSearchOpen(true)}
              aria-label="بحث"
              title="بحث"
              className="flex items-center justify-center w-10 h-10 text-[#161615] hover:bg-[#F5F4F0] rounded-md transition-colors cursor-pointer"
            >
              <Search className="w-[19px] h-[19px] stroke-[1.6]" />
            </button>

            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              aria-label={`المفضلة (${wishlist.length})`}
              title="المفضلة"
              className="hidden sm:flex relative items-center justify-center w-10 h-10 text-[#161615] hover:bg-[#F5F4F0] rounded-md transition-colors cursor-pointer"
            >
              <Heart className="w-[19px] h-[19px] stroke-[1.6]" />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 left-1.5 min-w-[16px] h-4 px-1 rounded-full bg-[#161615] text-white text-[10px] font-semibold flex items-center justify-center leading-none">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label={`حقيبة التسوق (${totalCartCount})`}
              title="حقيبة التسوق"
              className="relative flex items-center gap-1.5 h-10 px-2.5 text-[#161615] hover:bg-[#F5F4F0] rounded-md transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-[19px] h-[19px] stroke-[1.6]" />
              {totalCartCount > 0 && (
                <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#161615] text-white text-[10px] font-semibold flex items-center justify-center leading-none">
                  {totalCartCount}
                </span>
              )}
            </button>

            {isAdmin ? (
              <Link
                href="/admin"
                prefetch={false}
                title="لوحة التحكم"
                aria-label="لوحة التحكم"
                className="hidden md:flex items-center gap-1.5 h-9 px-3 mr-1 border border-[#E7E5DF] hover:border-[#161615] text-xs font-medium text-[#161615] rounded-md transition-colors"
              >
                <LayoutDashboard className="w-3.5 h-3.5 stroke-[1.7]" />
                <span>الإدارة</span>
              </Link>
            ) : (
              <Link
                href="/admin/login"
                prefetch={false}
                title="تسجيل دخول الإدارة"
                aria-label="تسجيل دخول الإدارة"
                className="hidden md:flex items-center justify-center w-10 h-10 text-[#6B6963] hover:text-[#161615] hover:bg-[#F5F4F0] rounded-md transition-colors"
              >
                <User className="w-[19px] h-[19px] stroke-[1.6]" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
