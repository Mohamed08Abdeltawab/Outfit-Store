"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { Plus, Search, Pencil, Trash2, ExternalLink, X, Upload, Package } from "lucide-react";
import {
  Product,
  PREDEFINED_COLORS,
  CLOTHING_SIZES,
  SHOE_SIZES,
  FASHION_CATEGORIES,
} from "@/lib/types";
import { useAnimatedPresence, useOverlayBehavior } from "@/app/components/MotionPrimitives";
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ADMIN_SELECT_CLASS,
  CATEGORIES,
  BRAND_OPTIONS,
  BADGE_OPTIONS,
  FIT_OPTIONS,
  GENDER_OPTIONS,
  SEASON_OPTIONS,
  getBrandDisplay,
  getSuggestedSizesForCategory,
  getStockBadgeInfo,
} from "./AdminTypes";

interface ProductsTabProps {
  products: Product[];
  loading: boolean;
  formatPrice: (amount: number | string | undefined | null) => string;
  onRefresh: () => void;
  notify: (msg: string) => void;
  externalEditProduct?: Product | null;
  onClearExternalEdit?: () => void;
  externalCreateTrigger?: number;
}

const initialFormState = {
  name: "",
  sub: "",
  category: "تيشيرتات وملابس علوية",
  brand: "أوتفيت ستوديو (Outfit Studio)",
  price: "",
  original_price: "",
  quantity: 10,
  badge_choice: "بدون شارة إضافية",
  custom_badge: "",
  description: "",
  is_featured: false,
  is_published: true,
  images: [] as string[],
  sizes: ["S", "M", "L", "XL"] as string[],
  material: "",
  fit: "Regular Fit",
  gender: "للجنسين (Unisex)",
  season: "طوال العام",
  dimensions: "",
  care: "",
  warranty: "استبدال واسترجاع خلال 14 يوم",
  colors: [{ id: "black", name_ar: "أسود", hex: "#111827", quantity: 5 }] as {
    id: string;
    name_ar: string;
    hex: string;
    quantity: number;
  }[],
};

