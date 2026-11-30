"use client";

import { useState, useEffect, Suspense, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { SlidersHorizontal, Search, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/ProductCard";
import {
  ProductCardSkeleton,
  useAnimatedPresence,
  useOverlayBehavior,
} from "../components/MotionPrimitives";
import { Button } from "@/components/ui/button";
import {
  CLOTHING_SIZES,
  SHOE_SIZES,
  FASHION_CATEGORIES,
  PREDEFINED_COLORS,
} from "../../lib/types";

function ShopContent() {
  const { products, brands, isProductsLoaded } = useCart();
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
  const [isFilterOpen, setIsFilterOpen] = useState<boolean>(false);

  const filterDrawerPresence = useAnimatedPresence(isFilterOpen, 260);
  useOverlayBehavior(isFilterOpen, () => setIsFilterOpen(false));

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

  function handleCategoryChange(catId: string) {
    setActiveCategory(catId);
    setActiveSize("all");
  }

  const filtered = useMemo(() => {
    let list = [...products];

    if (activeCategory !== "all") {
      list = list.filter((p) => {
        return (
          p.category_id === activeCategory ||
          (p.cat && p.cat.includes(activeCategory))
        );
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
        const sizes =
          Array.isArray(p.sizes) && p.sizes.length > 0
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
          (p.specifications?.material &&
            String(p.specifications.material).toLowerCase().includes(q))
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

  const activeFilterCount =
    (activeGender !== "all" ? 1 : 0) +
    (activeBrand !== "all" ? 1 : 0) +
    (activeSize !== "all" ? 1 : 0) +
    (activeColor !== "all" ? 1 : 0) +
    (onlyOnSale ? 1 : 0);

  const hasAnyFilter = activeFilterCount > 0 || activeCategory !== "all" || Boolean(searchQuery);

  const activeCategoryName =
    activeCategory === "all"
      ? "جميع القطع"
      : FASHION_CATEGORIES.find((c) => c.id === activeCategory)?.name || "المنتجات";

  return (
    <div className="bg-white text-[#161615] pb-20">
      {/* Minimal Editorial Header */}
      <section className="bg-[#F5F4F0] border-b border-[#E7E5DF] py-8 sm:py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <nav className="flex items-center gap-2 text-xs text-[#6B6963]" aria-label="مسار التنقل">
            <Link href="/" className="hover:text-[#161615] transition-colors">
              الرئيسية
            </Link>
            <span>/</span>
            <span className="text-[#161615] font-medium">{activeCategoryName}</span>
          </nav>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-semibold text-[#161615]">
                {activeCategoryName}
              </h1>
              <p className="text-xs text-[#6B6963]">
                {isProductsLoaded ? `${filtered.length} قطعة متوفرة` : "جاري تحميل الكولكشن..."}
              </p>
            </div>

            <div className="w-full sm:w-72 relative">
              <input
                type="search"
                placeholder="ابحث بالاسم أو الخامة..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pr-9 pl-3 rounded-md bg-white border border-[#E7E5DF] text-xs text-[#161615] placeholder-[#6B6963] outline-none focus:border-[#161615] transition-colors"
              />
              <Search className="w-4 h-4 text-[#6B6963] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Category + Filter & Sort Toolbar */}
      <section className="sticky top-16 z-30 bg-white/95 backdrop-blur-md border-b border-[#E7E5DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Categories Row */}
          <div className="flex items-center gap-5 overflow-x-auto no-scrollbar py-3 text-xs sm:text-[13px] border-b border-[#E7E5DF]/70">
            <button
              type="button"
              onClick={() => handleCategoryChange("all")}
              className={`shrink-0 pb-1 border-b transition-all duration-200 cursor-pointer ${
                activeCategory === "all"
                  ? "text-[#161615] border-[#161615] font-semibold"
                  : "text-[#6B6963] border-transparent hover:text-[#161615]"
              }`}
            >
              الكل
            </button>
            {FASHION_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleCategoryChange(cat.id)}
                className={`shrink-0 pb-1 border-b transition-all duration-200 cursor-pointer ${
                  activeCategory === cat.id
                    ? "text-[#161615] border-[#161615] font-semibold"
                    : "text-[#6B6963] border-transparent hover:text-[#161615]"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Filter Button & Sort Bar */}
          <div className="flex items-center justify-between gap-3 py-2.5">
            <div className="flex items-center gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => setIsFilterOpen(true)}
                className="inline-flex items-center gap-2 h-9 px-3.5 rounded-md border border-[#E7E5DF] hover:border-[#161615] active:scale-[0.97] bg-white text-xs font-medium text-[#161615] transition-all duration-150 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5 stroke-[1.7]" />
                <span>تصفية</span>
                {activeFilterCount > 0 && (
                  <span className="animate-badge-pop min-w-[18px] h-[18px] px-1 rounded-full bg-[#161615] text-white text-[10px] flex items-center justify-center">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              {activeGender !== "all" && (
                <button
                  type="button"
                  onClick={() => setActiveGender("all")}
                  className="animate-fade-scale inline-flex items-center gap-1 h-8 px-2.5 rounded-md bg-[#F5F4F0] hover:bg-[#E7E5DF] active:scale-95 text-[11px] font-medium text-[#161615] transition-all duration-150 cursor-pointer"
                >
                  <span>
                    {activeGender === "men"
                      ? "رجالي"
                      : activeGender === "women"
                      ? "حريمي"
                      : "للجنسين"}
                  </span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {activeSize !== "all" && (
                <button
                  type="button"
                  onClick={() => setActiveSize("all")}
                  className="animate-fade-scale inline-flex items-center gap-1 h-8 px-2.5 rounded-md bg-[#F5F4F0] hover:bg-[#E7E5DF] active:scale-95 text-[11px] font-medium text-[#161615] transition-all duration-150 cursor-pointer"
                >
                  <span>مقاس {activeSize}</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {activeColor !== "all" && (
                <button
                  type="button"
                  onClick={() => setActiveColor("all")}
                  className="animate-fade-scale inline-flex items-center gap-1 h-8 px-2.5 rounded-md bg-[#F5F4F0] hover:bg-[#E7E5DF] active:scale-95 text-[11px] font-medium text-[#161615] transition-all duration-150 cursor-pointer"
                >
                  <span>
                    {PREDEFINED_COLORS.find((c) => c.id === activeColor)?.name || activeColor}
                  </span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {onlyOnSale && (
                <button
                  type="button"
                  onClick={() => setOnlyOnSale(false)}
                  className="animate-fade-scale inline-flex items-center gap-1 h-8 px-2.5 rounded-md bg-[#9E2A2B]/10 hover:bg-[#9E2A2B]/15 active:scale-95 text-[11px] font-medium text-[#9E2A2B] transition-all duration-150 cursor-pointer"
                >
                  <span>تخفيضات</span>
                  <X className="w-3 h-3" />
                </button>
              )}
              {hasAnyFilter && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="text-[11px] text-[#6B6963] hover:text-[#161615] underline underline-offset-4 px-1 cursor-pointer transition-colors"
                >
                  مسح الكل
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <label htmlFor="shop-sort" className="text-xs text-[#6B6963] hidden sm:inline">
                ترتيب:
              </label>
              <select
                id="shop-sort"
                value={activeSort}
                onChange={(e) => setActiveSort(e.target.value)}
                className="h-9 px-2.5 rounded-md border border-[#E7E5DF] bg-white text-xs font-medium text-[#161615] outline-none cursor-pointer transition-colors focus:border-[#161615]"
              >
                <option value="featured">المقترح</option>
                <option value="bestseller">الأكثر طلباً</option>
                <option value="price-low">السعر: الأقل للأعلى</option>
                <option value="price-high">السعر: الأعلى للأقل</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Product Grid */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {!isProductsLoaded ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-20 text-center bg-[#F5F4F0] rounded-md border border-[#E7E5DF] p-8 space-y-4 animate-fade-scale">
            <h3 className="font-semibold text-base text-[#161615]">
              لم يتم العثور على قطع مطابقة
            </h3>
            <p className="text-xs text-[#6B6963] max-w-sm mx-auto">
              جرّب تعديل الفلاتر أو البحث بكلمة أخرى لاستعراض القطع المتوفرة.
            </p>
            <Button
              className="bg-[#161615] hover:bg-[#2d2d2b] active:scale-[0.985] text-white font-medium rounded-md px-6 h-10 text-xs cursor-pointer transition-all duration-150"
              onClick={resetFilters}
            >
              إعادة تعيين الفلاتر
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10">
            {filtered.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </main>

      {/* Slide-Over Filter Drawer */}
      {filterDrawerPresence.shouldRender && (
        <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true">
          <div
            className={`fixed inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity duration-250 ease-out ${
              filterDrawerPresence.isShown ? "opacity-100" : "opacity-0"
            }`}
            onClick={() => setIsFilterOpen(false)}
          />
          <aside
            className={`fixed inset-y-0 right-0 z-50 w-full max-w-sm bg-white shadow-2xl flex flex-col border-l border-[#E7E5DF] transition-transform duration-280 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              filterDrawerPresence.isShown ? "translate-x-0" : "translate-x-full"
            }`}
          >
            <div className="flex items-center justify-between px-5 h-16 border-b border-[#E7E5DF]">
              <span className="font-semibold text-sm text-[#161615]">تصفية المنتجات</span>
              <button
                type="button"
                onClick={() => setIsFilterOpen(false)}
                className="w-9 h-9 rounded-md hover:bg-[#F5F4F0] active:scale-90 flex items-center justify-center text-[#161615] transition-all duration-150 cursor-pointer"
                aria-label="إغلاق التصفية"
              >
                <X className="w-4 h-4 stroke-[1.7]" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-6">
              {/* Gender */}
              <div className="space-y-2.5">
                <span className="text-xs font-semibold text-[#161615] block">الفئة</span>
                <div className="grid grid-cols-2 gap-2">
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
                      className={`h-9 rounded-md border text-xs font-medium active:scale-[0.97] transition-all duration-150 cursor-pointer ${
                        activeGender === g.id
                          ? "bg-[#161615] border-[#161615] text-white"
                          : "bg-white border-[#E7E5DF] text-[#161615] hover:border-[#161615]"
                      }`}
                    >
                      {g.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* On Sale */}
              <div className="pt-4 border-t border-[#E7E5DF]">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-semibold text-[#161615]">العروض والتخفيضات فقط</span>
                  <input
                    type="checkbox"
                    checked={onlyOnSale}
                    onChange={(e) => setOnlyOnSale(e.target.checked)}
                    className="w-4 h-4 accent-[#161615] cursor-pointer"
                  />
                </label>
              </div>

              {/* Clothing Sizes */}
              {showClothingSizes && (
                <div className="space-y-2.5 pt-4 border-t border-[#E7E5DF]">
                  <span className="text-xs font-semibold text-[#161615] block">مقاس الملابس</span>
                  <div className="flex flex-wrap gap-2">
                    {CLOTHING_SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setActiveSize(activeSize === sz ? "all" : sz)}
                        className={`min-w-[44px] h-9 px-3 rounded-md border text-xs font-medium active:scale-95 cursor-pointer transition-all duration-150 ${
                          activeSize === sz
                            ? "bg-[#161615] border-[#161615] text-white"
                            : "bg-white border-[#E7E5DF] text-[#161615] hover:border-[#161615]"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Shoe Sizes */}
              {showShoeSizes && (
                <div className="space-y-2.5 pt-4 border-t border-[#E7E5DF]">
                  <span className="text-xs font-semibold text-[#161615] block">مقاس الأحذية</span>
                  <div className="flex flex-wrap gap-2">
                    {SHOE_SIZES.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setActiveSize(activeSize === sz ? "all" : sz)}
                        className={`min-w-[44px] h-9 px-3 rounded-md border text-xs font-medium active:scale-95 cursor-pointer transition-all duration-150 ${
                          activeSize === sz
                            ? "bg-[#161615] border-[#161615] text-white"
                            : "bg-white border-[#E7E5DF] text-[#161615] hover:border-[#161615]"
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Colors */}
              <div className="space-y-2.5 pt-4 border-t border-[#E7E5DF]">
                <span className="text-xs font-semibold text-[#161615] block">اللون</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveColor("all")}
                    className={`h-9 px-3 rounded-md border text-xs font-medium text-right active:scale-[0.97] transition-all duration-150 cursor-pointer ${
                      activeColor === "all"
                        ? "bg-[#161615] border-[#161615] text-white"
                        : "bg-white border-[#E7E5DF] text-[#161615]"
                    }`}
                  >
                    جميع الألوان
                  </button>
                  {PREDEFINED_COLORS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setActiveColor(activeColor === c.id ? "all" : c.id)}
                      className={`h-9 px-3 rounded-md border text-xs font-medium flex items-center gap-2 active:scale-[0.97] cursor-pointer transition-all duration-150 ${
                        activeColor === c.id
                          ? "bg-[#161615] border-[#161615] text-white"
                          : "bg-white border-[#E7E5DF] text-[#161615] hover:border-[#161615]"
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                        style={{ backgroundColor: c.hex_code }}
                      />
                      <span className="truncate">{c.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Brands */}
              {brands.length > 0 && (
                <div className="space-y-2.5 pt-4 border-t border-[#E7E5DF]">
                  <label htmlFor="brand-filter" className="text-xs font-semibold text-[#161615] block">
                    الماركة
                  </label>
                  <select
                    id="brand-filter"
                    value={activeBrand}
                    onChange={(e) => setActiveBrand(e.target.value)}
                    className="w-full h-10 px-3 rounded-md border border-[#E7E5DF] bg-white text-xs font-medium text-[#161615] outline-none cursor-pointer"
                  >
                    <option value="all">جميع الماركات</option>
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div className="p-5 border-t border-[#E7E5DF] grid grid-cols-2 gap-3 bg-white">
              <Button
                type="button"
                variant="outline"
                onClick={resetFilters}
                className="h-11 rounded-md border-[#E7E5DF] text-xs font-medium text-[#161615] active:scale-[0.985] cursor-pointer transition-all duration-150"
              >
                إعادة تعيين
              </Button>
              <Button
                type="button"
                onClick={() => setIsFilterOpen(false)}
                className="h-11 rounded-md bg-[#161615] hover:bg-[#2d2d2b] active:scale-[0.985] text-white text-xs font-medium cursor-pointer transition-all duration-150"
              >
                عرض النتائج ({filtered.length})
              </Button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-3 gap-y-8 sm:gap-x-6 sm:gap-y-10">
            {Array.from({ length: 8 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        </div>
      }
    >
      <ShopContent />
    </Suspense>
  );
}
