"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCart } from "../context/CartContext";
import {
  PREDEFINED_COLORS,
  Product,
  CLOTHING_SIZES,
  SHOE_SIZES,
  FASHION_CATEGORIES,
} from "@/lib/types";
import StoreSettingsTab from "./components/StoreSettingsTab";
import { WhatsAppIcon } from "../components/icons/SocialIcons";

const CATEGORIES = FASHION_CATEGORIES.map((c) => c.name);

export const BRAND_OPTIONS = [
  { id: "zara", name_ar: "زارا", name_en: "Zara", display: "زارا (Zara)" },
  { id: "hm", name_ar: "إتش آند إم", name_en: "H&M", display: "إتش آند إم (H&M)" },
  { id: "pullbear", name_ar: "بول آند بير", name_en: "Pull&Bear", display: "بول آند بير (Pull&Bear)" },
  { id: "bershka", name_ar: "بيرشكا", name_en: "Bershka", display: "بيرشكا (Bershka)" },
  { id: "lcwaikiki", name_ar: "إل سي وايكيكي", name_en: "LC Waikiki", display: "إل سي وايكيكي (LC Waikiki)" },
  { id: "defacto", name_ar: "ديفاكتو", name_en: "Defacto", display: "ديفاكتو (Defacto)" },
  { id: "nike", name_ar: "نايك", name_en: "Nike", display: "نايك (Nike)" },
  { id: "adidas", name_ar: "أديداس", name_en: "Adidas", display: "أديداس (Adidas)" },
  { id: "polo", name_ar: "بولو", name_en: "Polo", display: "بولو (Polo)" },
  { id: "mango", name_ar: "مانجو", name_en: "Mango", display: "مانجو (Mango)" },
  { id: "massimo", name_ar: "ماسيمو دوتي", name_en: "Massimo Dutti", display: "ماسيمو دوتي (Massimo Dutti)" },
  { id: "outfit-studio", name_ar: "أوتفيت ستوديو", name_en: "Outfit Studio", display: "أوتفيت ستوديو (Outfit Studio)" },
  { id: "other", name_ar: "أخرى", name_en: "Other", display: "أخرى (Other)" },
];

export function getBrandDisplay(brand: string | undefined): string {
  if (!brand) return "أوتفيت ستوديو (Outfit Studio)";
  const trimmed = brand.trim();
  if (trimmed.includes("(") && trimmed.includes(")")) return trimmed;
  const match = BRAND_OPTIONS.find(
    (b) =>
      b.id.toLowerCase() === trimmed.toLowerCase() ||
      b.name_en.toLowerCase() === trimmed.toLowerCase() ||
      b.name_ar === trimmed ||
      b.name_ar.replace(/[أإآ]/g, "ا") === trimmed.replace(/[أإآ]/g, "ا")
  );
  return match ? match.display : trimmed;
}

export const BADGE_OPTIONS = [
  "بدون شارة إضافية",
  "الأكثر طلباً 🔥",
  "الأعلى تقييماً ⭐",
  "الأكثر مبيعاً 💯",
  "وصل حديثاً ⚡",
  "عرض خاص 🎁",
  "كمية محدودة ⏳",
  "خصم مميز 💥",
  "كتابة شارة مخصصة...",
] as const;

const FIT_OPTIONS = ["", "Regular Fit", "Oversized Fit", "Slim Fit", "Relaxed Fit", "Tailored Fit", "Tapered Fit"];
const GENDER_OPTIONS = ["للجنسين (Unisex)", "رجالي", "حريمي"];
const SEASON_OPTIONS = ["طوال العام", "ربيع وصيف", "خريف وشتاء", "صيفي", "شتوي"];

