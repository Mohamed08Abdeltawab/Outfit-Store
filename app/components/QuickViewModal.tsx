"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import LazyImage from "./LazyImage";
import { WhatsAppIcon } from "./icons/SocialIcons";

export default function QuickViewModal() {
  const { quickProduct, setQuickProduct, addToCart, sendDirectWhatsApp, formatPrice } = useCart();

  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");

  useEffect(() => {
    setSelectedColor("");
    setSelectedSize("");
  }, [quickProduct?.id]);

  if (!quickProduct) return null;

  const discount = Boolean(
    quickProduct.old_price && Number(quickProduct.old_price) > Number(quickProduct.price)
  )
    ? Math.round(
        ((Number(quickProduct.old_price) - Number(quickProduct.price)) /
          Number(quickProduct.old_price)) *
          100
      )
    : 0;

  const colors = (quickProduct.colors || []).map((c: any) => ({
    ...c,
    color_name: c.color_name || c.name_ar || c.name || "لون",
    hex_code: c.hex_code || c.hex || "#111827",
  }));
  const activeColor =
    selectedColor ||
    (colors[0] ? colors[0].color_name || colors[0].name_ar || colors[0].name : "");

  const sizes =
    Array.isArray(quickProduct.sizes) && quickProduct.sizes.length > 0
      ? quickProduct.sizes
      : Array.isArray(quickProduct.specifications?.sizes)
      ? quickProduct.specifications.sizes
      : [];
  const activeSize = selectedSize || (sizes.length > 0 ? sizes[0] : "");

  const specs = quickProduct.specifications || {};

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity animate-in fade-in duration-200"
        onClick={() => setQuickProduct(null)}
      />

      <div className="relative z-10 w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-neutral-100 overflow-hidden my-auto animate-in zoom-in-95 duration-200">
        <button
          className="absolute top-4 left-4 z-20 flex items-center justify-center w-11 h-11 rounded-full bg-neutral-100 hover:bg-neutral-200 text-neutral-600 transition-colors text-base font-bold cursor-pointer"
          type="button"
          onClick={() => setQuickProduct(null)}
          aria-label="إغلاق"
        >
          ✕
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-5 sm:p-6 items-center">
          {/* Product Image */}
          <div className="aspect-square bg-neutral-100 rounded-2xl p-4 flex items-center justify-center relative overflow-hidden">
            <LazyImage
              src={quickProduct.image || "/img/placeholder.png"}
              alt={quickProduct.name}
              wrapperClassName="max-h-full max-w-full flex items-center justify-center bg-transparent"
              className="max-h-full max-w-full object-contain"
            />
            {quickProduct.badge_text && (
              <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full text-xs font-black bg-lime-400 text-black shadow-xs z-10">
                {quickProduct.badge_text}
              </span>
            )}
          </div>

          {/* Details */}
          <div className="space-y-3.5">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-neutral-500 font-bold mb-1">
                <span>{quickProduct.brand}</span>
                <span>·</span>
                <span>{quickProduct.cat}</span>
              </div>
              <h3 className="text-lg sm:text-xl font-black text-neutral-900 leading-tight">
                {quickProduct.name}
              </h3>
              {quickProduct.sub && (
                <p className="text-xs text-neutral-500 mt-1 line-clamp-2">{quickProduct.sub}</p>
              )}
            </div>

            {/* Price Box */}
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-2xl font-black text-neutral-900">
                {formatPrice(quickProduct.price)}
              </span>
              {Boolean(
                quickProduct.old_price && Number(quickProduct.old_price) > Number(quickProduct.price)
              ) && (
                <s className="text-xs text-neutral-400 line-through">
                  {formatPrice(quickProduct.old_price)}
                </s>
              )}
              {discount > 0 && (
                <Badge className="bg-rose-600 text-white text-[10px] font-bold">وفر {discount}%</Badge>
              )}
            </div>

            {/* Fashion Specs Highlights */}
            {(specs.material || specs.fit || specs.gender || specs.season || specs.dimensions) && (
              <div className="grid grid-cols-2 gap-2 text-[11px] p-2.5 rounded-xl bg-neutral-50 border border-neutral-100">
                {specs.material && (
                  <div>
                    <span className="text-neutral-400 block font-bold">الخامة:</span>
                    <span className="text-neutral-800 font-extrabold">{specs.material}</span>
                  </div>
                )}
                {specs.fit && (
                  <div>
                    <span className="text-neutral-400 block font-bold">القصة:</span>
                    <span className="text-neutral-800 font-extrabold">{specs.fit}</span>
                  </div>
                )}
                {specs.gender && (
                  <div>
                    <span className="text-neutral-400 block font-bold">الفئة:</span>
                    <span className="text-emerald-700 font-extrabold">{specs.gender}</span>
                  </div>
                )}
                {specs.dimensions && (
                  <div>
                    <span className="text-neutral-400 block font-bold">الأبعاد:</span>
                    <span className="text-neutral-800 font-extrabold">{specs.dimensions}</span>
                  </div>
                )}
                {specs.season && (
                  <div>
                    <span className="text-neutral-400 block font-bold">الموسم:</span>
                    <span className="text-neutral-800 font-extrabold">{specs.season}</span>
                  </div>
                )}
              </div>
            )}

            {/* Sizes (if available) */}
            {sizes.length > 0 && (
              <div>
                <span className="text-xs font-bold text-neutral-700 block mb-1.5">
                  المقاس: <strong className="text-emerald-800">{activeSize}</strong>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {sizes.map((sz: string) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`px-2.5 py-1 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                        activeSize === sz
                          ? "border-lime-500 bg-lime-400 text-black shadow-xs"
                          : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-400"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Colors (if available) */}
            {colors.length > 0 && (
              <div>
                <span className="text-xs font-bold text-neutral-700 block mb-1.5">
                  اللون المختار: <strong className="text-emerald-800">{activeColor}</strong>
                </span>
                <div className="flex gap-2">
                  {colors.map((c, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setSelectedColor(c.color_name)}
                      className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                        activeColor === c.color_name ? "border-lime-500 scale-110 shadow-sm" : "border-neutral-200"
                      }`}
                      style={{ backgroundColor: c.hex_code }}
                      title={c.color_name}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="space-y-2 pt-2">
              <Button
                className="w-full bg-lime-400 hover:bg-lime-500 text-black font-extrabold h-11 rounded-xl text-xs sm:text-sm shadow-md shadow-lime-400/20 cursor-pointer"
                onClick={() => {
                  addToCart(quickProduct, 1, "", activeColor, activeSize);
                  setQuickProduct(null);
                }}
              >
                أضف إلى الحقيبة للمعاينة والدفع
              </Button>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  className="w-full bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold h-10 rounded-xl shadow-sm transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  onClick={() => {
                    sendDirectWhatsApp(quickProduct, activeSize, activeColor);
                    setQuickProduct(null);
                  }}
                >
                  <WhatsAppIcon className="w-4 h-4 fill-current shrink-0" />
                  <span>طلب عبر واتساب</span>
                </Button>

                <Button
                  asChild
                  className="w-full bg-neutral-900 hover:bg-black text-white text-xs font-bold h-10 rounded-xl shadow-sm transition-colors cursor-pointer"
                >
                  <Link href={`/product/${quickProduct.id}`} onClick={() => setQuickProduct(null)}>
                    تفاصيل القطعة بالكامل ↗
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
