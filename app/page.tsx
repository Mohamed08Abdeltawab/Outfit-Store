"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ShieldCheck, RefreshCw, Truck } from "lucide-react";
import { useCart } from "./context/CartContext";
import ProductCard from "./components/ProductCard";
import { ProductCardSkeleton } from "./components/MotionPrimitives";
import ScrollReveal from "./components/ScrollReveal";
import { Button } from "@/components/ui/button";
import LazyImage from "./components/LazyImage";

export default function HomePage() {
  const { products, settings, isProductsLoaded } = useCart();

  const defaultHeroSlide = {
    badge: "كولكشن 2026",
    title: "تشكيلة الموسم الجديد",
    subtitle:
      "قصات نظيفة وخامات طبيعية من القطن المصري والكتان، مصممة للارتداء اليومي والمناسبات.",
    image: "/img/hero-fashion.png",
    button_text: "تسوق الكولكشن",
    button_link: "/shop",
    is_active: true,
  };

  const rawSlides = (settings?.hero_slides || []).filter((s) => s.is_active);
  const activeHeroSlides = rawSlides.length > 0 ? rawSlides : [defaultHeroSlide];
  const [currentSlideIdx, setCurrentSlideIdx] = useState(0);

  useEffect(() => {
    if (activeHeroSlides.length <= 1) return;
    const slideTimer = setInterval(() => {
      setCurrentSlideIdx((prev) => (prev + 1) % activeHeroSlides.length);
    }, 6500);
    return () => clearInterval(slideTimer);
  }, [activeHeroSlides.length, currentSlideIdx]);

  const activeSlide = activeHeroSlides[currentSlideIdx] || defaultHeroSlide;

  const newArrivals = products
    .filter((p) => p.tag === "new" || p.tag === "sale")
    .slice(0, 4);
  const displayNewArrivals =
    newArrivals.length > 0 ? newArrivals : products.slice(0, 4);

  const bestSellers = products
    .filter((p) => p.tag === "best" || p.is_featured)
    .slice(0, 8);
  const displayBestSellers =
    bestSellers.length > 0 ? bestSellers : products.slice(0, 8);

  const categories = [
    {
      href: "/shop?category=tops",
      img: "/img/fashion/linen-oxford-shirt.png",
      title: "تيشيرتات وملابس علوية",
    },
    {
      href: "/shop?category=pants",
      img: "/img/fashion/tailored-chino-pants.png",
      title: "بناطيل",
    },
    {
      href: "/shop?category=dresses-suits",
      img: "/img/fashion/summer-linen-midi-dress.png",
      title: "فساتين وبدل",
    },
    {
      href: "/shop?category=shoes",
      img: "/img/fashion/urban-leather-sneakers.png",
      title: "أحذية",
    },
    {
      href: "/shop?category=bags",
      img: "/img/fashion/structured-leather-handbag.png",
      title: "شنط",
    },
    {
      href: "/shop?category=accessories",
      img: "/img/fashion/minimalist-analog-watch.png",
      title: "إكسسوارات",
    },
  ];

  return (
    <div className="bg-white text-[#161615]">
      {/* Editorial Hero */}
      <section className="bg-[#F5F4F0] border-b border-[#E7E5DF]" id="hero">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Editorial Copy Column */}
            <div className="lg:col-span-5 flex flex-col justify-center px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20 order-2 lg:order-1">
              <div key={currentSlideIdx} className="space-y-5 max-w-md animate-fade-scale">
                {activeSlide.badge && (
                  <span className="text-xs font-semibold text-brand-secondary tracking-wide block">
                    {activeSlide.badge.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "").trim()}
                  </span>
                )}

                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold text-[#161615] leading-[1.2] tracking-tight">
                  {activeSlide.title}
                </h1>

                <p className="text-sm text-[#6B6963] leading-relaxed">
                  {activeSlide.subtitle}
                </p>

                <div className="flex items-center gap-4 pt-2 flex-wrap">
                  <Button
                    asChild
                    className="bg-brand-primary hover:bg-brand-primary active:scale-[0.985] font-medium h-11 px-7 rounded-md text-sm cursor-pointer transition-all duration-200"
                  >
                    <Link href={activeSlide.button_link || "/shop"}>
                      {activeSlide.button_text || "تسوق الكولكشن"}
                    </Link>
                  </Button>

                  <Link
                    href="/shop?filter=sale"
                    prefetch={false}
                    className="group text-sm font-medium text-[#161615] hover:underline underline-offset-4 inline-flex items-center gap-1.5"
                  >
                    <span>العروض الحالية</span>
                    <ArrowLeft className="w-4 h-4 stroke-[1.6] transition-transform duration-200 group-hover:-translate-x-1" />
                  </Link>
                </div>

                {activeHeroSlides.length > 1 && (
                  <div className="flex items-center gap-2 pt-4">
                    {(() => {
                      const maxIndicators = 3;
                      const startIdx = Math.min(
                        Math.max(0, currentSlideIdx - 1),
                        Math.max(0, activeHeroSlides.length - maxIndicators)
                      );
                      return activeHeroSlides
                        .slice(startIdx, startIdx + maxIndicators)
                        .map((_, offset) => {
                          const sIdx = startIdx + offset;
                          return (
                            <button
                              key={sIdx}
                              type="button"
                              onClick={() => setCurrentSlideIdx(sIdx)}
                              className={`h-0.5 transition-all duration-300 cursor-pointer ${
                                sIdx === currentSlideIdx
                                  ? "w-8 bg-brand-primary"
                                  : "w-4 bg-[#D4D1C8] hover:bg-[#6B6963]"
                              }`}
                              aria-label={`شريحة ${sIdx + 1}`}
                            />
                          );
                        });
                    })()}
                  </div>
                )}
              </div>
            </div>

            {/* Editorial Visual Column */}
            <div className="lg:col-span-7 relative min-h-[340px] sm:min-h-[440px] lg:min-h-[540px] bg-[#1C1E1D] overflow-hidden order-1 lg:order-2">
              {activeHeroSlides.map((slide, sIdx) => (
                <div
                  key={sIdx}
                  className={`absolute inset-0 transition-opacity duration-700 ease-out ${
                    sIdx === currentSlideIdx
                      ? "opacity-100 z-10"
                      : "opacity-0 z-0 pointer-events-none"
                  }`}
                >
                  <LazyImage
                    src={slide.image || "/img/hero-fashion.png"}
                    alt={slide.title || "تشكيلة الموسم"}
                    priority={sIdx === 0}
                    blurColor="bg-[#1C1E1D]"
                    wrapperClassName="w-full h-full"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Categories Strip */}
      <section className="py-12 sm:py-16 border-b border-[#E7E5DF]" id="categories">
        <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-baseline justify-between mb-6 sm:mb-8">
            <h2 className="text-lg sm:text-xl font-semibold text-[#161615]">
              تسوق حسب القسم
            </h2>
            <Link
              href="/shop"
              className="group text-xs sm:text-sm font-medium text-[#6B6963] hover:text-[#161615] inline-flex items-center gap-1 transition-colors"
            >
              <span>عرض الكل</span>
              <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {categories.map((cat) => (
              <Link
                key={cat.href}
                href={cat.href}
                prefetch={false}
                className="group block space-y-2.5"
              >
                <div className="aspect-square bg-[#F3F2EE] overflow-hidden">
                  <LazyImage
                    src={cat.img}
                    alt={cat.title}
                    blurColor="bg-[#F3F2EE]"
                    wrapperClassName="w-full h-full bg-[#F3F2EE]"
                    className="w-full h-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                  />
                </div>
                <h3 className="text-xs sm:text-[13px] font-medium text-[#161615] group-hover:underline underline-offset-4 transition-colors">
                  {cat.title}
                </h3>
              </Link>
            ))}
          </div>
        </ScrollReveal>
      </section>

      {/* New Arrivals Grid */}
      <section className="py-12 sm:py-16" id="new-arrivals">
        <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-baseline justify-between mb-6 sm:mb-8">
            <h2 className="text-lg sm:text-xl font-semibold text-[#161615]">
              وصل حديثاً
            </h2>
            <Link
              href="/shop"
              className="group text-xs sm:text-sm font-medium text-[#6B6963] hover:text-[#161615] inline-flex items-center gap-1 transition-colors"
            >
              <span>تسوق الكل</span>
              <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10">
            {!isProductsLoaded
              ? Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : displayNewArrivals.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </ScrollReveal>
      </section>

      {/* Editorial Feature Split Banner */}
      <section className="border-y border-[#E7E5DF] bg-[#F5F4F0]">
        <ScrollReveal className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 items-center">
            <div className="aspect-square bg-[#F3F2EE] overflow-hidden">
              <LazyImage
                src="/img/fashion/satin-evening-dress.png"
                alt="فساتين وبدل"
                blurColor="bg-[#F3F2EE]"
                wrapperClassName="w-full h-full bg-[#F3F2EE]"
                className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03]"
              />
            </div>

            <div className="p-8 sm:p-12 lg:p-16 space-y-4">
              <span className="text-xs font-medium text-[#6B6963] block">
                الفساتين والبدل الرسمية
              </span>
              <h2 className="text-2xl sm:text-3xl font-semibold text-[#161615] leading-snug">
                قطع مصممة للمناسبات والعمل
              </h2>
              <p className="text-sm text-[#6B6963] leading-relaxed max-w-md">
                فساتين كتان وستان وبدل رسمية بتفصيل دقيق وخامات مريحة تمنحك مظهرًا متوازنًا في كل وقت.
              </p>
              <div className="pt-2">
                <Button
                  asChild
                  variant="outline"
                  className="btn-brand-outline active:scale-[0.985] rounded-md h-10 px-6 text-xs sm:text-sm font-medium transition-all duration-200"
                >
                  <Link href="/shop?category=dresses-suits">استكشف التشكيلة</Link>
                </Button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Curated Best Sellers Grid */}
      <section className="py-12 sm:py-16" id="best-sellers">
        <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-baseline justify-between mb-6 sm:mb-8">
            <h2 className="text-lg sm:text-xl font-semibold text-[#161615]">
              الأكثر طلباً
            </h2>
            <Link
              href="/shop?filter=bestseller"
              className="group text-xs sm:text-sm font-medium text-[#6B6963] hover:text-[#161615] inline-flex items-center gap-1 transition-colors"
            >
              <span>عرض المزيد</span>
              <ArrowLeft className="w-3.5 h-3.5 transition-transform duration-200 group-hover:-translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10">
            {!isProductsLoaded
              ? Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)
              : displayBestSellers.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </ScrollReveal>
      </section>

      {/* Restrained Service Strip */}
      <section className="border-t border-[#E7E5DF] bg-[#F5F4F0]/60 py-10 sm:py-12">
        <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            <div className="flex items-start gap-3.5">
              <ShieldCheck className="w-5 h-5 text-[#161615] stroke-[1.5] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#161615]">المعاينة قبل الدفع</h3>
                <p className="text-xs text-[#6B6963] leading-relaxed">
                  افتح الشحنة وتأكد من الخامة والمقاس أمام المندوب قبل الدفع.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <RefreshCw className="w-5 h-5 text-[#161615] stroke-[1.5] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#161615]">استبدال خلال 14 يوماً</h3>
                <p className="text-xs text-[#6B6963] leading-relaxed">
                  إمكانية تغيير المقاس أو الاسترجاع بسهولة خلال أسبوعين من الاستلام.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <Truck className="w-5 h-5 text-[#161615] stroke-[1.5] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-[#161615]">شحن لجميع المحافظات</h3>
                <p className="text-xs text-[#6B6963] leading-relaxed">
                  توصيل سريع خلال 24–48 ساعة للقاهرة والإسكندرية والدلتا.
                </p>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
