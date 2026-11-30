"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { X, Check } from "lucide-react";
import { useCart } from "../context/CartContext";
import { Button } from "@/components/ui/button";
import LazyImage from "./LazyImage";
import { WhatsAppIcon } from "./icons/SocialIcons";
import { useAnimatedPresence, useOverlayBehavior } from "./MotionPrimitives";
import { Product } from "../../lib/types";

export default function QuickViewModal() {
  const { quickProduct, setQuickProduct, addToCart, sendDirectWhatsApp, formatPrice } = useCart();

  const [lastProduct, setLastProduct] = useState<Product | null>(null);
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [addedConfirm, setAddedConfirm] = useState(false);

  useEffect(() => {
    if (quickProduct) {
      setLastProduct(quickProduct);
      setSelectedColor("");
      setSelectedSize("");
      setAddedConfirm(false);
    }
  }, [quickProduct]);

  const { shouldRender, isShown } = useAnimatedPresence(Boolean(quickProduct), 230);
  useOverlayBehavior(Boolean(quickProduct), () => setQuickProduct(null));

  const product = quickProduct || lastProduct;
  if (!shouldRender || !product) return null;

  const hasDiscount = Boolean(
    product.old_price && Number(product.old_price) > Number(product.price)
  );
  const discount = hasDiscount
    ? Math.round(
        ((Number(product.old_price) - Number(product.price)) / Number(product.old_price)) * 100
      )
    : 0;

  const colors = (product.colors || []).map((c: any) => ({
    ...c,
    color_name: c.color_name || c.name_ar || c.name || "لون",
    hex_code: c.hex_code || c.hex || "#111827",
  }));
  const activeColor =
    selectedColor ||
    (colors[0] ? colors[0].color_name || colors[0].name_ar || colors[0].name : "");

  const sizes =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes
      : Array.isArray(product.specifications?.sizes)
      ? product.specifications.sizes
      : [];
  const activeSize = selectedSize || (sizes.length > 0 ? sizes[0] : "");

  const specs = product.specifications || {};

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`fixed inset-0 bg-black/55 backdrop-blur-[2px] transition-opacity duration-230 ease-out ${
          isShown ? "opacity-100" : "opacity-0"
        }`}
        onClick={() => setQuickProduct(null)}
      />

      <div
        className={`relative z-10 w-full max-w-2xl bg-white rounded-md shadow-2xl border border-[#E7E5DF] overflow-hidden my-auto transition-all duration-230 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isShown ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-[0.97] translate-y-2"
        }`}
      >
        <button
          className="absolute top-3.5 left-3.5 z-20 flex items-center justify-center w-9 h-9 rounded-md bg-white/90 hover:bg-[#F5F4F0] active:scale-90 text-[#161615] transition-all duration-150 cursor-pointer"
          type="button"
          onClick={() => setQuickProduct(null)}
          aria-label="إغلاق"
        >
          <X className="w-4 h-4 stroke-[1.7]" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Studio Image */}
          <div className="aspect-square bg-[#F3F2EE] flex items-center justify-center relative overflow-hidden">
            <LazyImage
              src={product.image || "/img/placeholder.png"}
              alt={product.name}
              blurColor="bg-[#F3F2EE]"
              wrapperClassName="w-full h-full bg-[#F3F2EE]"
              className="w-full h-full object-cover"
            />
            {discount > 0 && (
              <span dir="ltr" className="absolute top-3 right-3 px-2 py-0.5 text-[11px] font-medium bg-[#9E2A2B] text-white z-10">
                -{discount}%
              </span>
            )}
          </div>

          {/* Details */}
          <div className="p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="text-[11px] text-[#6B6963] mb-1">
                  {[product.brand, product.cat].filter(Boolean).join(" · ")}
                </div>
                <h3 className="text-base sm:text-lg font-semibold text-[#161615] leading-snug">
                  {product.name}
                </h3>
              </div>

              <div className="flex items-baseline gap-2.5">
                <span className={`text-lg font-semibold ${hasDiscount ? "text-[#9E2A2B]" : "text-[#161615]"}`}>
                  {formatPrice(product.price)}
                </span>
                {hasDiscount && (
                  <s className="text-xs text-[#6B6963] line-through">
                    {formatPrice(product.old_price)}
                  </s>
                )}
              </div>

              {(specs.material || specs.fit) && (
                <div className="text-xs text-[#6B6963] space-y-1 pt-1 border-t border-[#E7E5DF]">
                  {specs.material && <div>الخامة: <span className="text-[#161615]">{specs.material}</span></div>}
                  {specs.fit && <div>القصة: <span className="text-[#161615]">{specs.fit}</span></div>}
                </div>
              )}

              {/* Sizes */}
              {sizes.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-medium text-[#161615] block">
                    المقاس: {activeSize}
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {sizes.map((sz: string) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`min-w-[38px] h-9 px-2.5 rounded-sm border text-xs font-medium active:scale-95 transition-all duration-150 cursor-pointer ${
                          activeSize === sz
                            ? "border-[#161615] bg-[#161615] text-white"
                            : "border-[#E7E5DF] bg-white text-[#161615] hover:border-[#161615]"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Colors */}
              {colors.length > 0 && (
                <div className="space-y-2">
                  <span className="text-xs font-medium text-[#161615] block">
                    اللون: {activeColor}
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {colors.map((c, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSelectedColor(c.color_name)}
                        className={`w-6 h-6 rounded-full border active:scale-90 transition-all duration-150 cursor-pointer ${
                          activeColor === c.color_name
                            ? "ring-2 ring-[#161615] ring-offset-2 border-black/20 scale-105"
                            : "border-black/20 hover:scale-105"
                        }`}
                        style={{ backgroundColor: c.hex_code }}
                        title={c.color_name}
                        aria-label={c.color_name}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2 pt-2">
              <Button
                className="w-full bg-[#161615] hover:bg-[#2d2d2b] active:scale-[0.985] text-white font-medium h-11 rounded-md text-xs sm:text-sm cursor-pointer transition-all duration-150 gap-1.5"
                onClick={() => {
                  setAddedConfirm(true);
                  addToCart(product, 1, "", activeColor, activeSize);
                  setQuickProduct(null);
                }}
              >
                {addedConfirm ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>تمت الإضافة</span>
                  </>
                ) : (
                  <span>إضافة إلى الحقيبة</span>
                )}
              </Button>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  asChild
                  className="w-full border-[#E7E5DF] hover:border-[#161615] active:scale-[0.985] text-[#161615] text-xs font-medium h-10 rounded-md cursor-pointer transition-all duration-150"
                >
                  <Link href={`/product/${product.id}`} onClick={() => setQuickProduct(null)}>
                    تفاصيل المنتج
                  </Link>
                </Button>

                <Button
                  variant="outline"
                  className="w-full border-[#E7E5DF] hover:border-[#161615] active:scale-[0.985] text-[#161615] text-xs font-medium h-10 rounded-md cursor-pointer flex items-center justify-center gap-1.5 transition-all duration-150"
                  onClick={() => {
                    sendDirectWhatsApp(product, activeSize, activeColor);
                    setQuickProduct(null);
                  }}
                >
                  <WhatsAppIcon className="w-3.5 h-3.5 fill-current shrink-0" />
                  <span>واتساب</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
