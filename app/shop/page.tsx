"use client";

import { useState, useEffect, Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/ProductCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CLOTHING_SIZES,
  SHOE_SIZES,
  FASHION_CATEGORIES,
  PREDEFINED_COLORS,
} from "../../lib/types";

function ShopContent() {
  const { products, brands, settings } = useCart();
  const searchParams = useSearchParams();

  const categoryParam = searchParams.get("category");
  const brandParam = searchParams.get("brand");
  const filterParam = searchParams.get("filter");
  const searchUrlParam = searchParams.get("search");

  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [activeGender, setActiveGender] = useState<string>("all");
  const [activeBrand, setActiveBrand] = useState<string>("all");
  const [activeSize, setActiveSize] = useState<string>("all");
  const [activeColor, setActiveColor] = useState<string>("all");
  const [onlyOnSale, setOnlyOnSale] = useState<boolean>(false);
  const [activeSort, setActiveSort] = useState<string>("featured");
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    if (categoryParam) {
      const matched = FASHION_CATEGORIES.find(
        (c) =>
          c.id === categoryParam ||
          c.name === categoryParam ||
          c.name_en.toLowerCase() === categoryParam.toLowerCase()
      );
      setActiveCategory(matched ? matched.id : categoryParam);
    } else {
      setActiveCategory("all");
    }

    if (brandParam) {
      setActiveBrand(brandParam);
    }

    if (filterParam === "bestseller") {
      setActiveSort("bestseller");
      setOnlyOnSale(false);
    } else if (filterParam === "top-rated") {
      setActiveSort("rating");
      setOnlyOnSale(false);
    } else if (filterParam === "sale") {
      setOnlyOnSale(true);
    }

    if (searchUrlParam) {
      setSearchQuery(searchUrlParam);
    }
  }, [categoryParam, brandParam, filterParam, searchUrlParam]);

  // Clear incompatible size when switching between shoes, clothing, and bags/accessories
  function handleCategoryChange(catId: string) {
    setActiveCategory(catId);
    setActiveSize("all");
  }

  const filtered = useMemo(() => {
    let list = [...products];

    if (activeCategory !== "all") {
      list = list.filter((p) => {
        return p.category_id === activeCategory || (p.cat && p.cat.includes(activeCategory));
      });
    }

    if (activeGender !== "all") {
      list = list.filter((p) => {
        const g = (p.specifications?.gender || "").toLowerCase();
        if (activeGender === "men") return g.includes("رجالي") || g.includes("للجنسين");
        if (activeGender === "women") return g.includes("حريمي") || g.includes("للجنسين");
        if (activeGender === "unisex") return g.includes("للجنسين");
        return true;
      });
    }

    if (onlyOnSale) {
      list = list.filter(
        (p) => (p.old_price && Number(p.old_price) > Number(p.price)) || p.tag === "sale"
      );
    }

    if (activeBrand !== "all") {
      list = list.filter((p) => {
        return (
          (p.brand_id && p.brand_id.toLowerCase() === activeBrand.toLowerCase()) ||
          (p.brand && p.brand.toLowerCase().includes(activeBrand.toLowerCase()))
        );
      });
    }

    if (activeSize !== "all") {
      list = list.filter((p) => {
        const sizes = Array.isArray(p.sizes)
          ? p.sizes
          : Array.isArray(p.specifications?.sizes)
          ? p.specifications.sizes
          : [];
        return sizes.includes(activeSize);
      });
    }

    if (activeColor !== "all") {
      list = list.filter((p) => {
        const colors = p.colors || [];
        return colors.some((c: any) => {
          const cId = c.color_id || c.id || "";
          const cName = c.color_name || c.name_ar || c.name || "";
          return cId === activeColor || cName.includes(activeColor);
        });
      });
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter((p) => {
        return (
          (p.name && p.name.toLowerCase().includes(q)) ||
          (p.sub && p.sub.toLowerCase().includes(q)) ||
          (p.cat && p.cat.toLowerCase().includes(q)) ||
          (p.brand && p.brand.toLowerCase().includes(q)) ||
          (p.description && p.description.toLowerCase().includes(q)) ||
          (p.specifications?.material && String(p.specifications.material).toLowerCase().includes(q))
        );
      });
    }

    if (activeSort === "price-low") {
      list.sort((a, b) => a.price - b.price);
    } else if (activeSort === "price-high") {
      list.sort((a, b) => b.price - a.price);
    } else if (activeSort === "rating") {
      list.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (activeSort === "bestseller") {
      list.sort((a, b) => (b.reviews || 0) - (a.reviews || 0));
    }

    return list;
  }, [
    products,
    activeCategory,
    activeGender,
    onlyOnSale,
    activeBrand,
    activeSize,
    activeColor,
    searchQuery,
    activeSort,
  ]);

  function resetFilters() {
    setActiveCategory("all");
    setActiveGender("all");
    setActiveBrand("all");
    setActiveSize("all");
    setActiveColor("all");
    setOnlyOnSale(false);
    setActiveSort("featured");
    setSearchQuery("");
  }

  const showClothingSizes =
    activeCategory === "all" ||
    activeCategory === "tops" ||
    activeCategory === "pants" ||
    activeCategory === "dresses-suits";
  const showShoeSizes = activeCategory === "all" || activeCategory === "shoes";
  const storeName = settings?.store_name || "أوتفيت ستور";

  const hasActiveFilters =
    activeCategory !== "all" ||
    activeGender !== "all" ||
    activeBrand !== "all" ||
    activeSize !== "all" ||
    activeColor !== "all" ||
    onlyOnSale ||
    Boolean(searchQuery) ||
    activeSort !== "featured";

  return (
    <div className="pb-16">
      {/* Shop Page Banner */}
      <section className="bg-gradient-to-b from-[#0d1210] to-[#141c18] text-white py-10 sm:py-14 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <nav className="flex items-center gap-2 text-xs text-neutral-400 font-semibold" aria-label="مسار التنقل">
            <Link href="/" className="hover:text-lime-400 transition-colors">
              الرئيسية
            </Link>
            <span>/</span>
            <span className="text-white">المتجر وجميع المنتجات</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <Badge className="bg-lime-400/20 text-lime-400 border-lime-400/30 text-xs font-bold mb-2">
                كتالوج الأزياء والموضة 2026
              </Badge>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight">
                تشكيلات <span className="text-lime-400">{storeName}</span> العصرية
              </h1>
              <p className="text-xs sm:text-sm text-neutral-300 mt-1 max-w-xl">
                تصفح جميع الملابس، الفساتين والبدل، الأحذية، الشنط والإكسسوارات مع ميزة المعاينة قبل الدفع والاستبدال السهل خلال 14 يوماً.
              </p>
            </div>

            <div className="w-full md:w-80 relative">
              <input
                type="search"
                placeholder="ابحث بالاسم، الخامة، الماركة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-11 px-4 pr-10 rounded-full bg-white/10 border border-white/15 text-white placeholder-neutral-400 text-xs outline-none focus:ring-2 focus:ring-lime-400"
              />
              <svg
                className="w-4 h-4 text-lime-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <circle cx="11" cy="11" r="8"></circle>
                <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Filter Bar */}
      <section className="top-0 sm:sticky sm:top-20 z-30 bg-white/95 backdrop-blur-md border-b border-neutral-200 py-3 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2.5">
          {/* Categories Horizontal Scroll */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            <span className="text-xs font-bold text-neutral-400 shrink-0 ml-1">الأقسام:</span>
            <button
              type="button"
              onClick={() => handleCategoryChange("all")}
              className={`px-3.5 py-2 min-h-[38px] rounded-full text-xs font-bold shrink-0 transition-all flex items-center justify-center cursor-pointer ${
                activeCategory === "all"
                  ? "bg-lime-400 text-black shadow-xs"
                  : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
              }`}
            >
              جميع المنتجات
            </button>
            {FASHION_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`px-3.5 py-2 min-h-[38px] rounded-full text-xs font-bold shrink-0 transition-all flex items-center justify-center cursor-pointer ${
                  activeCategory === cat.id
                    ? "bg-lime-400 text-black shadow-xs"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Sub Row 1: Gender, Sale, Brand, Color, Sort */}
          <div className="flex items-center justify-between gap-3 flex-wrap pt-1 border-t border-neutral-100 text-xs">
            {/* Gender & Sale Filters */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-bold text-neutral-400">الفئة:</span>
              {[
                { id: "all", label: "الكل" },
                { id: "men", label: "رجالي" },
                { id: "women", label: "حريمي" },
                { id: "unisex", label: "للجنسين" },
              ].map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setActiveGender(g.id)}
                  className={`px-3 py-1.5 min-h-[34px] rounded-lg font-bold transition-all flex items-center justify-center cursor-pointer ${
                    activeGender === g.id
                      ? "bg-neutral-900 text-white"
                      : "text-neutral-600 hover:bg-neutral-100"
                  }`}
                >
                  {g.label}
                </button>
              ))}

              <button
                type="button"
                onClick={() => setOnlyOnSale(!onlyOnSale)}
                className={`px-3 py-1.5 min-h-[34px] rounded-lg font-bold transition-all flex items-center justify-center cursor-pointer border ${
                  onlyOnSale
                    ? "bg-rose-600 text-white border-rose-600"
                    : "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
                }`}
              >
                💥 تخفيضات فقط
              </button>
            </div>

            {/* Brand & Color Filters */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-neutral-400">الماركة:</span>
                <select
                  value={activeBrand}
                  onChange={(e) => setActiveBrand(e.target.value)}
                  className="h-9 px-2.5 rounded-lg border border-neutral-200 bg-white text-xs font-bold text-neutral-800 outline-none cursor-pointer"
                >
                  <option value="all">جميع الماركات</option>
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="font-bold text-neutral-400">اللون:</span>
                <select
                  value={activeColor}
                  onChange={(e) => setActiveColor(e.target.value)}
                  className="h-9 px-2.5 rounded-lg border border-neutral-200 bg-white text-xs font-bold text-neutral-800 outline-none cursor-pointer"
                >
                  <option value="all">جميع الألوان</option>
                  {PREDEFINED_COLORS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Sort & Reset */}
            <div className="flex items-center gap-2 mr-auto">
              <span className="font-bold text-neutral-400">الترتيب:</span>
              <select
                value={activeSort}
                onChange={(e) => setActiveSort(e.target.value)}
                className="h-9 px-3 rounded-lg border border-neutral-200 bg-white text-xs font-bold text-neutral-800 outline-none focus:ring-1 focus:ring-lime-400 cursor-pointer"
              >
                <option value="featured">المقترح والمميز</option>
                <option value="bestseller">الأكثر طلباً ومبيعاً</option>
                <option value="rating">الأعلى تقييماً</option>
                <option value="price-low">السعر: من الأقل للأعلى</option>
                <option value="price-high">السعر: من الأعلى للأقل</option>
              </select>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="min-h-[36px] flex items-center text-xs font-bold text-rose-500 hover:underline mr-2 cursor-pointer"
                >
                  إعادة تعيين
                </button>
              )}
            </div>
          </div>

          {/* Sub Row 2: Category-Aware Size Filters */}
          {(showClothingSizes || showShoeSizes) && (
            <div className="flex items-center gap-4 flex-wrap pt-1 text-xs border-t border-neutral-100">
              {showClothingSizes && (
                <div className="flex items-center gap-1 flex-wrap">
                  <span className="font-bold text-neutral-400">مقاسات الملابس:</span>
                  <button
                    type="button"
                    onClick={() => setActiveSize("all")}
                    className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                      activeSize === "all"
                        ? "bg-lime-400 text-black"
                        : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                    }`}
                  >
                    الكل
                  </button>
                  {CLOTHING_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setActiveSize(activeSize === sz ? "all" : sz)}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                        activeSize === sz
                          ? "bg-lime-400 text-black"
                          : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              )}

              {showShoeSizes && (
                <div className="flex items-center gap-1 flex-wrap">
                  <span className="font-bold text-neutral-400">مقاسات الأحذية:</span>
                  {activeCategory === "shoes" && (
                    <button
                      type="button"
                      onClick={() => setActiveSize("all")}
                      className={`px-2 py-1 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                        activeSize === "all"
                          ? "bg-lime-400 text-black"
                          : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                      }`}
                    >
                      الكل
                    </button>
                  )}
                  {SHOE_SIZES.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setActiveSize(activeSize === sz ? "all" : sz)}
                      className={`px-2.5 py-1 rounded text-[11px] font-bold cursor-pointer transition-colors ${
                        activeSize === sz
                          ? "bg-lime-400 text-black"
                          : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Product Results */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="flex items-center justify-between mb-6 text-xs text-neutral-500 font-semibold">
          <span>
            عرض {filtered.length} من أصل {products.length} منتج متوفر
          </span>
        </div>

        {filtered.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-3xl border border-neutral-200 p-8">
            <div className="text-5xl mb-3">🔍</div>
            <h3 className="font-extrabold text-lg text-neutral-900 mb-1">
              لم يتم العثور على منتجات مطابقة
            </h3>
            <p className="text-xs text-neutral-500 max-w-sm mx-auto mb-5">
              جرّب تغيير فئة البحث أو المقاس أو مسح الفلاتر المحددة لاستعراض التشكيلات المتاحة.
            </p>
            <Button
              className="bg-lime-400 hover:bg-lime-500 text-black font-extrabold rounded-full px-6 cursor-pointer"
              onClick={resetFilters}
            >
              إعادة تعيين جميع الفلاتر
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center">
          <div className="text-3xl mb-2">🛍️</div>
          <p className="text-sm font-bold text-neutral-600">جاري تحميل تشكيلة الأزياء...</p>
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
