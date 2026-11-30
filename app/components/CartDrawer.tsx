"use client";

import Link from "next/link";
import { ShoppingBag, X, Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import { Button } from "@/components/ui/button";
import LazyImage from "./LazyImage";
import { useAnimatedPresence, useOverlayBehavior } from "./MotionPrimitives";

export default function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setIsCartOpen,
    totalCartCount,
    cartSubtotal,
    isFreeShipping,
    updateCartQty,
    removeFromCart,
    setIsCheckoutOpen,
    settings,
    formatPrice,
  } = useCart();

  const { shouldRender, isShown } = useAnimatedPresence(isCartOpen, 260);
  useOverlayBehavior(isCartOpen, () => setIsCartOpen(false));

  if (!shouldRender) return null;

  const threshold = settings?.free_shipping_threshold ?? 1500;
  const isFreeShippingEnabled = settings?.free_shipping_enabled ?? true;
  const freeShippingMsg =
    settings?.free_shipping_message || "طلبك مؤهل للشحن المجاني";

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      <div
        className={`fixed inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity duration-250 ease-out ${
          isShown ? "opacity-100" : "opacity-0"
        }`}
        onClick={() => setIsCartOpen(false)}
      />

      <aside
        className={`fixed inset-y-0 left-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col border-r border-[#E7E5DF] transition-transform duration-280 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isShown ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-[#E7E5DF]">
          <div className="flex items-center gap-2.5 font-semibold text-sm sm:text-base text-[#161615]">
            <ShoppingBag className="w-4 h-4 stroke-[1.7]" />
            <span>حقيبة التسوق ({totalCartCount})</span>
          </div>
          <button
            className="flex items-center justify-center w-9 h-9 rounded-md hover:bg-[#F5F4F0] active:scale-90 text-[#161615] transition-all duration-150 cursor-pointer"
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="إغلاق الحقيبة"
          >
            <X className="w-5 h-5 stroke-[1.6]" />
          </button>
        </div>

        {isFreeShippingEnabled && (
          <div className="px-5 py-3 bg-[#F5F4F0] border-b border-[#E7E5DF]">
            <div className="text-xs text-[#161615] mb-2">
              {isFreeShipping ? (
                <span className="font-medium">{freeShippingMsg}</span>
              ) : (
                <span>
                  متبقي{" "}
                  <strong className="font-semibold">
                    {formatPrice(Math.max(0, threshold - cartSubtotal))}
                  </strong>{" "}
                  للحصول على شحن مجاني
                </span>
              )}
            </div>
            <div className="w-full bg-[#E7E5DF] h-1 overflow-hidden">
              <div
                className="bg-brand-secondary h-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ width: `${Math.min(100, (cartSubtotal / (threshold || 1)) * 100)}%` }}
              />
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 divide-y divide-[#E7E5DF]">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12 px-4">
              <ShoppingBag className="w-10 h-10 text-[#6B6963] stroke-[1.2] mb-4" />
              <h3 className="font-semibold text-base text-[#161615] mb-1">
                حقيبة التسوق فارغة
              </h3>
              <p className="text-xs text-[#6B6963] max-w-xs mb-6 leading-relaxed">
                تصفح تشكيلة الملابس والأحذية والحقائب واختر القطع التي تناسبك.
              </p>
              <Button
                className="bg-brand-primary hover:bg-brand-primary active:scale-[0.985] font-medium rounded-md px-6 h-10 text-xs transition-all duration-150"
                onClick={() => setIsCartOpen(false)}
                asChild
              >
                <Link href="/shop">تصفح الكولكشن</Link>
              </Button>
            </div>
          ) : (
            cart.map((item, idx) => (
              <div key={idx} className="flex items-start gap-3.5 py-4 first:pt-1">
                <LazyImage
                  blurColor="bg-[#F3F2EE]"
                  wrapperClassName="w-20 h-20 bg-[#F3F2EE] shrink-0"
                  className="w-full h-full object-cover"
                  src={item.image || "/img/placeholder.png"}
                  alt={item.name}
                />

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-medium text-xs sm:text-sm text-[#161615] leading-snug line-clamp-2">
                      {item.name}
                    </h4>
                    <button
                      type="button"
                      className="text-[#6B6963] hover:text-[#9E2A2B] active:scale-90 p-1 cursor-pointer transition-all duration-150 shrink-0"
                      onClick={() => removeFromCart(idx)}
                      aria-label="حذف"
                    >
                      <Trash2 className="w-3.5 h-3.5 stroke-[1.6]" />
                    </button>
                  </div>

                  {(item.variant || item.size || item.color) && (
                    <div className="text-[11px] text-[#6B6963]">
                      {item.variant ||
                        [
                          item.size ? `المقاس: ${item.size}` : null,
                          item.color ? `اللون: ${item.color}` : null,
                        ]
                          .filter(Boolean)
                          .join(" · ")}
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center border border-[#E7E5DF] rounded-md bg-white">
                      <button
                        type="button"
                        className="w-7 h-7 flex items-center justify-center text-[#161615] hover:bg-[#F5F4F0] active:scale-90 transition-all duration-150 cursor-pointer"
                        onClick={() => updateCartQty(idx, -1)}
                        aria-label="تقليل الكمية"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-7 text-center text-xs font-medium text-[#161615]">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        className="w-7 h-7 flex items-center justify-center text-[#161615] hover:bg-[#F5F4F0] active:scale-90 transition-all duration-150 cursor-pointer"
                        onClick={() => updateCartQty(idx, 1)}
                        aria-label="زيادة الكمية"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="text-xs sm:text-sm font-semibold text-[#161615]">
                      {formatPrice(item.price * item.qty)}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-[#E7E5DF] bg-white space-y-4">
            <div className="space-y-1.5 text-xs text-[#6B6963]">
              <div className="flex justify-between">
                <span>المجموع الفرعي</span>
                <span className="font-medium text-[#161615]">{formatPrice(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>الشحن</span>
                <span className="font-medium text-[#161615]">
                  {isFreeShipping ? "مجاني" : "يُحسب عند إتمام الطلب"}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[#161615] pt-2 border-t border-[#E7E5DF]">
                <span>الإجمالي التقديري</span>
                <span>{formatPrice(cartSubtotal)}</span>
              </div>
            </div>

            <Button
              className="w-full bg-brand-primary hover:bg-brand-primary active:scale-[0.985] font-medium h-11 rounded-md text-sm cursor-pointer transition-all duration-150"
              onClick={() => {
                setIsCartOpen(false);
                setIsCheckoutOpen(true);
              }}
            >
              إتمام الطلب
            </Button>
          </div>
        )}
      </aside>
    </div>
  );
}