function getSuggestedSizesForCategory(categoryName: string): string[] {
  const cat = FASHION_CATEGORIES.find((c) => c.name === categoryName);
  if (!cat) return [];
  if (cat.sizeType === "clothing") return ["S", "M", "L", "XL"];
  if (cat.sizeType === "shoes") return ["40", "41", "42", "43", "44"];
  return [];
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { setIsAdmin, settings, setSettings, formatPrice } = useCart();
  const [activeTab, setActiveTab] = useState<"products" | "orders" | "settings">("products");

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const [showProductModal, setShowProductModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [notification, setNotification] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [manualImageUrl, setManualImageUrl] = useState("");

  const [isSaving, setIsSaving] = useState(false);
  const [priceError, setPriceError] = useState("");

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

  const [form, setForm] = useState(initialFormState);

  function notify(msg: string) {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  }

  async function loadData() {
    setLoading(true);
    try {
      const [pRes, oRes] = await Promise.all([fetch("/api/products"), fetch("/api/orders")]);

      if (oRes.status === 401) {
        setIsAdmin(false);
        router.push("/admin/login");
        return;
      }

      setIsAdmin(true);
      const pData: any = await pRes.json();
      const oData: any = await oRes.json();

      if (pData.success) setProducts(pData.products || []);
      if (oData.success) setOrders(oData.orders || []);
    } catch (err) {
      console.error("Admin loadData error:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    if (typeof window !== "undefined") {
      localStorage.removeItem("outfit_admin_hint");
    }
    setIsAdmin(false);
    router.push("/admin/login");
  }

  async function handleMultipleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const currentCount = form.images.length;
    const remainingSlots = 10 - currentCount;

    if (remainingSlots <= 0) {
      alert("لقد وصلت للحد الأقصى المسموح به (10 صور للمنتج الواحد)");
      e.target.value = "";
      return;
    }

    const filesToUpload = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      notify(`تم أخذ أول ${remainingSlots} صور فقط للوصول إلى الحد الأقصى (10 صور)`);
    }

    setUploadingImage(true);
    setUploadError("");

    const formData = new FormData();
    filesToUpload.forEach((f) => formData.append("files", f));

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data: any = await res.json();
      if (data.success && Array.isArray(data.urls)) {
        setForm((prev) => {
          const combined = [...prev.images, ...data.urls].slice(0, 10);
          return { ...prev, images: combined };
        });
        notify(`تم رفع وتخزين ${data.urls.length} صور بنجاح ✓`);
      } else {
        setUploadError(data.error || "فشل رفع الصور، يرجى المحاولة مرة أخرى");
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
      alert("لقد وصلت للحد الأقصى المسموح به (10 صور)");
      return;
    }
    setForm((prev) => ({
      ...prev,
      images: [...prev.images, url].slice(0, 10),
    }));
    setManualImageUrl("");
    notify("تمت إضافة رابط الصورة بنجاح ✓");
  }

  function handleSetAsCover(idx: number) {
    if (idx === 0) return;
    setForm((prev) => {
      const imgs = [...prev.images];
      const [chosen] = imgs.splice(idx, 1);
      imgs.unshift(chosen);
      return { ...prev, images: imgs };
    });
    notify("تم تعيين الصورة كغلاف رئيسي للمنتج");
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
      notify("تم حذف ملف الصورة بنجاح");
    } catch (err) {
      console.error(err);
    }
  }

  function handleToggleSize(sz: string) {
    setForm((prev) => {
      const exists = prev.sizes.includes(sz);
      return {
        ...prev,
        sizes: exists ? prev.sizes.filter((s) => s !== sz) : [...prev.sizes, sz],
      };
    });
  }

  function handleToggleColor(colorObj: (typeof PREDEFINED_COLORS)[0]) {
    setForm((prev) => {
      const exists = prev.colors.some((c) => c.id === colorObj.id);
      if (exists) {
        return {
          ...prev,
          colors: prev.colors.filter((c) => c.id !== colorObj.id),
        };
      } else {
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
      }
    });
  }

  function handleUpdateColorQty(colorId: string, qty: number) {
    setForm((prev) => ({
      ...prev,
      colors: prev.colors.map((c) => (c.id === colorId ? { ...c, quantity: Math.max(0, qty) } : c)),
    }));
  }

  async function handleDeleteProduct(id: string | number, name: string) {
    if (
      !confirm(
        `هل أنت متأكد من حذف المنتج "${name}" نهائياً من قاعدة البيانات؟ لا يمكن التراجع عن هذا الإجراء.`
      )
    ) {
      return;
    }

    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const data: any = await res.json();
      if (data.success) {
        notify(`تم حذف المنتج "${name}" بنجاح ✓`);
        loadData();
      } else {
        alert(data.error || "فشل حذف المنتج من قاعدة البيانات");
      }
    } catch (err: any) {
      alert("حدث خطأ أثناء محاولة حذف المنتج: " + (err.message || "خطأ غير معروف"));
    }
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

  function resetForm() {
    setEditingProduct(null);
    setForm(initialFormState);
    setPriceError("");
    setManualImageUrl("");
    setUploadError("");
  }

  async function handleSaveProduct(e: React.FormEvent) {
    e.preventDefault();
    setPriceError("");

    if (!form.name.trim()) {
      alert("يرجى إدخال اسم المنتج بالكامل");
      return;
    }

    if (!form.category) {
      alert("يرجى اختيار القسم الرئيسي للمنتج");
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
        setPriceError("السعر قبل الخصم لا يمكن أن يكون رقمًا سالبًا.");
        return;
      }
      if (numOriginal <= numPrice) {
        setPriceError("السعر قبل الخصم يجب أن يكون أكبر من سعر البيع الحالي.");
        return;
      }
    }

    if (form.images.length === 0) {
      alert("يرجى إضافة صورة واحدة على الأقل للمنتج (رفع من الجهاز أو إدخال رابط)");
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
      sub: form.sub.trim() || [form.material.trim(), form.fit.trim()].filter(Boolean).join(" · "),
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
        notify(
          editingProduct
            ? "تم تحديث بيانات المنتج بنجاح ✓"
            : "تمت إضافة المنتج الجديد للكتالوج بنجاح ✓"
        );
        setShowProductModal(false);
        resetForm();
        loadData();
      } else {
        alert(data.error || "حدث خطأ أثناء حفظ المنتج في قاعدة البيانات");
      }
    } catch (err: any) {
      alert("فشل الاتصال بالخادم لحفظ المنتج: " + (err.message || "خطأ غير معروف"));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleUpdateOrderStatus(orderRef: string, newStatus: string) {
    try {
      const res = await fetch(`/api/orders/${orderRef}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data: any = await res.json();
      if (data.success) {
        notify(`تم تحديث حالة الطلب #${orderRef} إلى: ${newStatus}`);
        loadData();
      } else {
        alert(data.error || "فشل تحديث حالة الطلب");
      }
    } catch {
      alert("فشل تحديث حالة الطلب");
    }
  }

  const totalSales = orders.reduce((sum, o) => sum + (parseFloat(o.total_price || o.total) || 0), 0);
  const pendingOrders = orders.filter((o) => o.status === "قيد المراجعة" || o.status === "pending").length;
  const activeCatMeta = FASHION_CATEGORIES.find((c) => c.name === form.category);
  const storeName = settings?.store_name || "Outfit Store";

  return (
    <div className="min-h-screen bg-[#0b0f0d] text-white font-sans" dir="rtl">
      {/* Top Navbar */}
      <header className="bg-[#121815] border-b border-white/10 px-4 py-3 sm:px-6 sm:py-4 sticky top-0 z-30 shadow-md">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <Link
            href="/"
            title="الرجوع إلى المتجر"
            className="flex items-center gap-3 text-white no-underline group transition-opacity hover:opacity-90"
          >
            <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-lime-400/15 border border-lime-400 text-lime-400 grid place-items-center font-black text-sm sm:text-base transition-transform group-hover:scale-105 shadow-inner">
              🛍️
            </div>
            <div>
              <h1 className="text-base sm:text-lg font-black m-0 flex items-center gap-1.5 leading-tight">
                <span>لوحة تحكم</span>
                <span className="text-lime-400">{storeName}</span>
              </h1>
              <span className="text-[11px] text-neutral-400 block mt-0.5">
                نظام إدارة الأزياء والمخزون والطلبات · اضغط للرجوع للمتجر ↗
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3 justify-end">
            <Link
              href="/"
              className="px-3.5 sm:px-4 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-white/15 text-white text-xs sm:text-sm font-bold no-underline transition-colors flex items-center justify-center gap-1.5"
            >
              <span>زيارة المتجر الرئيسي</span>
              <span className="text-lime-400">↗</span>
            </Link>

            <button
              onClick={handleLogout}
              className="px-3.5 sm:px-4 py-2 rounded-full bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500 text-rose-300 text-xs sm:text-sm font-bold cursor-pointer transition-colors"
            >
              تسجيل الخروج
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-[1400px] mx-auto p-3 sm:p-6 md:p-8">
        {notification && (
          <div className="bg-lime-400/15 border border-lime-400 text-lime-400 px-4 py-3 rounded-xl mb-5 font-bold text-xs sm:text-sm flex items-center gap-2 animate-fadeIn">
            <span>✓</span>
            <span>{notification}</span>
          </div>
        )}

        {/* Stats Row */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4 mb-6 sm:mb-8">
          <div className="bg-[#141c18] border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-5">
            <span className="text-[11px] sm:text-xs text-neutral-400 block font-medium">
              إجمالي المنتجات المسجلة
            </span>
            <div className="text-lg sm:text-2xl md:text-3xl font-black text-white mt-1">
              {products.length}{" "}
              <small className="text-xs sm:text-sm text-lime-400 font-bold">قطعة / منتج</small>
            </div>
          </div>

          <div className="bg-[#141c18] border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-5">
            <span className="text-[11px] sm:text-xs text-neutral-400 block font-medium">
              إجمالي طلبات الشراء
            </span>
            <div className="text-lg sm:text-2xl md:text-3xl font-black text-white mt-1">
              {orders.length} <small className="text-xs sm:text-sm text-sky-400 font-bold">طلب</small>
            </div>
          </div>

          <div className="bg-[#141c18] border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-5">
            <span className="text-[11px] sm:text-xs text-neutral-400 block font-medium">
              طلبات بانتظار التأكيد
            </span>
            <div className="text-lg sm:text-2xl md:text-3xl font-black text-amber-400 mt-1">
              {pendingOrders}{" "}
              <small className="text-xs sm:text-sm text-neutral-300 font-bold">طلب معلق</small>
            </div>
          </div>

          <div className="bg-[#141c18] border border-white/10 rounded-xl sm:rounded-2xl p-3 sm:p-4 md:p-5">
            <span className="text-[11px] sm:text-xs text-neutral-400 block font-medium">
              حجم المبيعات الإجمالي
            </span>
            <div className="text-lg sm:text-2xl md:text-3xl font-black text-lime-400 mt-1">
              {formatPrice(totalSales)}
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-2 sm:gap-3 mb-6 border-b border-white/10 pb-3 sm:pb-4 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab("products")}
            className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-full font-extrabold text-xs sm:text-sm cursor-pointer border-0 whitespace-nowrap transition-all ${
              activeTab === "products"
                ? "bg-lime-400 text-black shadow-lg shadow-lime-400/20"
                : "bg-white/10 text-white hover:bg-white/15"
            }`}
          >
            👗 إدارة المنتجات والمخزون ({products.length})
          </button>

          <button
            onClick={() => setActiveTab("orders")}
            className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-full font-extrabold text-xs sm:text-sm cursor-pointer border-0 whitespace-nowrap transition-all ${
              activeTab === "orders"
                ? "bg-lime-400 text-black shadow-lg shadow-lime-400/20"
                : "bg-white/10 text-white hover:bg-white/15"
            }`}
          >
            📋 الطلبات والواتساب ({orders.length})
          </button>

          <button
            onClick={() => setActiveTab("settings")}
            className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-full font-extrabold text-xs sm:text-sm cursor-pointer border-0 whitespace-nowrap transition-all ${
              activeTab === "settings"
                ? "bg-lime-400 text-black shadow-lg shadow-lime-400/20"
                : "bg-white/10 text-white hover:bg-white/15"
            }`}
          >
            ⚙️ إعدادات المتجر العامة (Store Settings)
          </button>
        </div>

        {/* ========================================================= */}
        {/* TAB 1: PRODUCTS MANAGEMENT */}
        {/* ========================================================= */}
        {activeTab === "products" && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-xl font-black text-white">كتالوج الأزياء والمنتجات</h2>
                <p className="text-xs text-neutral-400 mt-1">
                  إدارة التيشيرتات، البناطيل، الفساتين والبدل، الأحذية، الشنط والإكسسوارات مع المقاسات والألوان والمخزون.
                </p>
              </div>

              <button
                onClick={() => {
                  resetForm();
                  setShowProductModal(true);
                }}
                className="px-5 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-black font-extrabold text-sm cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-lime-400/20 transition-all hover:scale-102"
              >
                <span>+</span>
                <span>إضافة منتج جديد</span>
              </button>
            </div>

            {loading ? (
              <div className="py-20 text-center text-neutral-400">جاري تحميل كتالوج المنتجات...</div>
            ) : products.length === 0 ? (
              <div className="bg-[#141c18] border border-white/10 rounded-2xl p-12 text-center">
                <span className="text-4xl block mb-3">🛍️</span>
                <h3 className="text-lg font-bold text-white mb-2">لا توجد منتجات مسجلة حالياً</h3>
                <p className="text-sm text-neutral-400 mb-6">ابدأ بإضافة أول قطعة أزياء أو إكسسوار في المتجر</p>
                <button
                  onClick={() => {
                    resetForm();
                    setShowProductModal(true);
                  }}
                  className="px-6 py-2.5 rounded-xl bg-lime-400 text-black font-extrabold text-sm cursor-pointer"
                >
                  إضافة أول منتج
                </button>
              </div>
            ) : (
              <div className="bg-[#141c18] border border-white/10 rounded-2xl overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-right text-sm">
                    <thead>
                      <tr className="border-b border-white/10 bg-white/5 text-neutral-400 text-xs">
                        <th className="p-4">المنتج</th>
                        <th className="p-4">القسم / البراند</th>
                        <th className="p-4">المقاسات</th>
                        <th className="p-4">السعر</th>
                        <th className="p-4">المخزون الكلي</th>
                        <th className="p-4">الألوان المتوفرة</th>
                        <th className="p-4">الإجراءات</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {products.map((p) => {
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
                        return (
                          <tr key={p.id} className="hover:bg-white/[0.02] transition-colors">
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-xl bg-black/40 border border-white/10 overflow-hidden relative shrink-0 flex items-center justify-center p-1">
                                  <img
                                    src={coverImg}
                                    alt={p.name}
                                    className="w-full h-full object-contain"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src = "/img/placeholder.png";
                                    }}
                                  />
                                </div>
                                <div>
                                  <h4 className="font-bold text-white text-sm line-clamp-1">{p.name}</h4>
                                  <div className="text-[11px] text-neutral-400 mt-0.5 flex items-center gap-2">
                                    {p.specifications?.material && <span>{p.specifications.material}</span>}
                                    {p.specifications?.gender && <span>· {p.specifications.gender}</span>}
                                  </div>
                                </div>
                              </div>
                            </td>

                            <td className="p-4">
                              <div className="text-xs text-white font-semibold">{p.category || p.cat}</div>
                              <div className="text-[11px] text-neutral-400 font-medium">
                                {getBrandDisplay(p.brand)}
                              </div>
                            </td>

                            <td className="p-4">
                              {prodSizes.length > 0 ? (
                                <div className="flex flex-wrap gap-1 max-w-[160px]">
                                  {prodSizes.map((sz) => (
                                    <span
                                      key={sz}
                                      className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-lime-300"
                                    >
                                      {sz}
                                    </span>
                                  ))}
                                </div>
                              ) : (
                                <span className="text-[11px] text-neutral-500">بدون مقاس</span>
                              )}
                            </td>

                            <td className="p-4 font-bold text-white">
                              <div>{formatPrice(p.price)}</div>
                              {(p.original_price || p.old_price) &&
                                Number(p.original_price || p.old_price) > p.price && (
                                  <div className="text-[11px] text-neutral-500 line-through">
                                    {formatPrice(p.original_price || p.old_price)}
                                  </div>
                                )}
                            </td>

                            <td className="p-4">
                              <span
                                className={`text-xs font-bold ${
                                  (p.quantity ?? 10) > 5
                                    ? "text-lime-400"
                                    : (p.quantity ?? 10) > 0
                                    ? "text-amber-400"
                                    : "text-rose-400"
                                }`}
                              >
                                {(p.quantity ?? 10) > 0 ? `${p.quantity ?? 10} قطعة` : "نفذ المخزون"}
                              </span>
                            </td>

                            <td className="p-4">
                              <div className="flex items-center gap-1.5 flex-wrap max-w-[150px]">
                                {Array.isArray(p.colors) && p.colors.length > 0 ? (
                                  p.colors.map((c, cIdx) => (
                                    <span
                                      key={c.id || c.color_id || cIdx}
                                      title={`${c.name_ar || c.color_name || c.name || ""} (${
                                        c.quantity || 0
                                      } قطعة)`}
                                      className="w-4 h-4 rounded-full border border-white/20 inline-block"
                                      style={{ backgroundColor: c.hex || c.hex_code || "#000" }}
                                    />
                                  ))
                                ) : (
                                  <span className="text-[11px] text-neutral-500">—</span>
                                )}
                              </div>
                            </td>

                            <td className="p-4">
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => startEdit(p)}
                                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-colors cursor-pointer"
                                >
                                  تعديل
                                </button>
                                <button
                                  onClick={() => handleDeleteProduct(p.id, p.name)}
                                  className="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-xs font-bold transition-colors cursor-pointer"
                                >
                                  حذف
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
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: ORDERS MANAGEMENT */}
        {/* ========================================================= */}
        {activeTab === "orders" && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-xl font-black text-white">طلبات العملاء والشحن</h2>
                <p className="text-xs text-neutral-400 mt-1">
                  إدارة طلبات المتجر مع إمكانية التواصل الفوري عبر الواتساب وتحديث حالات الشحن.
                </p>
              </div>
            </div>

            {orders.length === 0 ? (
              <div className="bg-[#141c18] border border-white/10 rounded-2xl p-12 text-center text-neutral-400">
                لا توجد طلبات واردة حتى الآن.
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order: any) => {
                  const refCode = order.order_ref || order.order_reference || order.id;
                  const items = Array.isArray(order.items)
                    ? order.items
                    : typeof order.items === "string"
                    ? JSON.parse(order.items)
                    : [];

                  const cleanPhone = (order.customer_phone || "").replace(/\D/g, "");
                  const intlPhone = cleanPhone.startsWith("0") ? `2${cleanPhone}` : cleanPhone;
                  const waUrl = `https://wa.me/${intlPhone}?text=${encodeURIComponent(
                    `مرحباً ${order.customer_name}، نتواصل معك بخصوص طلبك رقم #${refCode} من متجر ${storeName}.`
                  )}`;

                  return (
                    <div
                      key={order.id}
                      className="bg-[#141c18] border border-white/10 rounded-2xl p-4 sm:p-6 shadow-xl"
                    >
                      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4 mb-4">
                        <div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-lime-400 font-extrabold text-base">
                              #{refCode}
                            </span>
                            <span
                              className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                                order.status === "تم التسليم"
                                  ? "bg-lime-400/15 text-lime-400 border border-lime-400/30"
                                  : order.status === "جاري الشحن" || order.status === "تم الشحن"
                                  ? "bg-sky-400/15 text-sky-400 border border-sky-400/30"
                                  : order.status === "تم التأكيد"
                                  ? "bg-indigo-400/15 text-indigo-400 border border-indigo-400/30"
                                  : order.status === "ملغي"
                                  ? "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                                  : "bg-amber-400/15 text-amber-400 border border-amber-400/30"
                              }`}
                            >
                              {order.status || "قيد المراجعة"}
                            </span>
                          </div>

                          <div className="text-xs text-neutral-400 mt-1">
                            العميل: <strong className="text-white">{order.customer_name}</strong> · هاتف:{" "}
                            <span dir="ltr" className="font-mono text-neutral-300">
                              {order.customer_phone}
                            </span>
                            {order.governorate && ` · محافظة: ${order.governorate}`}
                          </div>
                          {order.address && (
                            <div className="text-xs text-neutral-400 mt-0.5">
                              العنوان بالتفصيل: <span className="text-neutral-200">{order.address}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-4 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-400 text-xs font-bold flex items-center gap-2 transition-colors no-underline"
                          >
                            <WhatsAppIcon className="w-4 h-4 fill-current shrink-0" />
                            <span>محادثة واتساب</span>
                          </a>

                          <select
                            value={order.status}
                            onChange={(e) => handleUpdateOrderStatus(refCode, e.target.value)}
                            className="bg-black/50 border border-white/20 rounded-xl px-3 py-2 text-xs text-white font-bold cursor-pointer focus:outline-none focus:border-lime-400"
                          >
                            <option value="قيد المراجعة">قيد المراجعة</option>
                            <option value="تم التأكيد">تم التأكيد</option>
                            <option value="جاري الشحن">جاري الشحن</option>
                            <option value="تم التسليم">تم التسليم</option>
                            <option value="ملغي">ملغي</option>
                          </select>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-bold text-neutral-400">المنتجات المطلوبة:</div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                          {items.map((item: any, idx: number) => (
                            <div
                              key={idx}
                              className="bg-black/30 border border-white/5 rounded-xl p-3 flex items-center gap-3"
                            >
                              <div className="w-10 h-10 rounded-lg bg-black/50 border border-white/10 relative overflow-hidden shrink-0 flex items-center justify-center p-1">
                                <img
                                  src={item.image || "/img/placeholder.png"}
                                  alt={item.name}
                                  className="w-full h-full object-contain"
                                  onError={(e) => {
                                    (e.target as HTMLImageElement).src = "/img/placeholder.png";
                                  }}
                                />
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="text-xs font-bold text-white truncate">{item.name}</div>
                                <div className="text-[11px] text-neutral-400 flex items-center gap-2 mt-0.5 flex-wrap">
                                  <span>
                                    {item.qty || item.quantity || 1} × {formatPrice(item.price)}
                                  </span>
                                  {(item.variant || item.size || item.color) && (
                                    <span className="text-lime-300">
                                      {item.variant ||
                                        [
                                          item.size ? `مقاس: ${item.size}` : null,
                                          item.color ? `لون: ${item.color}` : null,
                                        ]
                                          .filter(Boolean)
                                          .join(" · ")}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                        <span className="text-neutral-400">
                          طريقة الدفع:{" "}
                          {order.payment_method === "cod"
                            ? "الدفع عند الاستلام (COD)"
                            : order.payment_method === "vodafone_cash"
                            ? "فودافون كاش"
                            : order.payment_method === "instapay"
                            ? "إنستاباي"
                            : "أونلاين"}
                        </span>
                        <div className="text-sm font-black text-lime-400">
                          الإجمالي: {formatPrice(parseFloat(order.total_price || order.total) || 0)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: STORE SETTINGS */}
        {/* ========================================================= */}
        {activeTab === "settings" && (
          <StoreSettingsTab
            initialSettings={settings}
            onSaved={(updated) => {
              setSettings(updated);
              if (typeof window !== "undefined") {
                sessionStorage.removeItem("outfit_store_bootstrap");
                try {
                  localStorage.setItem("outfit_store_settings", JSON.stringify(updated));
                  localStorage.setItem(
                    "outfit_brand_colors",
                    JSON.stringify({
                      primary: updated.primary_color,
                      secondary: updated.secondary_color,
                    })
                  );
                } catch {}
              }
              setNotification("تم حفظ وتحديث إعدادات المتجر بنجاح ✓");
              setTimeout(() => setNotification(""), 4000);
            }}
            showToast={(msg) => {
              setNotification(msg);
              setTimeout(() => setNotification(""), 4000);
            }}
          />
        )}
      </main>

      {/* ========================================================= */}
      {/* PRODUCT CREATE / EDIT MODAL */}
      {/* ========================================================= */}
      {showProductModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
          <div className="bg-[#141c18] border border-white/15 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto p-4 sm:p-6 md:p-8 shadow-2xl my-auto text-right">
            <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
              <div>
                <h3 className="text-lg sm:text-xl font-black text-white">
                  {editingProduct ? `تعديل المنتج: ${editingProduct.name}` : "إضافة منتج جديد للكتالوج"}
                </h3>
                <span className="text-xs text-neutral-400 block mt-0.5">
                  أدخل بيانات ومواصفات القطعة، حدد المقاسات والألوان والمخزون، وارفع حتى 10 صور.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setShowProductModal(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white grid place-items-center cursor-pointer transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-6">
              {/* القسم الأول: البيانات الأساسية */}
              <div className="space-y-4">
                <div className="text-xs font-bold text-lime-400 flex items-center gap-2">
                  <span>📋</span>
                  <span>البيانات الأساسية:</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-neutral-300 mb-1.5">
                      اسم المنتج بالكامل *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="مثال: تيشيرت أوفر سايز قطن مصري 100%"
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      className="w-full bg-black/50 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-lime-400"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-300 mb-1.5">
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
                      className="w-full bg-black/50 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-lime-400 cursor-pointer font-medium"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-300 mb-1.5">
                      البراند / الماركة
                    </label>
                    <select
                      value={form.brand}
                      onChange={(e) => setForm({ ...form, brand: e.target.value })}
                      className="w-full bg-black/50 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-lime-400 cursor-pointer font-medium"
                    >
                      {BRAND_OPTIONS.map((b) => (
                        <option key={b.id} value={b.display}>
                          {b.display}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-300 mb-1.5">
                      وصف مختصر (Subtitle)
                    </label>
                    <input
                      type="text"
                      placeholder="مثال: قصة مريحة · قطن ثقيل 240 جرام"
                      value={form.sub}
                      onChange={(e) => setForm({ ...form, sub: e.target.value })}
                      className="w-full bg-black/50 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-lime-400"
                    />
                  </div>

                  {/* الشارة الترويجية */}
                  <div className="sm:col-span-2 bg-white/[0.02] border border-white/10 rounded-xl p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-lime-400">
                        الشارة الترويجية أعلى الكارت (Badge Text)
                      </label>
                      <span className="text-[10px] text-neutral-400">اختياري</span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={form.badge_choice}
                        onChange={(e) => setForm({ ...form, badge_choice: e.target.value })}
                        className="w-full bg-black/50 border border-white/15 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-lime-400 font-medium cursor-pointer"
                      >
                        {BADGE_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>

                      {form.badge_choice === "كتابة شارة مخصصة..." && (
                        <input
                          type="text"
                          placeholder="اكتب نص الشارة المخصصة (مثال: إصدار محدود)"
                          value={form.custom_badge}
                          onChange={(e) => setForm({ ...form, custom_badge: e.target.value })}
                          className="w-full bg-black/50 border border-lime-400/50 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white focus:outline-none focus:border-lime-400"
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* القسم الثاني: السعر والخصومات */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-lime-400 flex items-center gap-2">
                  <span>💰</span>
                  <span>التسعير والعروض:</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-black/30 p-4 rounded-xl border border-white/5">
                  <div>
                    <label className="block text-xs font-bold text-neutral-300 mb-1.5">
                      سعر البيع (ج.م) *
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
                      className="w-full bg-black/50 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-lime-400 font-bold"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-neutral-300 mb-1.5">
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
                      className="w-full bg-black/50 border border-white/15 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-lime-400"
                    />
                  </div>
                </div>

                {priceError && (
                  <div className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-lg p-2.5 font-bold">
                    ⚠️ {priceError}
                  </div>
                )}
              </div>

              {/* القسم الثالث: المقاسات المتاحة (اختيارية ومرنة حسب القسم) */}
              <div className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <span className="text-xs font-bold text-neutral-300 block">
                      المقاسات المتوفرة (اختياري — اتركها فارغة للشنط والإكسسوارات بدون مقاس):
                    </span>
                    <span className="text-[10px] text-neutral-500">
                      محدد: {form.sizes.length > 0 ? form.sizes.join(" · ") : "بدون مقاسات محددة (مقاس موحد)"}
                    </span>
                  </div>
                  {form.sizes.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, sizes: [] })}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] text-neutral-300 font-bold cursor-pointer"
                    >
                      مسح جميع المقاسات
                    </button>
                  )}
                </div>

                {/* مقاسات الملابس */}
                {activeCatMeta?.sizeType !== "shoes" && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] text-neutral-400 font-bold block">مقاسات الملابس:</span>
                    <div className="flex flex-wrap gap-2">
                      {CLOTHING_SIZES.map((sz) => {
                        const selected = form.sizes.includes(sz);
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => handleToggleSize(sz)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                              selected
                                ? "bg-lime-400 text-black"
                                : "bg-white/5 text-neutral-300 border border-white/10 hover:bg-white/10"
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* مقاسات الأحذية */}
                {(activeCatMeta?.sizeType === "shoes" || !activeCatMeta) && (
                  <div className="space-y-1.5">
                    <span className="text-[11px] text-neutral-400 font-bold block">مقاسات الأحذية:</span>
                    <div className="flex flex-wrap gap-2">
                      {SHOE_SIZES.map((sz) => {
                        const selected = form.sizes.includes(sz);
                        return (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => handleToggleSize(sz)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                              selected
                                ? "bg-lime-400 text-black"
                                : "bg-white/5 text-neutral-300 border border-white/10 hover:bg-white/10"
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

              {/* القسم الرابع: مواصفات القطعة والخامة */}
              <div className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-3">
                <div className="text-xs font-bold text-neutral-300">مواصفات القطعة والخامة (اختياري):</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-neutral-400 mb-1">الخامة / القماش</label>
                    <input
                      type="text"
                      placeholder="مثال: قطن مصري 100% / جلد طبيعي"
                      value={form.material}
                      onChange={(e) => setForm({ ...form, material: e.target.value })}
                      className="w-full bg-black/50 border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-neutral-400 mb-1">القصة (Fit)</label>
                    <select
                      value={form.fit}
                      onChange={(e) => setForm({ ...form, fit: e.target.value })}
                      className="w-full bg-black/50 border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-medium"
                    >
                      {FIT_OPTIONS.map((f) => (
                        <option key={f} value={f}>
                          {f || "غير محدد (شنط / أحذية / إكسسوارات)"}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-neutral-400 mb-1">الفئة</label>
                    <select
                      value={form.gender}
                      onChange={(e) => setForm({ ...form, gender: e.target.value })}
                      className="w-full bg-black/50 border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-medium"
                    >
                      {GENDER_OPTIONS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-neutral-400 mb-1">الموسم</label>
                    <select
                      value={form.season}
                      onChange={(e) => setForm({ ...form, season: e.target.value })}
                      className="w-full bg-black/50 border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-medium"
                    >
                      {SEASON_OPTIONS.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-neutral-400 mb-1">الأبعاد (للشنط والإكسسوارات)</label>
                    <input
                      type="text"
                      placeholder="مثال: 30 × 22 × 12 سم"
                      value={form.dimensions}
                      onChange={(e) => setForm({ ...form, dimensions: e.target.value })}
                      className="w-full bg-black/50 border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-neutral-400 mb-1">العناية والغسيل</label>
                    <input
                      type="text"
                      placeholder="مثال: غسيل بارد 30°"
                      value={form.care}
                      onChange={(e) => setForm({ ...form, care: e.target.value })}
                      className="w-full bg-black/50 border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
                    />
                  </div>
                </div>
              </div>

              {/* القسم الخامس: الألوان والمخزون (اختياري) */}
              <div className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-3">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <span className="text-xs font-bold text-neutral-300">
                    الألوان المتاحة والكميات (اختياري):
                  </span>
                  <span className="text-[11px] text-lime-400 font-bold">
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
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? "bg-lime-400/20 text-lime-400 border border-lime-400/60"
                            : "bg-white/5 text-neutral-300 border border-white/10 hover:bg-white/10"
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/20"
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
                        className="bg-black/40 border border-white/10 rounded-lg p-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="w-4 h-4 rounded-full border border-white/20 shrink-0"
                            style={{ backgroundColor: c.hex }}
                          />
                          <span className="text-xs text-white font-bold">{c.name_ar}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <input
                            type="number"
                            min="0"
                            value={c.quantity}
                            onChange={(e) => handleUpdateColorQty(c.id, parseInt(e.target.value) || 0)}
                            className="w-14 bg-white/10 border border-white/20 rounded px-1.5 py-1 text-xs text-center text-white"
                          />
                          <span className="text-[10px] text-neutral-400">قطعة</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="pt-2 flex items-center gap-3">
                    <label className="text-xs text-neutral-300 font-bold">
                      المخزون الكلي المتاح (بدون ألوان محددة):
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={form.quantity}
                      onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) || 0 })}
                      className="w-24 bg-black/50 border border-white/15 rounded-lg px-3 py-1.5 text-xs text-white text-center font-bold"
                    />
                  </div>
                )}
              </div>

              {/* صور المنتج */}
              <div className="bg-black/30 p-4 rounded-xl border border-white/5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-neutral-300">
                    صور المنتج (حتى 10 صور) · الصورة الأولى هي الغلاف
                  </span>
                  <span className="text-[11px] text-neutral-400">{form.images.length} / 10 صور</span>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <label className="flex-1 cursor-pointer bg-white/5 hover:bg-white/10 border border-dashed border-white/20 rounded-xl p-3 text-center transition-colors">
                    <input
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleMultipleImageUpload}
                      disabled={uploadingImage || form.images.length >= 10}
                      className="hidden"
                    />
                    <span className="text-xs text-lime-400 font-bold block">
                      {uploadingImage
                        ? "جاري رفع الصور وتخزينها..."
                        : "📁 اضغط لاختيار صور من جهازك (متعدد)"}
                    </span>
                    <span className="text-[10px] text-neutral-500 block mt-0.5">
                      JPG, PNG, WEBP حتى 5MB للملف الواحد
                    </span>
                  </label>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="أو ضع رابط صورة مباشر..."
                      value={manualImageUrl}
                      onChange={(e) => setManualImageUrl(e.target.value)}
                      className="bg-black/50 border border-white/15 rounded-xl px-3 py-2 text-xs text-white w-48 sm:w-64"
                    />
                    <button
                      type="button"
                      onClick={handleAddManualImage}
                      className="px-3 py-2 rounded-xl bg-white/10 text-white text-xs font-bold hover:bg-white/20 cursor-pointer"
                    >
                      إضافة
                    </button>
                  </div>
                </div>

                {uploadError && <div className="text-xs text-rose-400">{uploadError}</div>}

                {form.images.length > 0 && (
                  <div className="grid grid-cols-5 sm:grid-cols-10 gap-2 pt-2">
                    {form.images.map((img, idx) => (
                      <div
                        key={idx}
                        className={`relative aspect-square rounded-lg border overflow-hidden group bg-black/40 flex items-center justify-center p-1 ${
                          idx === 0 ? "border-lime-400" : "border-white/10"
                        }`}
                      >
                        <img
                          src={img}
                          alt="Product preview"
                          className="w-full h-full object-contain"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = "/img/placeholder.png";
                          }}
                        />
                        {idx === 0 && (
                          <span className="absolute top-1 right-1 bg-lime-400 text-black text-[9px] font-black px-1 rounded shadow z-10 pointer-events-none">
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
                          className="absolute top-1 left-1 z-20 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center shadow-md transition-transform hover:scale-110 cursor-pointer"
                        >
                          <svg
                            className="w-2.5 h-2.5 sm:w-3 sm:h-3"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                          </svg>
                        </button>

                        {idx !== 0 && (
                          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                            <button
                              type="button"
                              onClick={() => handleSetAsCover(idx)}
                              title="تعيين كغلاف رئيسي"
                              className="pointer-events-auto text-[10px] bg-lime-400 hover:bg-lime-300 text-black px-2 py-0.5 rounded font-black cursor-pointer shadow"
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
                <label className="block text-xs font-bold text-neutral-300 mb-1.5">
                  وصف المنتج ومميزاته بالتفصيل
                </label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="اكتب وصف القطعة بالتفصيل، الخامة، القصة، طرق التنسيق ونقاط القوة..."
                  className="w-full bg-black/50 border border-white/15 rounded-xl p-3.5 text-sm text-white focus:outline-none focus:border-lime-400"
                />
              </div>

              {/* Flags */}
              <div className="flex flex-wrap gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-neutral-300">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                    className="rounded accent-lime-400"
                  />
                  <span>تمييز المنتج في الصفحة الرئيسية (مميز)</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-neutral-300">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                    className="rounded accent-lime-400"
                  />
                  <span>عرض ونشر المنتج في المتجر فوراً (نشط)</span>
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => setShowProductModal(false)}
                  className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs sm:text-sm font-bold cursor-pointer transition-colors disabled:opacity-50"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-black text-xs sm:text-sm font-black cursor-pointer transition-colors shadow-lg shadow-lime-400/20 disabled:opacity-50 flex items-center gap-2"
                >
                  {isSaving && (
                    <span className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin inline-block" />
                  )}
                  <span>
                    {isSaving
                      ? "جاري الحفظ..."
                      : editingProduct
                      ? "حفظ التعديلات"
                      : "إضافة المنتج الآن"}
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
