"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Tag, Layers, Palette, Ruler } from "lucide-react";
import {
  Category,
  Brand,
  PredefinedColor,
  Product,
  CLOTHING_SIZES,
  SHOE_SIZES,
  PREDEFINED_COLORS,
} from "@/lib/types";
import { ADMIN_CARD_CLASS, ADMIN_INPUT_CLASS } from "./AdminTypes";

interface CatalogTabProps {
  products: Product[];
  notify: (msg: string) => void;
}

export default function CatalogTab({ products, notify }: CatalogTabProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [colors, setColors] = useState<PredefinedColor[]>(PREDEFINED_COLORS);
  const [loading, setLoading] = useState(true);

  const [newCatName, setNewCatName] = useState("");
  const [newCatId, setNewCatId] = useState("");
  const [savingCat, setSavingCat] = useState(false);

  const [newBrandName, setNewBrandName] = useState("");
  const [newBrandId, setNewBrandId] = useState("");
  const [savingBrand, setSavingBrand] = useState(false);

  async function fetchCatalog() {
    setLoading(true);
    try {
      const [cRes, bRes, colRes] = await Promise.all([
        fetch("/api/categories", { cache: "no-store" }),
        fetch("/api/brands", { cache: "no-store" }),
        fetch("/api/colors", { cache: "no-store" }),
      ]);
      const [cData, bData, colData]: any[] = await Promise.all([
        cRes.json(),
        bRes.json(),
        colRes.json(),
      ]);
      if (cData.success) setCategories(cData.categories || []);
      if (bData.success) setBrands(bData.brands || []);
      if (colData.success && Array.isArray(colData.colors) && colData.colors.length > 0) {
        setColors(colData.colors);
      }
    } catch (err) {
      console.error("Failed loading catalog attributes:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCatalog();
  }, []);

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    const name = newCatName.trim();
    const id = (newCatId.trim() || name.toLowerCase().replace(/\s+/g, "-")).replace(/[^a-z0-9-_]/gi, "");
    if (!name || !id) {
      alert("يرجى إدخال اسم القسم ومعرف إنجليزي صالح (مثل: outerwear)");
      return;
    }
    setSavingCat(true);
    try {
      const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, name, sort_order: categories.length + 1 }),
      });
      const data: any = await res.json();
      if (data.success) {
        setNewCatName("");
        setNewCatId("");
        notify("تمت إضافة التصنيف بنجاح");
        fetchCatalog();
      } else {
        alert(data.error || "تعذر إضافة التصنيف");
      }
    } finally {
      setSavingCat(false);
    }
  }

  async function handleDeleteCategory(id: string, name: string) {
    if (!confirm(`هل تريد حذف التصنيف "${name}"؟`)) return;
    const res = await fetch("/api/categories", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data: any = await res.json();
    if (data.success) {
      notify(`تم حذف التصنيف "${name}"`);
      fetchCatalog();
    }
  }

  async function handleAddBrand(e: React.FormEvent) {
    e.preventDefault();
    const name = newBrandName.trim();
    const id = (newBrandId.trim() || name.toLowerCase().replace(/\s+/g, "-")).replace(/[^a-z0-9-_]/gi, "");
    if (!name || !id) {
      alert("يرجى إدخال اسم الماركة ومعرف إنجليزي صالح (مثل: uniqlo)");
      return;
    }
    setSavingBrand(true);
    try {
      const res = await fetch("/api/brands", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, name }),
      });
      const data: any = await res.json();
      if (data.success) {
        setNewBrandName("");
        setNewBrandId("");
        notify("تمت إضافة الماركة بنجاح");
        fetchCatalog();
      } else {
        alert(data.error || "تعذر إضافة الماركة");
      }
    } finally {
      setSavingBrand(false);
    }
  }

  async function handleDeleteBrand(id: string, name: string) {
    if (!confirm(`هل تريد حذف الماركة "${name}"؟`)) return;
    const res = await fetch("/api/brands", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data: any = await res.json();
    if (data.success) {
      notify(`تم حذف الماركة "${name}"`);
      fetchCatalog();
    }
  }

  const sizeUsage = (sz: string) =>
    products.filter((p) => {
      const list =
        Array.isArray(p.sizes) && p.sizes.length > 0
          ? p.sizes
          : Array.isArray(p.specifications?.sizes)
          ? p.specifications.sizes
          : [];
      return list.includes(sz);
    }).length;

  const colorUsage = (colorId: string) =>
    products.filter((p) =>
      (p.colors || []).some((c) => (c.color_id || c.id) === colorId)
    ).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#161615]">التصنيفات والمقاسات والألوان</h2>
        <p className="text-xs text-[#6B6963] mt-0.5">
          إدارة أقسام المتجر والماركات ومراجعة المقاسات والألوان المستخدمة في الكتالوج.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Categories Management */}
        <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
          <div className="flex items-center justify-between border-b border-[#E7E5DF] pb-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#161615] stroke-[1.6]" />
              <h3 className="text-sm font-semibold text-[#161615]">
                التصنيفات ({categories.length})
              </h3>
            </div>
          </div>

          <form onSubmit={handleAddCategory} className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            <input
              type="text"
              placeholder="اسم القسم (عربي)"
              value={newCatName}
              onChange={(e) => setNewCatName(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} sm:col-span-2 text-xs`}
            />
            <input
              type="text"
              placeholder="المعرف (ID مثل: jackets)"
              dir="ltr"
              value={newCatId}
              onChange={(e) => setNewCatId(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} sm:col-span-2 text-xs`}
            />
            <button
              type="submit"
              disabled={savingCat}
              className="h-10 px-3 rounded-md bg-[#161615] hover:bg-[#2d2d2b] text-white text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة</span>
            </button>
          </form>

          {loading ? (
            <div className="py-8 text-center text-xs text-[#6B6963]">جاري التحميل...</div>
          ) : (
            <div className="divide-y divide-[#E7E5DF] border border-[#E7E5DF] rounded-md">
              {categories.map((cat) => {
                const count = products.filter(
                  (p) => p.category_id === cat.id || p.cat === cat.name
                ).length;
                return (
                  <div
                    key={cat.id}
                    className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#F5F4F0]/40"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#161615]">{cat.name}</div>
                      <div className="text-[11px] text-[#6B6963] font-mono">
                        {cat.id} · {count} منتج
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteCategory(cat.id, cat.name)}
                      className="p-1.5 rounded-md text-[#6B6963] hover:text-[#9E2A2B] hover:bg-[#9E2A2B]/10 transition-colors cursor-pointer"
                      aria-label={`حذف ${cat.name}`}
                    >
                      <Trash2 className="w-4 h-4 stroke-[1.6]" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Brands Management */}
        <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
          <div className="flex items-center justify-between border-b border-[#E7E5DF] pb-3">
            <div className="flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#161615] stroke-[1.6]" />
              <h3 className="text-sm font-semibold text-[#161615]">
                الماركات المسجلة ({brands.length})
              </h3>
            </div>
          </div>

          <form onSubmit={handleAddBrand} className="grid grid-cols-1 sm:grid-cols-5 gap-2">
            <input
              type="text"
              placeholder="اسم الماركة (عربي/إنجليزي)"
              value={newBrandName}
              onChange={(e) => setNewBrandName(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} sm:col-span-2 text-xs`}
            />
            <input
              type="text"
              placeholder="المعرف (مثل: uniqlo)"
              dir="ltr"
              value={newBrandId}
              onChange={(e) => setNewBrandId(e.target.value)}
              className={`${ADMIN_INPUT_CLASS} sm:col-span-2 text-xs`}
            />
            <button
              type="submit"
              disabled={savingBrand}
              className="h-10 px-3 rounded-md bg-[#161615] hover:bg-[#2d2d2b] text-white text-xs font-medium inline-flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>إضافة</span>
            </button>
          </form>

          {loading ? (
            <div className="py-8 text-center text-xs text-[#6B6963]">جاري التحميل...</div>
          ) : (
            <div className="divide-y divide-[#E7E5DF] border border-[#E7E5DF] rounded-md max-h-80 overflow-y-auto">
              {brands.map((brand) => {
                const count = products.filter(
                  (p) => p.brand_id === brand.id || p.brand === brand.name
                ).length;
                return (
                  <div
                    key={brand.id}
                    className="px-4 py-2.5 flex items-center justify-between gap-3 hover:bg-[#F5F4F0]/40"
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#161615]">{brand.name}</div>
                      <div className="text-[11px] text-[#6B6963] font-mono">
                        {brand.id} · {count} منتج
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteBrand(brand.id, brand.name)}
                      className="p-1.5 rounded-md text-[#6B6963] hover:text-[#9E2A2B] hover:bg-[#9E2A2B]/10 transition-colors cursor-pointer"
                      aria-label={`حذف ${brand.name}`}
                    >
                      <Trash2 className="w-4 h-4 stroke-[1.6]" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Sizes & Color Variants Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
          <div className="flex items-center gap-2 border-b border-[#E7E5DF] pb-3">
            <Ruler className="w-4 h-4 text-[#161615] stroke-[1.6]" />
            <h3 className="text-sm font-semibold text-[#161615]">المقاسات القياسية المتاحة</h3>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <span className="text-xs font-medium text-[#6B6963] block">مقاسات الملابس</span>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                {CLOTHING_SIZES.map((sz) => (
                  <div
                    key={sz}
                    className="p-2.5 rounded-md bg-[#F5F4F0] border border-[#E7E5DF] text-center"
                  >
                    <div className="text-xs font-semibold text-[#161615]">{sz}</div>
                    <div className="text-[10px] text-[#6B6963] mt-0.5">
                      {sizeUsage(sz)} منتج
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-xs font-medium text-[#6B6963] block">مقاسات الأحذية (EU)</span>
              <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
                {SHOE_SIZES.map((sz) => (
                  <div
                    key={sz}
                    className="p-2.5 rounded-md bg-[#F5F4F0] border border-[#E7E5DF] text-center"
                  >
                    <div className="text-xs font-semibold text-[#161615]">{sz}</div>
                    <div className="text-[10px] text-[#6B6963] mt-0.5">
                      {sizeUsage(sz)} منتج
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
          <div className="flex items-center gap-2 border-b border-[#E7E5DF] pb-3">
            <Palette className="w-4 h-4 text-[#161615] stroke-[1.6]" />
            <h3 className="text-sm font-semibold text-[#161615]">
              لوحة الألوان المعتمدة ({colors.length})
            </h3>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {colors.map((c) => {
              const hex = c.hex_code || c.hex || "#111827";
              const count = colorUsage(c.id);
              return (
                <div
                  key={c.id}
                  className="p-2.5 rounded-md border border-[#E7E5DF] bg-white flex items-center gap-2.5"
                >
                  <span
                    className="w-5 h-5 rounded-full border border-black/15 shrink-0"
                    style={{ backgroundColor: hex }}
                  />
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[#161615] truncate">
                      {c.name_ar || c.name}
                    </div>
                    <div className="text-[10px] text-[#6B6963]">{count} منتج</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
