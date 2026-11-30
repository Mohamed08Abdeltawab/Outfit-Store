"use client";

import { useState, useEffect, use } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  Heart,
  Ruler,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ZoomIn,
  X,
  Minus,
  Plus,
  Check,
} from "lucide-react";
import { useCart } from "../../context/CartContext";
import ProductCard from "../../components/ProductCard";
import { useAnimatedPresence, useOverlayBehavior } from "../../components/MotionPrimitives";
import ScrollReveal from "../../components/ScrollReveal";
import { Button } from "@/components/ui/button";
import { Product } from "../../../lib/types";
import LazyImage from "../../components/LazyImage";
import { WhatsAppIcon } from "../../components/icons/SocialIcons";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const productId = unwrappedParams.id;

  const {
    products,
    addToCart,
    openCheckoutWithProduct,
    sendDirectWhatsApp,
    isWishlisted,
    toggleWishlist,
    formatPrice,
  } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [openAccordion, setOpenAccordion] = useState<"details" | "shipping" | null>("details");
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const sizeGuidePresence = useAnimatedPresence(isSizeGuideOpen, 220);
  useOverlayBehavior(isSizeGuideOpen, () => setIsSizeGuideOpen(false));

  const lightboxPresence = useAnimatedPresence(isLightboxOpen, 220);
  useOverlayBehavior(isLightboxOpen, () => setIsLightboxOpen(false));

  useEffect(() => {
    const found = products.find((p) => p.id === productId);
    if (found) {
      setProduct(found);
      setLoading(false);
    } else {
      fetch(`/api/products/${productId}`)
        .then((res) => res.json())
        .then((data: any) => {
          if (data.success && data.product) {
            setProduct(data.product);
          } else {
            setProduct(null);
          }
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [productId, products]);

  const images = (() => {
    if (!product) return ["/img/placeholder.png"];
    let list: string[] = [];

    if (Array.isArray(product.images)) {
      list = product.images;
    } else if (typeof product.images === "string") {
      try {
        const parsed = JSON.parse(product.images);
        if (Array.isArray(parsed)) list = parsed;
        else if (typeof parsed === "string") list = [parsed];
      } catch {
        list = [product.image];
      }
    }

    list = list
      .filter((item) => typeof item === "string" && item.trim().length > 0)
      .map((item) => item.trim());

    if (product.image && typeof product.image === "string" && product.image.trim()) {
      const trimmed = product.image.trim();
      if (!list.includes(trimmed)) {
        list.unshift(trimmed);
      }
    }

    list = Array.from(new Set(list));
    return list.length > 0 ? list : ["/img/placeholder.png"];
  })();

  useEffect(() => {
    if (activeImgIndex >= images.length) {
      setActiveImgIndex(0);
    }
  }, [images.length, activeImgIndex]);

  const handleNextImage = () => {
    if (images.length <= 1) return;
    setActiveImgIndex((prev) => (prev + 1) % images.length);
  };

  const handlePrevImage = () => {
    if (images.length <= 1) return;
    setActiveImgIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  useEffect(() => {
    if (images.length <= 1) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (["INPUT", "TEXTAREA", "SELECT"].includes((document.activeElement as HTMLElement)?.tagName)) return;
      if (e.key === "ArrowLeft") handleNextImage();
      else if (e.key === "ArrowRight") handlePrevImage();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [images.length]);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (images.length <= 1) return;
    setTouchStartX(e.touches[0].clientX);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null || images.length <= 1) return;
    const touchEndX = e.changedTouches[0].clientX;
    const diffX = touchStartX - touchEndX;
    if (Math.abs(diffX) > 40) {
      if (diffX > 0) handleNextImage();
      else handlePrevImage();
    }
    setTouchStartX(null);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="h-3 w-48 animate-shimmer rounded-xs mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          <div className="lg:col-span-7 aspect-square animate-shimmer" />
          <div className="lg:col-span-5 space-y-5 pt-2">
            <div className="space-y-2">
              <div className="h-3 w-36 animate-shimmer rounded-xs" />
              <div className="h-7 w-4/5 animate-shimmer rounded-xs" />
              <div className="h-6 w-24 animate-shimmer rounded-xs mt-2" />
            </div>
            <div className="pt-4 border-t border-[#E7E5DF] space-y-2">
              <div className="h-3 w-20 animate-shimmer rounded-xs" />
              <div className="flex gap-2">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="w-7 h-7 rounded-full animate-shimmer" />
                ))}
              </div>
            </div>
            <div className="pt-4 border-t border-[#E7E5DF] space-y-2">
              <div className="h-3 w-20 animate-shimmer rounded-xs" />
              <div className="grid grid-cols-5 gap-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="h-10 animate-shimmer rounded-md" />
                ))}
              </div>
            </div>
            <div className="h-11 w-full animate-shimmer rounded-md mt-4" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="py-28 text-center max-w-md mx-auto px-4 space-y-4 animate-fade-scale">
        <h2 className="text-xl font-semibold text-[#161615]">المنتج غير موجود</h2>
        <p className="text-xs text-[#6B6963]">قد يكون الرابط غير صحيح أو تم إزالة المنتج.</p>
        <Button asChild className="bg-[#161615] hover:bg-[#2d2d2b] text-white font-medium rounded-md px-6 h-10 text-xs">
          <Link href="/shop">العودة إلى المتجر</Link>
        </Button>
      </div>
    );
  }

  const hasDiscount = Boolean(
    product.old_price && Number(product.old_price) > Number(product.price)
  );
  const discount = hasDiscount
    ? Math.round(
        ((Number(product.old_price) - Number(product.price)) / Number(product.old_price)) * 100
      )
    : 0;

  const isFav = isWishlisted(product.id);
  const colors = (product.colors || []).map((c: any) => ({
    ...c,
    color_name: c.color_name || c.name_ar || c.name || "لون",
    hex_code: c.hex_code || c.hex || "#111827",
  }));
  const currentColor =
    selectedColor ||
    (colors[0] ? colors[0].color_name || colors[0].name_ar || colors[0].name : "");

  const sizes =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes
      : Array.isArray(product.specifications?.sizes)
      ? product.specifications.sizes
      : [];
  const currentSize = selectedSize || (sizes.length > 0 ? sizes[0] : "");

  const relatedProducts = products
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.category_id === product.category_id ||
          p.cat === product.cat ||
          p.brand_id === product.brand_id)
    )
    .slice(0, 4);

  const specs = product.specifications || {};
  const isShoes = product.category_id === "shoes";

  function handleAddToBag() {
    if (!product) return;
    addToCart(product, quantity, "", currentColor, currentSize);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1100);
  }

  return (
    <div className="bg-white text-[#161615] pb-24">
      {/* Breadcrumbs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-4">
        <nav className="flex items-center gap-2 text-xs text-[#6B6963] flex-wrap" aria-label="مسار التنقل">
          <Link href="/" className="hover:text-[#161615] transition-colors">
            الرئيسية
          </Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-[#161615] transition-colors">
            المتجر
          </Link>
          <span>/</span>
          <Link
            href={`/shop?category=${encodeURIComponent(product.category_id || product.cat || "")}`}
            className="hover:text-[#161615] transition-colors"
          >
            {product.cat}
          </Link>
          <span>/</span>
          <span className="text-[#161615] font-medium truncate max-w-xs">{product.name}</span>
        </nav>
      </div>

      {/* Main Product Layout */}
      <section>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* Gallery Column */}
            <div className="lg:col-span-7 space-y-3">
              <div
                className="relative aspect-square w-full overflow-hidden bg-[#F3F2EE] flex items-center justify-center select-none touch-pan-y group"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
              >
                <img
                  key={activeImgIndex}
                  src={images[activeImgIndex] || product.image || "/img/placeholder.png"}
                  alt={product.name}
                  className="animate-fade-scale w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02] cursor-zoom-in"
                  onClick={() => setIsLightboxOpen(true)}
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "/img/placeholder.png";
                  }}
                />

                {discount > 0 && (
                  <span
                    dir="ltr"
                    className="absolute top-4 right-4 bg-[#9E2A2B] text-white text-[11px] font-medium px-2.5 py-1 z-10 pointer-events-none"
                  >
                    -{discount}%
                  </span>
                )}

                <button
                  type="button"
                  className="absolute top-4 left-4 z-10 flex items-center justify-center w-9 h-9 rounded-full bg-white/85 hover:bg-white active:scale-90 text-[#161615] transition-all duration-150 cursor-pointer"
                  onClick={() => setIsLightboxOpen(true)}
                  aria-label="تكبير الصورة"
                >
                  <ZoomIn className="w-4 h-4 stroke-[1.6]" />
                </button>

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white active:scale-90 text-[#161615] flex items-center justify-center transition-all duration-150 cursor-pointer z-10 shadow-xs"
                      onClick={handlePrevImage}
                      aria-label="الصورة السابقة"
                    >
                      <ChevronRight className="w-5 h-5 stroke-[1.7]" />
                    </button>

                    <button
                      type="button"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white active:scale-90 text-[#161615] flex items-center justify-center transition-all duration-150 cursor-pointer z-10 shadow-xs"
                      onClick={handleNextImage}
                      aria-label="الصورة التالية"
                    >
                      <ChevronLeft className="w-5 h-5 stroke-[1.7]" />
                    </button>
                  </>
                )}
              </div>

              {images.length > 1 && (
                <div className="flex items-center gap-2.5 overflow-x-auto py-1">
                  {images.map((imgUrl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className={`relative w-16 h-16 bg-[#F3F2EE] shrink-0 transition-all duration-200 cursor-pointer overflow-hidden border active:scale-95 ${
                        activeImgIndex === idx
                          ? "border-[#161615] opacity-100"
                          : "border-transparent opacity-60 hover:opacity-100"
                      }`}
                      onClick={() => setActiveImgIndex(idx)}
                      aria-label={`صورة ${idx + 1}`}
                    >
                      <LazyImage
                        src={imgUrl || "/img/placeholder.png"}
                        alt={`${product.name} - ${idx + 1}`}
                        blurColor="bg-[#F3F2EE]"
                        wrapperClassName="w-full h-full bg-[#F3F2EE]"
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Sticky Purchase Column */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
              <div className="space-y-2">
                <div className="text-xs text-[#6B6963]">
                  {[product.brand, product.cat, specs.gender].filter(Boolean).join(" · ")}
                </div>

                <h1 className="text-xl sm:text-2xl font-semibold text-[#161615] leading-snug">
                  {product.name}
                </h1>

                {product.sub && (
                  <p className="text-xs sm:text-sm text-[#6B6963] leading-relaxed">
                    {product.sub}
                  </p>
                )}

                <div className="flex items-baseline gap-3 pt-1">
                  <span
                    className={`text-xl sm:text-2xl font-semibold ${
                      hasDiscount ? "text-[#9E2A2B]" : "text-[#161615]"
                    }`}
                  >
                    {formatPrice(product.price)}
                  </span>
                  {hasDiscount && (
                    <s className="text-sm text-[#6B6963] line-through">
                      {formatPrice(product.old_price)}
                    </s>
                  )}
                </div>
              </div>

              {/* Colors */}
              {colors.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-[#E7E5DF]">
                  <div className="text-xs text-[#6B6963]">
                    اللون: <span className="text-[#161615] font-medium">{currentColor}</span>
                  </div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    {colors.map((c, i) => (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setSelectedColor(c.color_name)}
                        className={`w-7 h-7 rounded-full border transition-all duration-150 active:scale-90 cursor-pointer ${
                          currentColor === c.color_name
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

              {/* Sizes */}
              {sizes.length > 0 && (
                <div className="space-y-2.5 pt-2 border-t border-[#E7E5DF]">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#6B6963]">
                      {isShoes ? "مقاس الحذاء:" : "المقاس:"}{" "}
                      <span className="text-[#161615] font-medium">{currentSize}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsSizeGuideOpen(true)}
                      className="inline-flex items-center gap-1 text-xs text-[#6B6963] hover:text-[#161615] underline underline-offset-4 cursor-pointer transition-colors"
                    >
                      <Ruler className="w-3.5 h-3.5" />
                      <span>دليل المقاسات</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {sizes.map((sz: string) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setSelectedSize(sz)}
                        className={`h-10 rounded-md border text-xs font-medium active:scale-95 transition-all duration-150 cursor-pointer ${
                          currentSize === sz
                            ? "border-brand-primary bg-brand-primary"
                            : "border-[#E7E5DF] hover:border-brand-primary text-[#161615] bg-white"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity & Action Buttons */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex items-center border border-[#E7E5DF] rounded-md h-11 bg-white shrink-0">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="w-9 h-full flex items-center justify-center text-[#161615] hover:bg-[#F5F4F0] active:scale-90 disabled:opacity-35 transition-all duration-150 cursor-pointer"
                      aria-label="تقليل الكمية"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-8 text-center text-xs font-medium text-[#161615]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => q + 1)}
                      className="w-9 h-full flex items-center justify-center text-[#161615] hover:bg-[#F5F4F0] active:scale-90 transition-all duration-150 cursor-pointer"
                      aria-label="زيادة الكمية"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <Button
                    className="flex-1 bg-brand-primary hover:bg-brand-primary active:scale-[0.985] font-medium h-11 rounded-md text-sm cursor-pointer transition-all duration-150 gap-1.5"
                    onClick={handleAddToBag}
                  >
                    {addedFeedback ? (
                      <>
                        <Check className="w-4 h-4 animate-heart-pop" />
                        <span>تمت الإضافة إلى الحقيبة</span>
                      </>
                    ) : (
                      <span>إضافة إلى الحقيبة</span>
                    )}
                  </Button>

                  <button
                    type="button"
                    onClick={() => toggleWishlist(product.id)}
                    aria-label={isFav ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}
                    className="w-11 h-11 rounded-md border border-[#E7E5DF] hover:border-[#161615] active:scale-90 flex items-center justify-center text-[#161615] transition-all duration-150 cursor-pointer shrink-0"
                  >
                    <Heart
                      key={isFav ? "fav" : "unfav"}
                      className={`w-4 h-4 stroke-[1.6] ${
                        isFav ? "fill-[#161615] animate-heart-pop" : ""
                      }`}
                    />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Button
                    variant="outline"
                    className="w-full btn-brand-outline active:scale-[0.985] font-medium h-10 rounded-md text-xs cursor-pointer transition-all duration-150"
                    onClick={() =>
                      openCheckoutWithProduct(product, {
                        qty: quantity,
                        color: currentColor,
                        size: currentSize,
                      })
                    }
                  >
                    شراء سريع الآن
                  </Button>

                  <Button
                    variant="outline"
                    className="w-full border-[#E7E5DF] hover:border-[#161615] active:scale-[0.985] text-[#161615] font-medium h-10 rounded-md text-xs gap-1.5 cursor-pointer transition-all duration-150"
                    onClick={() => sendDirectWhatsApp(product, currentSize, currentColor)}
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
                    <span>طلب عبر واتساب</span>
                  </Button>
                </div>
              </div>

              {/* Smooth Accordion Details */}
              <div className="border-t border-[#E7E5DF] divide-y divide-[#E7E5DF]">
                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenAccordion(openAccordion === "details" ? null : "details")
                    }
                    className="w-full flex items-center justify-between py-4 text-xs sm:text-sm font-medium text-[#161615] cursor-pointer"
                  >
                    <span>التفاصيل والخامة</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        openAccordion === "details" ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div className="accordion-panel" data-open={openAccordion === "details"}>
                    <div className="accordion-inner">
                      <div className="pb-4 space-y-3 text-xs text-[#6B6963] leading-relaxed">
                        {(product.description || product.overview) && (
                          <p className="whitespace-pre-line">
                            {product.description || product.overview}
                          </p>
                        )}
                        <ul className="space-y-1.5 pt-1">
                          {specs.material && (
                            <li>
                              <span className="text-[#161615] font-medium">الخامة: </span>
                              {specs.material}
                            </li>
                          )}
                          {specs.fit && (
                            <li>
                              <span className="text-[#161615] font-medium">القصة: </span>
                              {specs.fit}
                            </li>
                          )}
                          {specs.season && (
                            <li>
                              <span className="text-[#161615] font-medium">الموسم: </span>
                              {specs.season}
                            </li>
                          )}
                          {specs.dimensions && (
                            <li>
                              <span className="text-[#161615] font-medium">الأبعاد: </span>
                              {specs.dimensions}
                            </li>
                          )}
                          {specs.care && (
                            <li>
                              <span className="text-[#161615] font-medium">العناية: </span>
                              {specs.care}
                            </li>
                          )}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenAccordion(openAccordion === "shipping" ? null : "shipping")
                    }
                    className="w-full flex items-center justify-between py-4 text-xs sm:text-sm font-medium text-[#161615] cursor-pointer"
                  >
                    <span>الشحن والمعاينة والاستبدال</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                        openAccordion === "shipping" ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  <div className="accordion-panel" data-open={openAccordion === "shipping"}>
                    <div className="accordion-inner">
                      <div className="pb-4 space-y-2 text-xs text-[#6B6963] leading-relaxed">
                        <p>يحق لك فتح الشحنة ومعاينة الخامة والمقاس أمام المندوب قبل الدفع.</p>
                        <p>{specs.warranty || "استبدال أو استرجاع مرن خلال 14 يوماً من الاستلام."}</p>
                        <p>التوصيل خلال 24–48 ساعة للقاهرة والجيزة والإسكندرية والدلتا.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Related Products */}
          {relatedProducts.length > 0 && (
            <ScrollReveal className="mt-16 pt-12 border-t border-[#E7E5DF]">
              <div className="flex items-baseline justify-between mb-6 sm:mb-8">
                <h2 className="text-lg sm:text-xl font-semibold text-[#161615]">
                  قطع قد تعجبك
                </h2>
                <Link
                  href="/shop"
                  className="text-xs sm:text-sm font-medium text-[#6B6963] hover:text-[#161615] transition-colors"
                >
                  عرض الكل
                </Link>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10">
                {relatedProducts.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </ScrollReveal>
          )}
        </div>
      </section>

      {/* Size Guide Modal */}
      {sizeGuidePresence.shouldRender && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className={`fixed inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity duration-220 ease-out ${
              sizeGuidePresence.isShown ? "opacity-100" : "opacity-0"
            }`}
            onClick={() => setIsSizeGuideOpen(false)}
          />
          <div
            className={`relative z-10 w-full max-w-lg bg-white rounded-md border border-[#E7E5DF] p-6 shadow-2xl space-y-4 transition-all duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              sizeGuidePresence.isShown
                ? "opacity-100 scale-100 translate-y-0"
                : "opacity-0 scale-[0.97] translate-y-2"
            }`}
          >
            <div className="flex items-center justify-between border-b border-[#E7E5DF] pb-3">
              <h3 className="text-sm font-semibold text-[#161615]">
                {isShoes ? "دليل مقاسات الأحذية (EU)" : "دليل مقاسات الملابس (بالسنتيمتر)"}
              </h3>
              <button
                type="button"
                onClick={() => setIsSizeGuideOpen(false)}
                className="w-8 h-8 rounded-md hover:bg-[#F5F4F0] active:scale-90 flex items-center justify-center cursor-pointer transition-all duration-150"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isShoes ? (
              <table className="w-full text-xs text-right border-collapse">
                <thead>
                  <tr className="border-b border-[#E7E5DF] text-[#6B6963]">
                    <th className="py-2 font-medium">المقاس (EU)</th>
                    <th className="py-2 font-medium">طول القدم (سم)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E5DF]">
                  {[
                    ["39", "24.5 سم"],
                    ["40", "25.0 سم"],
                    ["41", "26.0 سم"],
                    ["42", "26.5 سم"],
                    ["43", "27.5 سم"],
                    ["44", "28.0 سم"],
                    ["45", "29.0 سم"],
                  ].map(([sz, cm]) => (
                    <tr key={sz}>
                      <td className="py-2 font-medium">{sz}</td>
                      <td className="py-2 text-[#6B6963]">{cm}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full text-xs text-right border-collapse">
                <thead>
                  <tr className="border-b border-[#E7E5DF] text-[#6B6963]">
                    <th className="py-2 font-medium">المقاس</th>
                    <th className="py-2 font-medium">محيط الصدر</th>
                    <th className="py-2 font-medium">محيط الخصر</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E5DF]">
                  {[
                    ["XS", "86–90 سم", "70–74 سم"],
                    ["S", "91–96 سم", "75–80 سم"],
                    ["M", "97–102 سم", "81–86 سم"],
                    ["L", "103–108 سم", "87–92 سم"],
                    ["XL", "109–114 سم", "93–98 سم"],
                    ["XXL", "115–120 سم", "99–104 سم"],
                  ].map(([sz, chest, waist]) => (
                    <tr key={sz}>
                      <td className="py-2 font-medium">{sz}</td>
                      <td className="py-2 text-[#6B6963]">{chest}</td>
                      <td className="py-2 text-[#6B6963]">{waist}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxPresence.shouldRender &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={`fixed inset-0 z-[60] bg-black/90 flex flex-col justify-between p-4 sm:p-6 select-none transition-opacity duration-220 ease-out ${
              lightboxPresence.isShown ? "opacity-100" : "opacity-0"
            }`}
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between text-white pb-3 border-b border-white/10">
              <span className="font-medium text-sm">{product.name}</span>
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="w-9 h-9 rounded-md bg-white/10 hover:bg-white/20 active:scale-90 text-white flex items-center justify-center cursor-pointer transition-all duration-150"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative flex-1 min-h-0 overflow-hidden flex items-center justify-center p-4">
              <img
                key={activeImgIndex}
                src={images[activeImgIndex] || product.image || "/img/placeholder.png"}
                alt={product.name}
                className="animate-fade-scale max-h-[78vh] max-w-[90vw] object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/img/placeholder.png";
                }}
              />

              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={handlePrevImage}
                    className="absolute right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 active:scale-90 text-white flex items-center justify-center cursor-pointer transition-all duration-150"
                    aria-label="السابق"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNextImage}
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 active:scale-90 text-white flex items-center justify-center cursor-pointer transition-all duration-150"
                    aria-label="التالي"
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </button>
                </>
              )}
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
