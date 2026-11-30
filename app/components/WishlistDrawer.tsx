"use client";

import Link from "next/link";
import { Heart, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { Button } from "@/components/ui/button";
import LazyImage from "./LazyImage";
import { useAnimatedPresence, useOverlayBehavior } from "./MotionPrimitives";

export default function WishlistDrawer() {
  const {
    wishlist,
    isWishlistOpen,
    setIsWishlistOpen,
    products,
    toggleWishlist,
    addToCart,
    addAllWishlistToCart,
    formatPrice,
  } = useCart();

  const { shouldRender, isShown } = useAnimatedPresence(isWishlistOpen, 260);
  useOverlayBehavior(isWishlistOpen, () => setIsWishlistOpen(false));

  if (!shouldRender) return null;

  const favProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
      <div
        className={`fixed inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity duration-250 ease-out ${
          isShown ? "opacity-100" : "opacity-0"
        }`}
        onClick={() => setIsWishlistOpen(false)}
      />

      <aside
        className={`fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white shadow-2xl flex flex-col border-l border-[#E7E5DF] transition-transform duration-280 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isShown ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-5 h-16 border-b border-[#E7E5DF]">
          <div className="flex items-center gap-2 font-semibold text-sm sm:text-base text-[#161615]">
            <Heart className="w-4 h-4 stroke-[1.7]" />
            <span>المفضلة ({wishlist.length})</span>
          </div>
          <button
            className="flex items-center justify-center w-9 h-9 rounded-md hover:bg-[#F5F4F0] active:scale-90 text-[#161615] transition-all duration-150 cursor-pointer"
            type="button"
            onClick={() => setIsWishlistOpen(false)}
            aria-label="إغلاق المفضلة"
          >
            <X className="w-5 h-5 stroke-[1.6]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 divide-y divide-[#E7E5DF]">
          {favProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12 px-4">
              <Heart className="w-10 h-10 text-[#6B6963] stroke-[1.2] mb-4" />
              <h3 className="font-semibold text-base text-[#161615] mb-1">
                قائمة المفضلة فارغة
              </h3>
              <p className="text-xs text-[#6B6963] max-w-xs mb-6 leading-relaxed">
                احفظ القطع التي تعجبك للرجوع إليها في أي وقت.
              </p>
              <Button
                className="bg-[#161615] hover:bg-[#2d2d2b] active:scale-[0.985] text-white font-medium rounded-md px-6 h-10 text-xs transition-all duration-150"
                onClick={() => setIsWishlistOpen(false)}
                asChild
              >
                <Link href="/shop">تصفح الكولكشن</Link>
              </Button>
            </div>
          ) : (
            favProducts.map((p) => (
              <div key={p.id} className="flex items-start gap-3.5 py-4 first:pt-1">
                <LazyImage
                  blurColor="bg-[#F3F2EE]"
                  wrapperClassName="w-20 h-20 bg-[#F3F2EE] shrink-0"
                  className="w-full h-full object-cover"
                  src={p.image || "/img/placeholder.png"}
                  alt={p.name}
                />

                <div className="flex-1 min-w-0 space-y-1.5">
                  <h4 className="font-medium text-xs sm:text-sm text-[#161615] line-clamp-2">
                    <Link
                      href={`/product/${p.id}`}
                      onClick={() => setIsWishlistOpen(false)}
                      className="hover:underline underline-offset-4"
                    >
                      {p.name}
                    </Link>
                  </h4>
                  <div className="text-xs font-semibold text-[#161615]">
                    {formatPrice(p.price)}
                  </div>
                  <div className="flex items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => addToCart(p, 1)}
                      className="text-xs font-medium text-[#161615] border border-[#161615] px-2.5 py-1 rounded-md hover:bg-[#161615] hover:text-white active:scale-95 transition-all duration-150 cursor-pointer"
                    >
                      أضف للحقيبة
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(p.id)}
                      className="text-xs text-[#6B6963] hover:text-[#9E2A2B] cursor-pointer transition-colors"
                    >
                      إزالة
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {favProducts.length > 0 && (
          <div className="p-5 border-t border-[#E7E5DF] bg-white">
            <Button
              className="w-full bg-[#161615] hover:bg-[#2d2d2b] active:scale-[0.985] text-white font-medium h-11 rounded-md text-xs sm:text-sm cursor-pointer transition-all duration-150"
              onClick={() => {
                if (addAllWishlistToCart) {
                  addAllWishlistToCart();
                }
              }}
            >
              إضافة جميع القطع إلى الحقيبة ({favProducts.length})
            </Button>
          </div>
        )}
      </aside>
    </div>
  );
}
