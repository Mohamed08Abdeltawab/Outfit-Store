"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X, ChevronLeft, User, ShieldCheck } from "lucide-react";
import { useCart } from "../context/CartContext";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "./icons/SocialIcons";
import { FASHION_CATEGORIES } from "../../lib/types";
import { useAnimatedPresence, useOverlayBehavior } from "./MotionPrimitives";

export default function MobileMenuDrawer() {
  const { isMobileMenuOpen, setIsMobileMenuOpen, isAdmin, settings } = useCart();
  const pathname = usePathname();
  const waNumber = settings?.whatsapp_number || "201131350988";
  const storeName = settings?.store_name || "OUTFIT STORE";

  const { shouldRender, isShown } = useAnimatedPresence(isMobileMenuOpen, 260);
  useOverlayBehavior(isMobileMenuOpen, () => setIsMobileMenuOpen(false));

  if (!shouldRender) return null;

  const links = [
    { href: "/shop", label: "جميع القطع" },
    { href: "/shop?filter=bestseller", label: "الأكثر طلباً" },
    { href: "/shop?filter=sale", label: "عروض وتخفيضات", accent: true },
    ...FASHION_CATEGORIES.map((cat) => ({
      href: `/shop?category=${cat.id}`,
      label: cat.name,
    })),
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity duration-250 ease-out ${
          isShown ? "opacity-100" : "opacity-0"
        }`}
        onClick={() => setIsMobileMenuOpen(false)}
      />

      <aside
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-xs bg-white border-l border-[#E7E5DF] text-[#161615] shadow-2xl flex flex-col transition-transform duration-280 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isShown ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-[#E7E5DF]">
          <Link
            href="/"
            onClick={() => setIsMobileMenuOpen(false)}
            className="font-bold text-base tracking-[0.12em] uppercase text-[#161615]"
          >
            {settings?.logo_url ? (
              <img src={settings.logo_url} alt={storeName} className="h-7 max-w-[130px] object-contain" />
            ) : (
              storeName
            )}
          </Link>

          <button
            className="w-9 h-9 rounded-md hover:bg-[#F5F4F0] active:scale-90 text-[#161615] flex items-center justify-center cursor-pointer transition-all duration-150"
            type="button"
            onClick={() => setIsMobileMenuOpen(false)}
            aria-label="إغلاق القائمة"
          >
            <X className="w-5 h-5 stroke-[1.6]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-6 space-y-6">
          <div className="space-y-1">
            <span className="text-[11px] font-medium text-[#6B6963] block mb-2">
              الأقسام
            </span>

            {links.map((item, idx) => (
              <Link
                key={idx}
                href={item.href}
                prefetch={false}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`group flex items-center justify-between py-2.5 border-b border-[#E7E5DF]/70 text-sm font-medium transition-colors duration-150 ${
                  item.accent
                    ? "text-[#9E2A2B]"
                    : pathname === item.href
                    ? "text-[#161615] font-semibold"
                    : "text-[#161615]/85 hover:text-[#161615]"
                }`}
              >
                <span>{item.label}</span>
                <ChevronLeft className="w-4 h-4 text-[#6B6963] stroke-[1.5] transition-transform duration-150 group-hover:-translate-x-1" />
              </Link>
            ))}
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-medium text-[#6B6963] block mb-2">
              المتجر والخدمة
            </span>

            <Link
              href="/why-us"
              prefetch={false}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-between py-2.5 text-sm text-[#6B6963] hover:text-[#161615] transition-colors"
            >
              <span>عن المتجر والمعاينة قبل الدفع</span>
              <ShieldCheck className="w-4 h-4 stroke-[1.5]" />
            </Link>

            <Link
              href="/customer-service"
              prefetch={false}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-between py-2.5 text-sm text-[#6B6963] hover:text-[#161615] transition-colors"
            >
              <span>خدمة العملاء والاستبدال</span>
              <ChevronLeft className="w-4 h-4 stroke-[1.5]" />
            </Link>

            <Link
              href={isAdmin ? "/admin" : "/admin/login"}
              prefetch={false}
              onClick={() => setIsMobileMenuOpen(false)}
              className="flex items-center justify-between py-2.5 text-sm text-[#6B6963] hover:text-[#161615] transition-colors"
            >
              <span>{isAdmin ? "لوحة التحكم" : "دخول الإدارة"}</span>
              <User className="w-4 h-4 stroke-[1.5]" />
            </Link>
          </div>
        </div>

        <div className="p-5 border-t border-[#E7E5DF] bg-[#F5F4F0]/60 space-y-3">
          {(settings?.social_facebook_enabled ||
            settings?.social_instagram_enabled ||
            settings?.social_tiktok_enabled) && (
            <div className="flex items-center justify-center gap-3">
              {settings?.social_facebook_enabled && settings?.social_facebook && (
                <a
                  href={settings.social_facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-md bg-white border border-[#E7E5DF] text-[#161615] hover:border-[#161615] active:scale-95 flex items-center justify-center transition-all duration-150"
                  title="فيسبوك"
                >
                  <FacebookIcon className="w-4 h-4 fill-current" />
                </a>
              )}
              {settings?.social_instagram_enabled && settings?.social_instagram && (
                <a
                  href={settings.social_instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-md bg-white border border-[#E7E5DF] text-[#161615] hover:border-[#161615] active:scale-95 flex items-center justify-center transition-all duration-150"
                  title="إنستجرام"
                >
                  <InstagramIcon className="w-4 h-4" />
                </a>
              )}
              {settings?.social_tiktok_enabled && settings?.social_tiktok && (
                <a
                  href={settings.social_tiktok}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-md bg-white border border-[#E7E5DF] text-[#161615] hover:border-[#161615] active:scale-95 flex items-center justify-center transition-all duration-150"
                  title="تيك توك"
                >
                  <TikTokIcon className="w-4 h-4 fill-current" />
                </a>
              )}
            </div>
          )}

          <a
            href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
              "مرحباً، أود الاستفسار عن المقاسات والمنتجات المتاحة"
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full h-11 rounded-md bg-brand-primary hover:bg-brand-primary active:scale-[0.985] font-medium text-xs flex items-center justify-center gap-2 transition-all duration-150"
          >
            <WhatsAppIcon className="w-4 h-4 fill-current" />
            <span>تواصل عبر واتساب</span>
          </a>
        </div>
      </aside>
    </div>
  );
}
