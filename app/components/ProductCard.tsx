"use client";

import Link from "next/link";
import { Heart, Eye, Plus } from "lucide-react";
import { useCart } from "../context/CartContext";
import { Product } from "../../lib/types";
import LazyImage from "./LazyImage";

export default function ProductCard({ product }: { product: Product }) {
  const {
    wishlist,
    toggleWishlist,
    addToCart,
    setQuickProduct,
    formatPrice,
  } = useCart();

  if (!product) return null;

  const isFav = wishlist.includes(product.id);
  const hasDiscount = Boolean(
    product.old_price && Number(product.old_price) > Number(product.price)
  );
  const discount = hasDiscount
    ? Math.round(
        ((Number(product.old_price) - Number(product.price)) /
          Number(product.old_price)) *
          100
      )
    : 0;

  const sizes =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes
      : Array.isArray(product.specifications?.sizes)
      ? product.specifications.sizes
      : [];

  const colors = product.colors || [];

  return (
    <article className="group flex flex-col">
      {/* Studio Image Frame */}
      <div className="relative aspect-square w-full overflow-hidden bg-[#F3F2EE]">
        <Link
          href={`/product/${product.id}`}
          prefetch={false}
          className="block w-full h-full"
        >
          <LazyImage
            src={product.image || "/img/placeholder.png"}
            alt={product.name}
            blurColor="bg-[#F3F2EE]"
            wrapperClassName="w-full h-full bg-[#F3F2EE]"
            className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
          />
        </Link>

        {/* Minimal Top-Right Tag (Only Discount or New) */}
        {(discount > 0 || product.tag === "new") && (
          <div className="absolute top-2.5 right-2.5 z-10 pointer-events-none flex flex-col gap-1">
            {discount > 0 ? (
              <span
                dir="ltr"
                className="bg-[#9E2A2B] text-white text-[10px] font-medium px-2 py-0.5 tracking-wide"
              >
                -{discount}%
              </span>
            ) : (
              <span className="bg-white/90 text-[#161615] text-[10px] font-medium px-2 py-0.5 tracking-wide">
                جديد
              </span>
            )}
          </div>
        )}

        {/* Wishlist Toggle */}
        <button
          type="button"
          className={`absolute top-2.5 left-2.5 z-10 flex items-center justify-center w-8 h-8 rounded-full bg-white/85 hover:bg-white active:scale-90 backdrop-blur-xs transition-all duration-200 cursor-pointer ${
            isFav
              ? "text-[#161615]"
              : "text-[#6B6963] hover:text-[#161615]"
          }`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWishlist(product.id);
          }}
          aria-label={isFav ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
        >
          <Heart
            key={isFav ? "fav" : "unfav"}
            className={`w-4 h-4 stroke-[1.6] transition-transform duration-200 ${
              isFav ? "fill-[#161615] animate-heart-pop" : "group-hover:scale-105"
            }`}
          />
        </button>

        {/* Mobile Quick Add / Quick View */}
        <div className="absolute bottom-2.5 left-2.5 flex items-center gap-1.5 sm:hidden z-10">
          <button
            type="button"
            className="flex items-center justify-center w-8 h-8 rounded-full bg-white/90 text-[#161615] shadow-xs active:scale-90 transition-transform duration-150 cursor-pointer"
            title="نظرة سريعة"
            aria-label="نظرة سريعة"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setQuickProduct(product);
            }}
          >
            <Eye className="w-3.5 h-3.5 stroke-[1.7]" />
          </button>
          <button
            type="button"
            className="flex items-center justify-center w-8 h-8 rounded-full bg-brand-primary hover:bg-brand-primary shadow-xs active:scale-90 transition-transform duration-150 cursor-pointer"
            title="إضافة سريعة"
            aria-label="إضافة سريعة إلى الحقيبة"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (sizes.length > 0) {
                setQuickProduct(product);
              } else {
                addToCart(product, 1);
              }
            }}
          >
            <Plus className="w-4 h-4 stroke-[1.8]" />
          </button>
        </div>

        {/* Desktop Hover Quick-Add Size Bar */}
        <div className="hidden sm:flex flex-col gap-1.5 absolute inset-x-0 bottom-0 z-10 bg-white/95 backdrop-blur-xs border-t border-[#E7E5DF] px-3 py-2.5 translate-y-full opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-250 ease-[cubic-bezier(0.22,1,0.36,1)]">
          {sizes.length > 0 ? (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 flex-wrap">
                {sizes.slice(0, 6).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      addToCart(product, 1, "", undefined, sz);
                    }}
                    className="min-w-[26px] h-6 px-1.5 text-[11px] font-medium text-[#161615] hover:bg-brand-primary active:scale-90 rounded-xs transition-all duration-150 cursor-pointer"
                    title={`إضافة مقاس ${sz}`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setQuickProduct(product);
                }}
                className="text-[#6B6963] hover:text-[#161615] active:scale-90 transition-all duration-150 shrink-0 cursor-pointer p-1"
                title="نظرة سريعة"
                aria-label="نظرة سريعة"
              >
                <Eye className="w-4 h-4 stroke-[1.6]" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  addToCart(product, 1);
                }}
                className="flex-1 text-right text-xs font-medium text-[#161615] hover:opacity-70 active:scale-[0.98] transition-all duration-150 cursor-pointer"
              >
                + إضافة إلى الحقيبة
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setQuickProduct(product);
                }}
                className="text-[#6B6963] hover:text-[#161615] active:scale-90 transition-all duration-150 cursor-pointer p-1"
                title="نظرة سريعة"
                aria-label="نظرة سريعة"
              >
                <Eye className="w-4 h-4 stroke-[1.6]" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Minimal Product Info Below Image */}
      <div className="pt-3 space-y-1.5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-xs sm:text-[13px] font-medium text-[#161615] leading-snug line-clamp-1">
            <Link
              href={`/product/${product.id}`}
              prefetch={false}
              className="hover:underline underline-offset-4 transition-colors"
            >
              {product.name}
            </Link>
          </h3>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <span
              className={`text-xs sm:text-[13px] font-semibold ${
                hasDiscount ? "text-[#9E2A2B]" : "text-[#161615]"
              }`}
            >
              {formatPrice(product.price)}
            </span>
            {hasDiscount && (
              <s className="text-[11px] text-[#6B6963] line-through">
                {formatPrice(product.old_price)}
              </s>
            )}
          </div>

          {colors.length > 0 && (
            <div className="flex items-center gap-1 shrink-0">
              {colors.slice(0, 4).map((c: any, i) => (
                <span
                  key={i}
                  className="w-2.5 h-2.5 rounded-full border border-black/15 transition-transform duration-150 group-hover:scale-110"
                  style={{ backgroundColor: c.hex_code || c.hex }}
                  title={c.color_name || c.name_ar || c.name}
                />
              ))}
              {colors.length > 4 && (
                <span className="text-[10px] text-[#6B6963]">
                  +{colors.length - 4}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