export default function ProductsTab({
  products,
  loading,
  formatPrice,
  onRefresh,
  notify,
  externalEditProduct,
  onClearExternalEdit,
  externalCreateTrigger,
}: ProductsTabProps) {
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("all");
  const [stockFilter, setStockFilter] = useState<"all" | "in" | "low" | "out">("all");

  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState(initialFormState);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [manualImageUrl, setManualImageUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [priceError, setPriceError] = useState("");

  // Sync external triggers from OverviewTab
  useEffect(() => {
    if (externalEditProduct) {
      startEdit(externalEditProduct);
      onClearExternalEdit?.();
    }
  }, [externalEditProduct]);

  useEffect(() => {
    if (externalCreateTrigger && externalCreateTrigger > 0) {
      resetForm();
      setShowProductModal(true);
    }
  }, [externalCreateTrigger]);

  const modalPresence = useAnimatedPresence(showProductModal, 220);
  useOverlayBehavior(showProductModal, () => setShowProductModal(false));

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (catFilter !== "all" && (p.category || p.cat) !== catFilter) return false;
      const qty = Number(p.quantity ?? 0);
      if (stockFilter === "in" && qty <= 5) return false;
      if (stockFilter === "low" && (qty <= 0 || qty > 5)) return false;
      if (stockFilter === "out" && qty > 0) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        String(p.brand || "").toLowerCase().includes(q) ||
        String(p.specifications?.material || "").toLowerCase().includes(q)
      );
    });
  }, [products, search, catFilter, stockFilter]);

  function resetForm() {
    setEditingProduct(null);
    setForm(initialFormState);
    setPriceError("");
    setManualImageUrl("");
    setUploadError("");
  }

  function startEdit(p: Product) {
    setEditingProduct(p);

    const initialImages =
      Array.isArray(p.images) && p.images.length > 0 ? p.images : p.image ? [p.image] : [];
    const specs = p.specifications || {};

    const colorItems = Array.isArray(p.colors)
      ? p.colors.map((c) => ({
          id: c.color_id || c.id || "black",
          name_ar: c.name_ar || c.color_name || c.name || "أسود",
          hex: c.hex || c.hex_code || "#111827",
          quantity: c.quantity !== undefined ? c.quantity : 5,
        }))
      : [];

    const savedSizes = Array.isArray(p.sizes)
      ? p.sizes
      : Array.isArray(specs.sizes)
      ? specs.sizes
      : [];

    const savedBadge = (p.badge_text || "").trim();
    let badgeChoice = "بدون شارة إضافية";
    let customBadge = "";
    if (savedBadge) {
      if ((BADGE_OPTIONS as readonly string[]).includes(savedBadge)) {
        badgeChoice = savedBadge;
      } else {
        badgeChoice = "كتابة شارة مخصصة...";
        customBadge = savedBadge;
      }
    }

    setForm({
      name: p.name,
      sub: p.sub || "",
      category: p.category || p.cat || "تيشيرتات وملابس علوية",
      brand: getBrandDisplay(p.brand),
      price: String(p.price),
      original_price: p.original_price
        ? String(p.original_price)
        : p.old_price
        ? String(p.old_price)
        : "",
      quantity: Number(p.quantity ?? 10),
      badge_choice: badgeChoice,
      custom_badge: customBadge,
      description: p.description || p.overview || "",
      is_featured: !!p.is_featured,
      is_published: p.is_published !== undefined ? !!p.is_published : true,
      images: initialImages,
      sizes: savedSizes,
      material: specs.material ? String(specs.material) : "",
      fit: specs.fit ? String(specs.fit) : "",
      gender: specs.gender ? String(specs.gender) : "للجنسين (Unisex)",
      season: specs.season ? String(specs.season) : "طوال العام",
      dimensions: specs.dimensions ? String(specs.dimensions) : "",
      care: specs.care ? String(specs.care) : "",
      warranty: specs.warranty ? String(specs.warranty) : "استبدال واسترجاع خلال 14 يوم",
      colors: colorItems,
    });

    setPriceError("");
    setManualImageUrl("");
    setUploadError("");
    setShowProductModal(true);
  }

  async function handleMultipleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remainingSlots = 10 - form.images.length;
    if (remainingSlots <= 0) {
      alert("لقد وصلت للحد الأقصى المسموح به (10 صور للمنتج الواحد)");
      e.target.value = "";
      return;
    }

    const filesToUpload = files.slice(0, remainingSlots);
    setUploadingImage(true);
    setUploadError("");

    const formData = new FormData();
    filesToUpload.forEach((f) => formData.append("files", f));

    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data: any = await res.json();
      if (data.success && Array.isArray(data.urls)) {
        setForm((prev) => ({
          ...prev,
          images: [...prev.images, ...data.urls].slice(0, 10),
        }));
        notify(`تم رفع ${data.urls.length} صورة بنجاح`);
      } else {
        setUploadError(data.error || "فشل رفع الصور");
      }
    } catch {
      setUploadError("حدث خطأ أثناء الاتصال بالخادم لرفع الصور");
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  }

  function handleAddManualImage() {
    const url = manualImageUrl.trim();
    if (!url) return;
    if (form.images.length >= 10) {
      alert("الحد الأقصى 10 صور");
      return;
    }
    setForm((prev) => ({ ...prev, images: [...prev.images, url].slice(0, 10) }));
    setManualImageUrl("");
    notify("تمت إضافة رابط الصورة");
  }

  function handleSetAsCover(idx: number) {
    if (idx === 0) return;
    setForm((prev) => {
      const imgs = [...prev.images];
      const [chosen] = imgs.splice(idx, 1);
      imgs.unshift(chosen);
      return { ...prev, images: imgs };
    });
    notify("تم تعيين الصورة كغلاف رئيسي");
  }

  async function handleRemoveImage(idx: number) {
    const targetUrl = form.images[idx];
    if (!targetUrl) return;
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== idx),
    }));
    try {
      await fetch("/api/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: targetUrl }),
      });
    } catch {}
  }

  function handleToggleSize(sz: string) {
    setForm((prev) => ({
      ...prev,
      sizes: prev.sizes.includes(sz)
        ? prev.sizes.filter((s) => s !== sz)
        : [...prev.sizes, sz],
    }));
  }

  function handleToggleColor(colorObj: (typeof PREDEFINED_COLORS)[0]) {
    setForm((prev) => {
      const exists = prev.colors.some((c) => c.id === colorObj.id);
      if (exists) {
        return { ...prev, colors: prev.colors.filter((c) => c.id !== colorObj.id) };
      }
      return {
        ...prev,
        colors: [
          ...prev.colors,
          {
            id: colorObj.id,
            name_ar: colorObj.name_ar || colorObj.name,
            hex: colorObj.hex || colorObj.hex_code,
            quantity: 5,
          },
        ],
      };
    });
  }

  function handleUpdateColorQty(colorId: string, qty: number) {
    setForm((prev) => ({
      ...prev,
      colors: prev.colors.map((c) =>
        c.id === colorId ? { ...c, quantity: Math.max(0, qty) } : c
      ),
    }));
  }

  async function handleDeleteProduct(id: string | number, name: string) {
    if (!confirm(`هل أنت متأكد من حذف المنتج "${name}" نهائياً؟`)) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const data: any = await res.json();
      if (data.success) {
        notify(`تم حذف "${name}" بنجاح`);
        onRefresh();
      } else {
        alert(data.error || "فشل حذف المنتج");
      }
    } catch (err: any) {
      alert("حدث خطأ: " + (err.message || ""));
    }
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    setPriceError("");

    if (!form.name.trim()) {
      alert("يرجى إدخال اسم المنتج");
      return;
    }
    if (!form.category) {
      alert("يرجى اختيار القسم");
      return;
    }

    const numPrice = parseFloat(form.price);
    if (isNaN(numPrice) || numPrice <= 0) {
      setPriceError("السعر يجب أن يكون أكبر من صفر.");
      return;
    }

    let numOriginal: number | null = null;
    if (form.original_price && form.original_price.trim() !== "") {
      numOriginal = parseFloat(form.original_price);
      if (isNaN(numOriginal) || numOriginal < 0) {
        setPriceError("السعر قبل الخصم لا يمكن أن يكون سالبًا.");
        return;
      }
      if (numOriginal <= numPrice) {
        setPriceError("السعر قبل الخصم يجب أن يكون أكبر من سعر البيع.");
        return;
      }
    }

    if (form.images.length === 0) {
      alert("يرجى إضافة صورة واحدة على الأقل");
      return;
    }

    const specifications: Record<string, any> = {
      sizes: form.sizes,
      gender: form.gender,
      season: form.season,
    };
    if (form.material.trim()) specifications.material = form.material.trim();
    if (form.fit.trim()) specifications.fit = form.fit.trim();
    if (form.dimensions.trim()) specifications.dimensions = form.dimensions.trim();
    if (form.care.trim()) specifications.care = form.care.trim();
    if (form.warranty.trim()) specifications.warranty = form.warranty.trim();

    const totalQty =
      form.colors.length > 0
        ? form.colors.reduce((sum, c) => sum + (c.quantity || 0), 0)
        : Number(form.quantity || 0);

    const formattedColors = form.colors.map((c) => ({
      id: c.id,
      color_id: c.id,
      name_ar: c.name_ar,
      color_name: c.name_ar,
      hex: c.hex,
      hex_code: c.hex,
      quantity: Number(c.quantity || 0),
    }));

    let badgeText: string | null = null;
    if (form.badge_choice === "كتابة شارة مخصصة...") {
      badgeText = form.custom_badge.trim() || null;
    } else if (form.badge_choice && form.badge_choice !== "بدون شارة إضافية") {
      badgeText = form.badge_choice.trim();
    }

    const payload = {
      name: form.name.trim(),
      sub:
        form.sub.trim() ||
        [form.material.trim(), form.fit.trim()].filter(Boolean).join(" · "),
      cat: form.category,
      category: form.category,
      brand: form.brand,
      price: numPrice,
      old_price: numOriginal,
      original_price: numOriginal,
      quantity: totalQty,
      in_stock: totalQty > 0 ? 1 : 0,
      badge_text: badgeText,
      description: form.description,
      is_featured: form.is_featured,
      is_published: form.is_published,
      images: form.images.slice(0, 10),
      sizes: form.sizes,
      colors: formattedColors,
      specifications,
    };

    setIsSaving(true);
    try {
      const url = editingProduct ? `/api/products/${editingProduct.id}` : "/api/products";
      const method = editingProduct ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data: any = await res.json();
      if (data.success) {
        notify(editingProduct ? "تم تحديث المنتج بنجاح" : "تمت إضافة المنتج بنجاح");
        setShowProductModal(false);
        resetForm();
        onRefresh();
      } else {
        alert(data.error || "حدث خطأ أثناء حفظ المنتج");
      }
    } catch (err: any) {
      alert("فشل الاتصال بالخادم: " + (err.message || ""));
    } finally {
      setIsSaving(false);
    }
  }

  const activeCatMeta = FASHION_CATEGORIES.find((c) => c.name === form.category);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#161615]">
            المنتجات والمخزون ({products.length})
          </h2>
          <p className="text-xs text-[#6B6963] mt-0.5">
            إدارة قطع الأزياء، الأسعار، المقاسات، الألوان، وكميات المخزون.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            resetForm();
            setShowProductModal(true);
          }}
          className="h-10 px-4 rounded-md bg-[#161615] hover:bg-[#2d2d2b] active:scale-[0.985] text-white text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>إضافة منتج جديد</span>
        </button>
      </div>

      {/* Filters Bar */}
      <div className={`${ADMIN_CARD_CLASS} p-3 sm:p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3`}>
        <div className="relative flex-1">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث باسم القطعة، الماركة، الخامة..."
            className={`${ADMIN_INPUT_CLASS} pr-9 text-xs`}
          />
          <Search className="w-4 h-4 text-[#6B6963] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        <select
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          className={`${ADMIN_SELECT_CLASS} text-xs`}
        >
          <option value="all">جميع الأقسام</option>
          {CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={stockFilter}
          onChange={(e) => setStockFilter(e.target.value as any)}
          className={`${ADMIN_SELECT_CLASS} text-xs`}
        >
          <option value="all">كل حالات المخزون</option>
          <option value="in">متوفر (&gt; 5)</option>
          <option value="low">مخزون منخفض (1–5)</option>
          <option value="out">نفذ المخزون (0)</option>
        </select>
      </div>

      {/* Products Table */}
      {loading ? (
        <div className={`${ADMIN_CARD_CLASS} p-12 text-center text-xs text-[#6B6963]`}>
          جاري تحميل المنتجات...
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className={`${ADMIN_CARD_CLASS} p-12 text-center space-y-3`}>
          <Package className="w-8 h-8 text-[#6B6963] stroke-[1.4] mx-auto" />
          <div className="text-sm font-semibold text-[#161615]">لا توجد منتجات مطابقة</div>
          <p className="text-xs text-[#6B6963]">
            {products.length === 0
              ? "ابدأ بإضافة أول منتج في المتجر."
              : "جرّب تغيير فلاتر البحث أو القسم."}
          </p>
        </div>
      ) : (
        <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-[#E7E5DF] bg-[#F5F4F0]/60 text-[#6B6963]">
                  <th className="py-3.5 px-4 font-medium">المنتج</th>
                  <th className="py-3.5 px-4 font-medium">القسم / الماركة</th>
                  <th className="py-3.5 px-4 font-medium">المقاسات</th>
                  <th className="py-3.5 px-4 font-medium">السعر</th>
                  <th className="py-3.5 px-4 font-medium">المخزون</th>
                  <th className="py-3.5 px-4 font-medium">الألوان</th>
                  <th className="py-3.5 px-4 font-medium">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5DF]">
                {filteredProducts.map((p) => {
                  const coverImg =
                    Array.isArray(p.images) && p.images[0]
                      ? p.images[0]
                      : p.image || "/img/placeholder.png";
                  const prodSizes =
                    Array.isArray(p.sizes) && p.sizes.length > 0
                      ? p.sizes
                      : Array.isArray(p.specifications?.sizes)
                      ? p.specifications.sizes
                      : [];
                  const stockBadge = getStockBadgeInfo(Number(p.quantity ?? 0));

                  return (
                    <tr key={p.id} className="hover:bg-[#F5F4F0]/40 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={coverImg}
                            alt={p.name}
                            className="w-11 h-11 bg-[#F3F2EE] object-cover rounded-xs shrink-0"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "/img/placeholder.png";
                            }}
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-[#161615] line-clamp-1">
                              {p.name}
                            </div>
                            <div className="text-[11px] text-[#6B6963] mt-0.5 truncate max-w-[220px]">
                              {[p.specifications?.material, p.specifications?.gender]
                                .filter(Boolean)
                                .join(" · ")}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-medium text-[#161615]">{p.category || p.cat}</div>
                        <div className="text-[11px] text-[#6B6963]">
                          {getBrandDisplay(p.brand)}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        {prodSizes.length > 0 ? (
                          <div className="flex flex-wrap gap-1 max-w-[150px]">
                            {prodSizes.map((sz) => (
                              <span
                                key={sz}
                                className="text-[10px] font-medium px-1.5 py-0.5 rounded-xs bg-[#F5F4F0] border border-[#E7E5DF] text-[#161615]"
                              >
                                {sz}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-[11px] text-[#6B6963] whitespace-nowrap">مقاس موحد</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="font-semibold text-[#161615]">
                          {formatPrice(p.price)}
                        </div>
                        {(p.original_price || p.old_price) &&
                          Number(p.original_price || p.old_price) > p.price && (
                            <div className="text-[11px] text-[#6B6963] line-through">
                              {formatPrice(p.original_price || p.old_price)}
                            </div>
                          )}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block whitespace-nowrap text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${stockBadge.className}`}
                        >
                          {stockBadge.label}
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        {Array.isArray(p.colors) && p.colors.length > 0 ? (
                          <div className="flex items-center gap-1 flex-wrap max-w-[110px]">
                            {p.colors.map((c, cIdx) => (
                              <span
                                key={c.id || c.color_id || cIdx}
                                title={`${c.name_ar || c.color_name || c.name || ""} (${
                                  c.quantity || 0
                                })`}
                                className="w-3.5 h-3.5 rounded-full border border-black/15 inline-block"
                                style={{ backgroundColor: c.hex || c.hex_code || "#111" }}
                              />
                            ))}
                          </div>
                        ) : (
                          <span className="text-[#6B6963]">—</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEdit(p)}
                            title="تعديل المنتج"
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E7E5DF] hover:border-[#161615] text-[#161615] font-medium whitespace-nowrap transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3 h-3" />
                            <span>تعديل</span>
                          </button>
                          <Link
                            href={`/product/${p.id}`}
                            target="_blank"
                            className="w-8 h-8 rounded-md border border-[#E7E5DF] hover:border-[#161615] text-[#6B6963] hover:text-[#161615] inline-flex items-center justify-center transition-colors"
                            title="عرض في المتجر"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p.id, p.name)}
                            className="w-8 h-8 rounded-md border border-[#E7E5DF] hover:border-[#9E2A2B] text-[#6B6963] hover:text-[#9E2A2B] inline-flex items-center justify-center transition-colors cursor-pointer"
                            title="حذف"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Product Create / Edit Modal */}
      {modalPresence.shouldRender && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
        >
          <div
            className={`fixed inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity duration-220 ${
              modalPresence.isShown ? "opacity-100" : "opacity-0"
            }`}
            onClick={() => setShowProductModal(false)}
          />
          <div
            className={`relative z-10 bg-white border border-[#E7E5DF] rounded-md w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl my-auto text-right transition-all duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              modalPresence.isShown
                ? "opacity-100 scale-100 translate-y-0"
                : "opacity-0 scale-[0.97] translate-y-2"
            }`}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#E7E5DF] bg-[#F5F4F0]/60 shrink-0">
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-[#161615]">
                  {editingProduct ? `تعديل: ${editingProduct.name}` : "إضافة منتج جديد"}
                </h3>
                <span className="text-xs text-[#6B6963] block mt-0.5">
                  أدخل تفاصيل القطعة، السعر، المقاسات، الألوان، والصور.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowProductModal(false)}
                className="w-9 h-9 rounded-md hover:bg-[#E7E5DF]/70 text-[#161615] flex items-center justify-center cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="p-6 space-y-6 overflow-y-auto">
              {/* Basic Info */}
              <div className="space-y-4">
                <div className="text-xs font-semibold text-[#161615] border-b border-[#E7E5DF] pb-2">
                  البيانات الأساسية
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#161615] mb-1.5">
                      اسم المنتج *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="مثال: تيشيرت أوفر سايز قطن مصري 100%"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#161615] mb-1.5">
                      القسم الرئيسي *
                    </label>
                    <select
                      value={form.category}
                      onChange={(e) => {
                        const nextCat = e.target.value;
                        setForm((prev) => ({
                          ...prev,
                          category: nextCat,
                          sizes: editingProduct ? prev.sizes : getSuggestedSizesForCategory(nextCat),
                        }));
                      }}
                      className={`${ADMIN_SELECT_CLASS} w-full`}
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#161615] mb-1.5">
                      الماركة
                    </label>
                    <select
                      value={form.brand}
                      onChange={(e) => setForm({ ...form, brand: e.target.value })}
                      className={`${ADMIN_SELECT_CLASS} w-full`}
                    >
                      {BRAND_OPTIONS.map((b) => (
                        <option key={b.id} value={b.display}>
                          {b.display}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#161615] mb-1.5">
                      وصف مختصر
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: قصة مريحة · قطن 240 جرام"
                      value={form.sub}
                      onChange={(e) => setForm({ ...form, sub: e.target.value })}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>

                  <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-md bg-[#F5F4F0] border border-[#E7E5DF]">
                    <div>
                      <label className="block text-xs font-medium text-[#161615] mb-1.5">
                        الشارة الترويجية (اختياري)
                      </label>
                      <select
                        value={form.badge_choice}
                        onChange={(e) => setForm({ ...form, badge_choice: e.target.value })}
                        className={`${ADMIN_SELECT_CLASS} w-full`}
                      >
                        {BADGE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>
                    {form.badge_choice === "كتابة شارة مخصصة..." && (
                      <div>
                        <label className="block text-xs font-medium text-[#161615] mb-1.5">
                          نص الشارة المخصصة
                        </label>
                        <input
                          type="text"
                          placeholder="مثال: إصدار محدود"
                          value={form.custom_badge}
                          onChange={(e) => setForm({ ...form, custom_badge: e.target.value })}
                          className={ADMIN_INPUT_CLASS}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Pricing */}
              <div className="space-y-3">
                <div className="text-xs font-semibold text-[#161615] border-b border-[#E7E5DF] pb-2">
                  التسعير
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#161615] mb-1.5">
                      سعر البيع *
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      step="any"
                      placeholder="مثال: 490"
                      value={form.price}
                      onChange={(e) => {
                        setForm({ ...form, price: e.target.value });
                        if (priceError) setPriceError("");
                      }}
                      className={`${ADMIN_INPUT_CLASS} font-semibold`}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#161615] mb-1.5">
                      السعر قبل الخصم (اختياري)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="any"
                      placeholder="مثال: 650"
                      value={form.original_price}
                      onChange={(e) => {
                        setForm({ ...form, original_price: e.target.value });
                        if (priceError) setPriceError("");
                      }}
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                </div>
                {priceError && (
                  <div className="text-xs text-[#9E2A2B] bg-[#9E2A2B]/10 border border-[#9E2A2B]/25 rounded-md p-2.5 font-medium">
                    {priceError}
                  </div>
                )}
              </div>

              {/* Sizes */}
              <div className="p-4 rounded-md bg-[#F5F4F0] border border-[#E7E5DF] space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <span className="text-xs font-semibold text-[#161615] block">
                      المقاسات المتاحة (اختياري للشنط والإكسسوارات)
                    </span>
                    <span className="text-[11px] text-[#6B6963]">
                      المحدد: {form.sizes.length > 0 ? form.sizes.join(" · ") : "بدون مقاس محدد"}
                    </span>
                  </div>
                  {form.sizes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, sizes: [] })}
                      className="px-2.5 py-1 rounded-md border border-[#E7E5DF] bg-white text-[11px] text-[#161615] hover:border-[#161615] cursor-pointer"
                    >
                      مسح المقاسات
                    </button>
                  )}
                </div>

                {activeCatMeta?.sizeType !== "shoes" && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] text-[#6B6963] block">مقاسات الملابس</span>
                    <div className="flex flex-wrap gap-2">
                      {CLOTHING_SIZES.map((sz) => {
                        const selected = form.sizes.includes(sz);
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => handleToggleSize(sz)}
                            className={`min-w-[42px] h-9 px-3 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                              selected
                                ? "bg-[#161615] border-[#161615] text-white"
                                : "bg-white border-[#E7E5DF] text-[#161615] hover:border-[#161615]"
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {(activeCatMeta?.sizeType === "shoes" || !activeCatMeta) && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] text-[#6B6963] block">مقاسات الأحذية</span>
                    <div className="flex flex-wrap gap-2">
                      {SHOE_SIZES.map((sz) => {
                        const selected = form.sizes.includes(sz);
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => handleToggleSize(sz)}
                            className={`min-w-[42px] h-9 px-3 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                              selected
                                ? "bg-[#161615] border-[#161615] text-white"
                                : "bg-white border-[#E7E5DF] text-[#161615] hover:border-[#161615]"
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Specifications */}
              <div className="space-y-3">
                <div className="text-xs font-semibold text-[#161615] border-b border-[#E7E5DF] pb-2">
                  المواصفات والخامة
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#6B6963] mb-1">الخامة</label>
                    <input
                      type="text"
                      placeholder="قطن مصري 100%..."
                      value={form.material}
                      onChange={(e) => setForm({ ...form, material: e.target.value })}
                      className={`${ADMIN_INPUT_CLASS} h-9 text-xs`}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6B6963] mb-1">القصة (Fit)</label>
                    <select
                      value={form.fit}
                      onChange={(e) => setForm({ ...form, fit: e.target.value })}
                      className={`${ADMIN_SELECT_CLASS} w-full h-9 text-xs`}
                    >
                      {FIT_OPTIONS.map((f) => (
                        <option key={f} value={f}>
                          {f || "غير محدد"}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6B6963] mb-1">الفئة</label>
                    <select
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                      className={`${ADMIN_SELECT_CLASS} w-full h-9 text-xs`}
                    >
                      {GENDER_OPTIONS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6B6963] mb-1">الموسم</label>
                    <select
                      value={form.season}
                      onChange={(e) => setForm({ ...form, season: e.target.value })}
                      className={`${ADMIN_SELECT_CLASS} w-full h-9 text-xs`}
                    >
                      {SEASON_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6B6963] mb-1">الأبعاد</label>
                    <input
                      type="text"
                      placeholder="30 × 22 × 12 سم"
                      value={form.dimensions}
                      onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                      className={`${ADMIN_INPUT_CLASS} h-9 text-xs`}
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#6B6963] mb-1">تعليمات العناية</label>
                    <input
                      type="text"
                      placeholder="غسيل بارد 30°"
                      value={form.care}
                      onChange={(e) => setForm({ ...form, care: e.target.value })}
                      className={`${ADMIN_INPUT_CLASS} h-9 text-xs`}
                    />
                  </div>
                </div>
              </div>

              {/* Colors & Stock */}
              <div className="p-4 rounded-md bg-[#F5F4F0] border border-[#E7E5DF] space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-semibold text-[#161615]">
                    الألوان المتاحة والمخزون لكل لون
                  </span>
                  <span className="text-[11px] text-[#6B6963]">
                    محدد ({form.colors.length}) لون
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {PREDEFINED_COLORS.map((c) => {
                    const isSelected = form.colors.some((fc) => fc.id === c.id);
                    return (
                      <button
                        type="button"
                        key={c.id}
                        onClick={() => handleToggleColor(c)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#161615] border-[#161615] text-white"
                            : "bg-white border-[#E7E5DF] text-[#161615] hover:border-[#161615]"
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-black/20"
                          style={{ backgroundColor: c.hex || c.hex_code }}
                        />
                        <span>{c.name_ar || c.name}</span>
                      </button>
                    );
                  })}
                </div>

                {form.colors.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2">
                    {form.colors.map((c) => (
                      <div
                        key={c.id}
                        className="bg-white border border-[#E7E5DF] rounded-md p-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-3.5 h-3.5 rounded-full border border-black/20 shrink-0"
                            style={{ backgroundColor: c.hex }}
                          />
                          <span className="text-xs font-medium text-[#161615] truncate">
                            {c.name_ar}
                          </span>
                        </div>
                        <input
                          type="number"
                          min="0"
                          value={c.quantity}
                          onChange={(e) =>
                            handleUpdateColorQty(c.id, parseInt(e.target.value) || 0)
                          }
                          className="w-14 h-7 bg-[#F5F4F0] border border-[#E7E5DF] rounded text-xs text-center font-medium text-[#161615]"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="pt-2 flex items-center gap-3">
                    <label className="text-xs font-medium text-[#161615]">
                      المخزون الكلي المتاح:
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.quantity}
                      onChange={(e) =>
                        setForm({ ...form, quantity: parseInt(e.target.value) || 0 })
                      }
                      className="w-24 h-9 bg-white border border-[#E7E5DF] rounded-md px-3 text-xs text-center font-semibold text-[#161615]"
                    />
                  </div>
                )}
              </div>

              {/* Images */}
              <div className="p-4 rounded-md bg-[#F5F4F0] border border-[#E7E5DF] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#161615]">
                    صور المنتج ({form.images.length} / 10)
                  </span>
                  <span className="text-[11px] text-[#6B6963]">الصورة الأولى هي الغلاف</span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="flex-1 cursor-pointer bg-white hover:border-[#161615] border border-dashed border-[#D4D1C8] rounded-md p-3 text-center transition-colors">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleMultipleImageUpload}
                      disabled={uploadingImage || form.images.length >= 10}
                      className="hidden"
                    />
                    <span className="text-xs font-medium text-[#161615] inline-flex items-center gap-1.5">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingImage ? "جاري رفع الصور..." : "اختر صوراً من جهازك"}</span>
                    </span>
                  </label>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="أو رابط صورة مباشر..."
                      value={manualImageUrl}
                      onChange={(e) => setManualImageUrl(e.target.value)}
                      className={`${ADMIN_INPUT_CLASS} w-48 sm:w-60 text-xs`}
                    />
                    <button
                      type="button"
                      onClick={handleAddManualImage}
                      className="h-10 px-3 rounded-md bg-white border border-[#E7E5DF] hover:border-[#161615] text-xs font-medium text-[#161615] cursor-pointer"
                    >
                      إضافة
                    </button>
                  </div>
                </div>

                {uploadError && <div className="text-xs text-[#9E2A2B]">{uploadError}</div>}

                {form.images.length > 0 && (
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 pt-2">
                    {form.images.map((img, idx) => (
                      <div
                        key={idx}
                        className={`relative aspect-square rounded-md border overflow-hidden group bg-white ${
                          idx === 0 ? "border-[#161615] ring-1 ring-[#161615]" : "border-[#E7E5DF]"
                        }`}
                      >
                        <img
                          src={img}
                          alt="معاينة"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/img/placeholder.png";
                          }}
                        />
                        {idx === 0 && (
                          <span className="absolute top-1 right-1 bg-[#161615] text-white text-[9px] px-1 rounded-xs z-10 pointer-events-none">
                            غلاف
                          </span>
                        )}

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveImage(idx);
                          }}
                          title="حذف الصورة"
                          className="absolute top-1 left-1 z-20 w-5 h-5 rounded-full bg-[#9E2A2B] text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>

                        {idx !== 0 && (
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                            <button
                              type="button"
                              onClick={() => handleSetAsCover(idx)}
                              className="pointer-events-auto text-[10px] bg-white text-[#161615] px-2 py-0.5 rounded font-medium cursor-pointer"
                            >
                              غلاف
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-medium text-[#161615] mb-1.5">
                  وصف المنتج
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="وصف القطعة، الخامة، وتفاصيل القصة..."
                  className="w-full bg-white border border-[#E7E5DF] rounded-md p-3 text-sm text-[#161615] outline-none focus:border-[#161615]"
                />
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-6">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-[#161615]">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                    className="w-4 h-4 accent-[#161615]"
                  />
                  <span>تمييز في الصفحة الرئيسية</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-medium text-[#161615]">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                    className="w-4 h-4 accent-[#161615]"
                  />
                  <span>منشور في المتجر</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E7E5DF]">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setShowProductModal(false)}
                  className="h-10 px-5 rounded-md bg-white border border-[#E7E5DF] hover:border-[#161615] text-xs font-medium text-[#161615] cursor-pointer disabled:opacity-50"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="h-10 px-6 rounded-md bg-[#161615] hover:bg-[#2d2d2b] text-white text-xs font-medium cursor-pointer disabled:opacity-50 inline-flex items-center gap-2"
                >
                  {isSaving && (
                    <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin inline-block" />
                  )}
                  <span>
                    {isSaving
                      ? "جاري الحفظ..."
                      : editingProduct
                      ? "حفظ التعديلات"
                      : "إضافة المنتج"}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
