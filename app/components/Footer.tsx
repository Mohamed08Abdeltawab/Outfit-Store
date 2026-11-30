"use client";

import Link from "next/link";
import { useCart } from "../context/CartContext";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "./icons/SocialIcons";
import { FASHION_CATEGORIES } from "../../lib/types";

export default function Footer() {
  const { setIsWishlistOpen, settings, isSettingsLoaded } = useCart();
  const waNumber = settings?.whatsapp_number || "201131350988";
  const storeName = settings?.store_name || "OUTFIT STORE";
  const description =
    settings?.description ||
    "متجر متخصص في الأزياء والملابس العصرية، الأحذية، الحقائب، والإكسسوارات بخامات مختارة ومعاينة قبل الدفع.";
  const addressText = settings?.address_text || "التجمع الخامس، شارع التسعين، القاهرة، جمهورية مصر العربية";
  const phoneNumber = settings?.phone_number || "0106 571 2366";
  const salesHours = settings?.sales_hours || "يومياً من 10:00 صباحاً حتى 11:00 مساءً";

  return (
    <footer
      className="bg-[#161615] text-[#A8A59E] border-t border-white/10 pt-14 pb-24 md:pb-12"
      id="footer"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link className="inline-block" href="/">
              {!isSettingsLoaded ? (
                <div className="h-5 w-32 bg-white/10 rounded animate-pulse" />
              ) : settings?.logo_dark_url || settings?.logo_url ? (
                <img
                  src={settings.logo_dark_url || settings.logo_url}
                  alt={storeName}
                  className="h-8 max-w-[160px] object-contain"
                />
              ) : (
                <span className="font-bold text-xl text-white tracking-[0.14em] uppercase">
                  {storeName}
                </span>
              )}
            </Link>

            {isSettingsLoaded && (
              <p className="text-xs leading-relaxed text-[#A8A59E] max-w-xs">{description}</p>
            )}

            <div className="flex items-center gap-2.5 pt-1">
              {settings?.social_facebook_enabled && settings?.social_facebook && (
                <a
                  href={settings.social_facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 hover:text-white flex items-center justify-center transition-colors"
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
                  className="w-9 h-9 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 hover:text-white flex items-center justify-center transition-colors"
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
                  className="w-9 h-9 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 hover:text-white flex items-center justify-center transition-colors"
                  title="تيك توك"
                >
                  <TikTokIcon className="w-4 h-4 fill-current" />
                </a>
              )}
              {settings?.whatsapp_enabled && (
                <a
                  href={`https://wa.me/${waNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 rounded-md bg-white/5 hover:bg-white/10 border border-white/10 text-neutral-300 hover:text-white flex items-center justify-center transition-colors"
                  title="واتساب"
                >
                  <WhatsAppIcon className="w-4 h-4 fill-current" />
                </a>
              )}
            </div>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-semibold text-xs text-white mb-4">الأقسام</h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/shop" prefetch={false} className="hover:text-white transition-colors">
                  جميع المنتجات
                </Link>
              </li>
              <li>
                <Link href="/shop?filter=bestseller" prefetch={false} className="hover:text-white transition-colors">
                  الأكثر طلباً
                </Link>
              </li>
              <li>
                <Link href="/shop?filter=sale" prefetch={false} className="hover:text-white transition-colors">
                  العروض والتخفيضات
                </Link>
              </li>
              {FASHION_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/shop?category=${cat.id}`}
                    prefetch={false}
                    className="hover:text-white transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={() => setIsWishlistOpen(true)}
                  className="hover:text-white transition-colors text-right cursor-pointer"
                >
                  قائمة المفضلة
                </button>
              </li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="font-semibold text-xs text-white mb-4">خدمة العملاء</h3>
            <ul className="space-y-2.5 text-xs">
              <li>
                <Link href="/customer-service" prefetch={false} className="hover:text-white transition-colors">
                  الاستبدال والاسترجاع والشحن
                </Link>
              </li>
              <li>
                <Link href="/why-us" prefetch={false} className="hover:text-white transition-colors">
                  المعاينة قبل الدفع
                </Link>
              </li>
              <li>
                <a
                  href={`https://wa.me/${waNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  مساعدة المقاسات عبر واتساب
                </a>
              </li>
              <li>
                <Link href="/admin" prefetch={false} className="hover:text-white transition-colors">
                  لوحة الإدارة
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="font-semibold text-xs text-white mb-4">التواصل</h3>
            <ul className="space-y-2.5 text-xs leading-relaxed">
              <li>{addressText}</li>
              <li>هاتف: {phoneNumber}</li>
              <li>واتساب: {waNumber}</li>
              <li>{salesHours}</li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#7D7A73]">
          <div>
            © {new Date().getFullYear()} {storeName} — جميع الحقوق محفوظة.
          </div>

          <div className="flex items-center gap-3 flex-wrap text-[#A8A59E]">
            {settings?.payment_cod_enabled && (
              <span className="px-2.5 py-1 rounded border border-white/10">الدفع عند الاستلام</span>
            )}
            {settings?.payment_instapay_enabled && (
              <span className="px-2.5 py-1 rounded border border-white/10">InstaPay</span>
            )}
            {settings?.payment_vodafone_cash_enabled && (
              <span className="px-2.5 py-1 rounded border border-white/10">Vodafone Cash</span>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
