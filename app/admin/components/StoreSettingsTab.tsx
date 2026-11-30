"use client";

import { useState, useEffect } from "react";
import { useCart } from "@/app/context/CartContext";
import {
  Palette,
  Coins,
  Globe,
  Truck,
  CreditCard,
  Image as ImageIcon,
  Save,
  RotateCcw,
  Check,
  AlertCircle,
  Upload,
  Trash2,
  Pencil,
  ChevronUp,
  ChevronDown,
  Plus,
  X,
  Eye,
  Tag,
  Phone,
  Smartphone,
  Gift,
  Banknote,
  Zap,
  Printer,
} from "lucide-react";
import { FacebookIcon, InstagramIcon, TikTokIcon, WhatsAppIcon } from "@/app/components/icons/SocialIcons";
import { useAnimatedPresence, useOverlayBehavior } from "@/app/components/MotionPrimitives";
import {
  StoreSettings,
  DEFAULT_STORE_SETTINGS,
  ShippingCity,
  HeroSlide,
  PhoneCountryOption,
  PRESET_PHONE_COUNTRIES,
  formatCurrency,
} from "@/lib/types";
import { ADMIN_CARD_CLASS, ADMIN_INPUT_CLASS } from "./AdminTypes";

interface StoreSettingsTabProps {
  initialSettings?: StoreSettings;
  onSaved?: (newSettings: StoreSettings) => void;
  showToast?: (msg: string) => void;
}

type SettingsSubTab = "brand" | "localization" | "social" | "shipping" | "payment" | "theme";

const COLOR_PRESETS = [
  { name: "أسود أتيليه", hex: "#161615" },
  { name: "بني كشمير", hex: "#6F5E4D" },
  { name: "زيتوني داكن", hex: "#3D4F40" },
  { name: "كحلي كلاسيكي", hex: "#1F2A37" },
  { name: "عنابي فاخر", hex: "#9E2A2B" },
  { name: "أخضر زمردي", hex: "#10B981" },
  { name: "أزرق سماوي", hex: "#0284C7" },
];

export default function StoreSettingsTab({
  initialSettings,
  onSaved,
  showToast,
}: StoreSettingsTabProps) {
  const { updateSettings } = useCart();
  const [settings, setSettings] = useState<StoreSettings>(initialSettings || DEFAULT_STORE_SETTINGS);
  const [savedSettings, setSavedSettings] = useState<StoreSettings>(initialSettings || DEFAULT_STORE_SETTINGS);
  const [subTab, setSubTab] = useState<SettingsSubTab>("brand");

  const [isSaving, setIsSaving] = useState(false);
  const [notification, setNotification] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingDarkLogo, setUploadingDarkLogo] = useState(false);
  const [uploadingVodafoneQR, setUploadingVodafoneQR] = useState(false);
  const [uploadingInstapayQR, setUploadingInstapayQR] = useState(false);
  const [uploadingHeroImg, setUploadingHeroImg] = useState(false);

  // Shipping city modal state
  const [showAddCityModal, setShowAddCityModal] = useState(false);
  const [newCity, setNewCity] = useState<Partial<ShippingCity>>({
    name: "",
    shipping: 60,
    days: "24-48 ساعة",
    is_active: true,
  });
  const [editingCityIndex, setEditingCityIndex] = useState<number | null>(null);

  // Hero slide modal state
  const [showAddSlideModal, setShowAddSlideModal] = useState(false);
  const [editingSlideIndex, setEditingSlideIndex] = useState<number | null>(null);
  const [slideForm, setSlideForm] = useState<Partial<HeroSlide>>({
    image: "",
    title: "",
    subtitle: "",
    badge: "تشكيلة الموسم الجديد",
    button_text: "تصفح الكولكشن",
    button_link: "/shop",
    is_active: true,
  });

  const [isLoadingSettings, setIsLoadingSettings] = useState(true);

  // Custom phone country state
  const [showAddPhoneCountry, setShowAddPhoneCountry] = useState(false);
  const [newPhoneCountry, setNewPhoneCountry] = useState({
    name: "",
    dial_code: "+",
    flag: "🌍",
    placeholder: "501234567",
    min_digits: 8,
    max_digits: 12,
  });

  const { shouldRender: renderCityModal, state: cityModalState } = useAnimatedPresence(showAddCityModal, 220);
  const { shouldRender: renderSlideModal, state: slideModalState } = useAnimatedPresence(showAddSlideModal, 220);
  useOverlayBehavior(showAddCityModal, () => setShowAddCityModal(false));
  useOverlayBehavior(showAddSlideModal, () => setShowAddSlideModal(false));

  const hasUnsavedChanges = JSON.stringify(settings) !== JSON.stringify(savedSettings);

  useEffect(() => {
    let isMounted = true;
    async function fetchFreshSettings() {
      try {
        setIsLoadingSettings(true);
        const res = await fetch(`/api/settings?t=${Date.now()}`, {
          cache: "no-store",
          headers: { "Cache-Control": "no-cache" },
        });
        const data: any = await res.json();
        if (isMounted && data.success && data.settings) {
          setSettings(data.settings);
          setSavedSettings(data.settings);
        }
      } catch (err) {
        console.error("Error fetching settings:", err);
      } finally {
        if (isMounted) setIsLoadingSettings(false);
      }
    }
    fetchFreshSettings();
    return () => {
      isMounted = false;
    };
  }, []);

  function notify(type: "success" | "error", text: string) {
    setNotification({ type, text });
    if (showToast) showToast(text);
    setTimeout(() => setNotification(null), 4000);
  }

  async function handleImageUpload(file: File): Promise<string | null> {
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data: any = await res.json();
      if (data.success && (data.url || (data.urls && data.urls[0]))) {
        return data.url || data.urls[0];
      }
      notify("error", data.error || "فشل رفع الصورة");
      return null;
    } catch (e: any) {
      notify("error", "فشل رفع الصورة: " + e.message);
      return null;
    }
  }

  async function handleSaveSettings() {
    if (!settings.store_name.trim()) {
      notify("error", "اسم المتجر مطلوب.");
      setSubTab("brand");
      return;
    }
    if (settings.free_shipping_threshold < 0) {
      notify("error", "حد الشحن المجاني يجب أن يكون رقماً موجباً.");
      setSubTab("shipping");
      return;
    }

    setIsSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Cache-Control": "no-cache",
        },
        body: JSON.stringify(settings),
      });
      const data: any = await res.json();
      if (data.success && data.settings) {
        setSettings(data.settings);
        setSavedSettings(data.settings);
        if (typeof window !== "undefined") {
          sessionStorage.removeItem("outfit_store_bootstrap");
          try {
            localStorage.setItem("outfit_store_settings", JSON.stringify(data.settings));
            localStorage.setItem(
              "outfit_brand_colors",
              JSON.stringify({
                primary: data.settings.primary_color,
                secondary: data.settings.secondary_color,
              })
            );
          } catch {}
        }
        if (typeof updateSettings === "function") {
          updateSettings(data.settings);
        }
        notify("success", "تم حفظ وتحديث كافة إعدادات المتجر بنجاح");
        if (onSaved) onSaved(data.settings);
      } else {
        notify("error", data.error || "فشل حفظ التعديلات");
      }
    } catch (err: any) {
      notify("error", "حدث خطأ أثناء حفظ الإعدادات: " + err.message);
    } finally {
      setIsSaving(false);
    }
  }

  function handleResetToDefaults() {
    if (window.confirm("هل أنت متأكد من استعادة كافة الإعدادات إلى القيم الافتراضية للمتجر؟")) {
      setSettings(DEFAULT_STORE_SETTINGS);
      notify("success", "تمت استعادة الإعدادات الافتراضية. لا تنس الضغط على حفظ التغييرات.");
    }
  }

  function handleSaveCity() {
    if (!newCity.name?.trim()) {
      alert("يرجى إدخال اسم المحافظة أو المدينة");
      return;
    }
    const currentCities = [...(settings.shipping_cities || [])];
    if (editingCityIndex !== null) {
      currentCities[editingCityIndex] = {
        id: currentCities[editingCityIndex].id,
        name: newCity.name.trim(),
        shipping: Number(newCity.shipping) || 0,
        days: newCity.days?.trim() || "24-48 ساعة",
        is_active: newCity.is_active ?? true,
      };
    } else {
      currentCities.push({
        id: `city-${Date.now()}`,
        name: newCity.name.trim(),
        shipping: Number(newCity.shipping) || 0,
        days: newCity.days?.trim() || "24-48 ساعة",
        is_active: newCity.is_active ?? true,
      });
    }
    setSettings({ ...settings, shipping_cities: currentCities });
    setShowAddCityModal(false);
    setEditingCityIndex(null);
    setNewCity({ name: "", shipping: 60, days: "24-48 ساعة", is_active: true });
  }

  function handleDeleteCity(index: number) {
    if (window.confirm(`هل أنت متأكد من حذف ${settings.shipping_cities[index]?.name}؟`)) {
      const updated = settings.shipping_cities.filter((_, i) => i !== index);
      setSettings({ ...settings, shipping_cities: updated });
    }
  }

  function handleToggleCityActive(index: number) {
    const updated = [...settings.shipping_cities];
    updated[index] = { ...updated[index], is_active: !updated[index].is_active };
    setSettings({ ...settings, shipping_cities: updated });
  }

  function handleBulkToggleCities(active: boolean) {
    const updated = settings.shipping_cities.map((c) => ({ ...c, is_active: active }));
    setSettings({ ...settings, shipping_cities: updated });
  }

  function handleSaveSlide() {
    if (!slideForm.image?.trim()) {
      alert("يرجى رفع أو إدخال رابط صورة للبانر");
      return;
    }
    const currentSlides = [...(settings.hero_slides || [])];
    if (editingSlideIndex !== null) {
      currentSlides[editingSlideIndex] = {
        ...currentSlides[editingSlideIndex],
        image: slideForm.image.trim(),
        title: slideForm.title?.trim() || "",
        subtitle: slideForm.subtitle?.trim() || "",
        badge: slideForm.badge?.trim() || "",
        button_text: slideForm.button_text?.trim() || "تصفح الكولكشن",
        button_link: slideForm.button_link?.trim() || "/shop",
        is_active: slideForm.is_active ?? true,
      };
    } else {
      currentSlides.push({
        id: `slide-${Date.now()}`,
        image: slideForm.image.trim(),
        title: slideForm.title?.trim() || "",
        subtitle: slideForm.subtitle?.trim() || "",
        badge: slideForm.badge?.trim() || "",
        button_text: slideForm.button_text?.trim() || "تصفح الكولكشن",
        button_link: slideForm.button_link?.trim() || "/shop",
        is_active: slideForm.is_active ?? true,
        sort_order: currentSlides.length + 1,
      });
    }
    setSettings({ ...settings, hero_slides: currentSlides });
    setShowAddSlideModal(false);
    setEditingSlideIndex(null);
    setSlideForm({
      image: "",
      title: "",
      subtitle: "",
      badge: "تشكيلة الموسم الجديد",
      button_text: "تصفح الكولكشن",
      button_link: "/shop",
      is_active: true,
    });
  }

  function handleDeleteSlide(index: number) {
    if (window.confirm("هل أنت متأكد من حذف هذه الشريحة؟")) {
      const updated = settings.hero_slides.filter((_, i) => i !== index);
      setSettings({ ...settings, hero_slides: updated });
    }
  }

  function handleMoveSlide(index: number, direction: "up" | "down") {
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= settings.hero_slides.length) return;
    const updated = [...settings.hero_slides];
    const temp = updated[index];
    updated[index] = updated[targetIdx];
    updated[targetIdx] = temp;
    updated.forEach((s, idx) => {
      s.sort_order = idx + 1;
    });
    setSettings({ ...settings, hero_slides: updated });
  }

  const SUBTABS: { id: SettingsSubTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "brand", label: "الهوية والشعار", icon: Palette },
    { id: "localization", label: "العملة والمنطقة", icon: Coins },
    { id: "social", label: "التواصل والتسويق", icon: Globe },
    { id: "shipping", label: "الشحن والمحافظات", icon: Truck },
    { id: "payment", label: "طرق الدفع", icon: CreditCard },
    { id: "theme", label: "المظهر وصور الهيرو", icon: ImageIcon },
  ];

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h2 className="text-lg font-extrabold text-[#161615]">إعدادات المتجر وهوية العلامة التجارية</h2>
            {isLoadingSettings ? (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#F5F4F0] text-[#6B6963] border border-[#E7E5DF]">
                جاري التحديث...
              </span>
            ) : hasUnsavedChanges ? (
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                تعديلات غير محفوظة
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                <Check className="w-3 h-3" />
                متزامن مع قاعدة البيانات
              </span>
            )}
          </div>
          <p className="text-xs text-[#6B6963] mt-1">
            تحكم في الشعار، العملات، أسعار الشحن للمحافظات، بوابات الدفع، وصور الواجهة الرئيسية.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleResetToDefaults}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-[#F5F4F0] border border-[#E7E5DF] text-[#161615] text-xs font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#6B6963]" />
            <span>استعادة الافتراضي</span>
          </button>

          <button
            type="button"
            onClick={handleSaveSettings}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#161615] hover:bg-[#2d2d2b] disabled:opacity-50 text-white font-bold text-xs sm:text-sm transition-colors shadow-xs cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? "جاري الحفظ..." : "حفظ التغييرات"}</span>
          </button>
        </div>
      </div>

      {/* Inline Notification */}
      {notification && (
        <div
          className={`p-3.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 ${
            notification.type === "success"
              ? "bg-emerald-50 border border-emerald-200 text-emerald-800"
              : "bg-red-50 border border-red-200 text-[#9E2A2B]"
          }`}
        >
          {notification.type === "success" ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{notification.text}</span>
        </div>
      )}

      {/* Sub-Tabs Navigation */}
      <div className="flex gap-1.5 border-b border-[#E7E5DF] pb-3 overflow-x-auto scrollbar-none">
        {SUBTABS.map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-2 border ${
                active
                  ? "bg-[#161615] text-white border-[#161615]"
                  : "bg-white text-[#6B6963] border-[#E7E5DF] hover:text-[#161615] hover:bg-[#F5F4F0]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* ==================================================================== */}
      {/* SECTION 1: BRAND & IDENTITY */}
      {/* ==================================================================== */}
      {subTab === "brand" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
              <h3 className="text-sm font-extrabold text-[#161615] flex items-center gap-2 border-b border-[#E7E5DF] pb-3">
                <Tag className="w-4 h-4 text-[#6B6963]" />
                <span>بيانات المتجر والوصف الرئيسي</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#161615] mb-1.5">اسم المتجر *</label>
                  <input
                    type="text"
                    value={settings.store_name}
                    onChange={(e) => setSettings({ ...settings, store_name: e.target.value })}
                    placeholder="مثال: OUTFIT"
                    className={`${ADMIN_INPUT_CLASS} font-bold`}
                  />
                  <span className="text-[11px] text-[#6B6963] mt-1 block">يظهر في رأس الموقع، الفوتر، وعناوين الفواتير.</span>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#161615] mb-1.5">الشعار اللفظي (Tagline)</label>
                  <input
                    type="text"
                    value={settings.tagline}
                    onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                    placeholder="أزياء عصرية · أحذية · إكسسوارات"
                    className={ADMIN_INPUT_CLASS}
                  />
                  <span className="text-[11px] text-[#6B6963] mt-1 block">عبارة موجزة تعبر عن هوية العلامة التجارية.</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#161615] mb-1.5">الوصف العام للمتجر (SEO)</label>
                <textarea
                  rows={4}
                  value={settings.description}
                  onChange={(e) => setSettings({ ...settings, description: e.target.value })}
                  placeholder="اكتب نبذة تعريفية مختصرة عن المتجر..."
                  className={`${ADMIN_INPUT_CLASS} leading-relaxed`}
                />
                <span className="text-[11px] text-[#6B6963] mt-1 block">يستخدم في الفوتر السفلي ومحركات البحث.</span>
              </div>
            </div>

            {/* Logo Management */}
            <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
              <h3 className="text-sm font-extrabold text-[#161615] flex items-center gap-2 border-b border-[#E7E5DF] pb-3">
                <ImageIcon className="w-4 h-4 text-[#6B6963]" />
                <span>شعار المتجر (Logo)</span>
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Main Header Logo */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#161615]">اللوجو الرئيسي (Header Logo)</label>
                    <span className="text-[10px] text-[#6B6963]">PNG / SVG</span>
                  </div>

                  <div className="border border-dashed border-[#D6D3CD] rounded-xl p-4 bg-[#F5F4F0] text-center flex flex-col items-center justify-center min-h-[140px]">
                    {settings.logo_url ? (
                      <div className="space-y-3">
                        <div className="h-14 w-44 mx-auto flex items-center justify-center bg-white rounded-lg p-2 border border-[#E7E5DF]">
                          <img src={settings.logo_url} alt="Main Logo" className="max-h-full max-w-full object-contain" />
                        </div>
                        <div className="flex items-center gap-2 justify-center">
                          <label className="px-3 py-1 rounded-lg bg-white hover:bg-[#F5F4F0] border border-[#E7E5DF] text-[11px] font-bold text-[#161615] cursor-pointer transition-colors">
                            <span>استبدال الشعار</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                setUploadingLogo(true);
                                const url = await handleImageUpload(file);
                                if (url) setSettings({ ...settings, logo_url: url });
                                setUploadingLogo(false);
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => setSettings({ ...settings, logo_url: "" })}
                            className="px-3 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-[#9E2A2B] border border-red-200 text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Upload className="w-6 h-6 text-[#6B6963] mx-auto" />
                        <label className="inline-block px-4 py-1.5 rounded-xl bg-[#161615] hover:bg-[#2d2d2b] text-white font-bold text-xs cursor-pointer transition-colors">
                          {uploadingLogo ? "جاري الرفع..." : "اختر صورة الشعار"}
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingLogo}
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setUploadingLogo(true);
                              const url = await handleImageUpload(file);
                              if (url) setSettings({ ...settings, logo_url: url });
                              setUploadingLogo(false);
                            }}
                          />
                        </label>
                        <span className="text-[10px] text-[#6B6963] block">يفضل خلفية شفافة بصيغة PNG أو SVG</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <span className="text-[11px] text-[#6B6963] block mb-1">أو رابط مباشر للصورة:</span>
                    <input
                      type="url"
                      value={settings.logo_url}
                      onChange={(e) => setSettings({ ...settings, logo_url: e.target.value })}
                      placeholder="https://example.com/logo.png"
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                </div>

                {/* Secondary / Print Logo */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-[#161615]">شعار بديل / الفواتير</label>
                    <span className="text-[10px] text-[#6B6963]">اختياري</span>
                  </div>

                  <div className="border border-dashed border-[#D6D3CD] rounded-xl p-4 bg-[#F5F4F0] text-center flex flex-col items-center justify-center min-h-[140px]">
                    {settings.logo_dark_url ? (
                      <div className="space-y-3">
                        <div className="h-14 w-44 mx-auto flex items-center justify-center bg-white rounded-lg p-2 border border-[#E7E5DF]">
                          <img src={settings.logo_dark_url} alt="Print Logo" className="max-h-full max-w-full object-contain" />
                        </div>
                        <div className="flex items-center gap-2 justify-center">
                          <label className="px-3 py-1 rounded-lg bg-white hover:bg-[#F5F4F0] border border-[#E7E5DF] text-[11px] font-bold text-[#161615] cursor-pointer transition-colors">
                            <span>استبدال</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={async (e) => {
                                const file = e.target.files?.[0];
                                if (!file) return;
                                setUploadingDarkLogo(true);
                                const url = await handleImageUpload(file);
                                if (url) setSettings({ ...settings, logo_dark_url: url });
                                setUploadingDarkLogo(false);
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => setSettings({ ...settings, logo_dark_url: "" })}
                            className="px-3 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-[#9E2A2B] border border-red-200 text-[11px] font-bold transition-colors cursor-pointer"
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Printer className="w-6 h-6 text-[#6B6963] mx-auto" />
                        <label className="inline-block px-4 py-1.5 rounded-xl bg-white hover:bg-[#E7E5DF] border border-[#E7E5DF] text-[#161615] font-bold text-xs cursor-pointer transition-colors">
                          {uploadingDarkLogo ? "جاري الرفع..." : "رفع شعار بديل"}
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingDarkLogo}
                            className="hidden"
                            onChange={async (e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              setUploadingDarkLogo(true);
                              const url = await handleImageUpload(file);
                              if (url) setSettings({ ...settings, logo_dark_url: url });
                              setUploadingDarkLogo(false);
                            }}
                          />
                        </label>
                        <span className="text-[10px] text-[#6B6963] block">يصلح للفواتير المطبوعة أو الخلفيات الداكنة</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <span className="text-[11px] text-[#6B6963] block mb-1">أو رابط الشعار البديل:</span>
                    <input
                      type="url"
                      value={settings.logo_dark_url || ""}
                      onChange={(e) => setSettings({ ...settings, logo_dark_url: e.target.value })}
                      placeholder="https://example.com/logo-alt.png"
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Live Header Preview */}
          <div className="lg:col-span-4 space-y-5">
            <div className={`${ADMIN_CARD_CLASS} p-5 sticky top-24`}>
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#161615] mb-3">
                <Eye className="w-4 h-4 text-[#6B6963]" />
                <span>معاينة حية لرأس المتجر</span>
              </div>

              <div className="bg-white border border-[#E7E5DF] rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-3">
                  {settings.logo_url ? (
                    <img src={settings.logo_url} alt={settings.store_name} className="h-9 max-w-[130px] object-contain" />
                  ) : (
                    <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-[#161615] text-white shrink-0 font-black text-xs">
                      {(settings.store_name || "O").slice(0, 1).toUpperCase()}
                    </div>
                  )}

                  <div className="flex flex-col">
                    <span className="font-extrabold text-sm text-[#161615] tracking-wider leading-none">
                      {settings.store_name || "OUTFIT"}
                    </span>
                    <span className="text-[10px] font-medium text-[#6B6963] mt-1">{settings.tagline}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E7E5DF] text-[11px] text-[#6B6963] line-clamp-3">
                  {settings.description}
                </div>
              </div>

              <div className="mt-4 p-3 bg-[#F5F4F0] rounded-xl border border-[#E7E5DF] text-[11px] text-[#6B6963] space-y-1">
                <div className="font-bold text-[#161615]">نصيحة التصميم:</div>
                <p>استخدم شعاراً أفقياً واضحاً بخلفية شفافة ليتناغم مع الشريط العلوي الأبيض للواجهة.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SECTION 2: LOCALIZATION & CURRENCY */}
      {/* ==================================================================== */}
      {subTab === "localization" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <div className={`${ADMIN_CARD_CLASS} p-5 space-y-5`}>
              <h3 className="text-sm font-extrabold text-[#161615] flex items-center gap-2 border-b border-[#E7E5DF] pb-3">
                <Coins className="w-4 h-4 text-[#6B6963]" />
                <span>إعدادات العملة وصيغ العرض</span>
              </h3>

              <div>
                <label className="block text-xs font-bold text-[#161615] mb-2">العملة المعتمدة للمتجر *</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { code: "EGP" as const, flag: "🇪🇬", name: "الجنيه المصري", sub: "العملة الأساسية (ج.م)" },
                    { code: "USD" as const, flag: "🇺🇸", name: "الدولار الأمريكي", sub: "United States Dollar ($)" },
                    { code: "SAR" as const, flag: "🇸🇦", name: "الريال السعودي", sub: "Saudi Riyal (ر.س)" },
                  ].map((c) => {
                    const active = settings.currency === c.code;
                    return (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => setSettings({ ...settings, currency: c.code })}
                        className={`p-3.5 rounded-xl border text-right transition-colors cursor-pointer ${
                          active
                            ? "bg-[#F5F4F0] border-[#161615] text-[#161615]"
                            : "bg-white border-[#E7E5DF] text-[#6B6963] hover:bg-[#F5F4F0]/60"
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-extrabold text-sm text-[#161615]">
                            {c.flag} {c.code}
                          </span>
                          {active && <Check className="w-4 h-4 text-[#161615]" />}
                        </div>
                        <div className="font-bold text-xs text-[#161615]">{c.name}</div>
                        <div className="text-[10px] text-[#6B6963] mt-0.5">{c.sub}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pt-2">
                <label className="block text-xs font-bold text-[#161615] mb-2">طريقة وتنسيق ظهور العملة *</label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    { fmt: "symbol_after_arabic" as const, title: "رمز عربي بعد السعر (موصى به)" },
                    { fmt: "symbol_before_english" as const, title: "رمز إنجليزي قبل السعر" },
                    { fmt: "symbol_after_english" as const, title: "رمز إنجليزي بعد السعر" },
                    { fmt: "symbol_before_arabic" as const, title: "رمز عربي قبل السعر" },
                  ].map((item) => {
                    const checked = settings.currency_format === item.fmt;
                    return (
                      <label
                        key={item.fmt}
                        className={`p-3.5 rounded-xl border flex items-start gap-3 cursor-pointer transition-colors ${
                          checked
                            ? "bg-[#F5F4F0] border-[#161615] text-[#161615]"
                            : "bg-white border-[#E7E5DF] text-[#6B6963] hover:bg-[#F5F4F0]/50"
                        }`}
                      >
                        <input
                          type="radio"
                          name="currency_format"
                          checked={checked}
                          onChange={() => setSettings({ ...settings, currency_format: item.fmt })}
                          className="mt-1 accent-[#161615]"
                        />
                        <div>
                          <div className="font-bold text-xs text-[#161615]">{item.title}</div>
                          <div className="text-[11px] text-[#6B6963] font-bold mt-1">
                            مثال: {formatCurrency(250, { currency: settings.currency, currency_format: item.fmt })}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E7E5DF]">
                <label className="block text-xs font-bold text-[#161615] mb-1.5">
                  رمز العملة المخصص (اختياري)
                </label>
                <input
                  type="text"
                  value={settings.custom_currency_symbol || ""}
                  onChange={(e) => setSettings({ ...settings, custom_currency_symbol: e.target.value })}
                  placeholder="مثال: ج.م أو USD أو ر.س"
                  className={`${ADMIN_INPUT_CLASS} font-mono`}
                />
                <span className="text-[11px] text-[#6B6963] mt-1 block">اتركه فارغاً لاستخدام الرمز القياسي للعملة.</span>
              </div>
            </div>

            {/* Phone Country Codes */}
            <div className={`${ADMIN_CARD_CLASS} p-5 space-y-5`}>
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E7E5DF] pb-3">
                <h3 className="text-sm font-extrabold text-[#161615] flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[#6B6963]" />
                  <span>رموز دول الهاتف المسموحة عند الطلب</span>
                </h3>
                <button
                  type="button"
                  onClick={() => setShowAddPhoneCountry(!showAddPhoneCountry)}
                  className="px-3 py-1.5 rounded-lg bg-[#F5F4F0] hover:bg-[#E7E5DF] border border-[#E7E5DF] text-[#161615] text-xs font-bold transition-colors cursor-pointer"
                >
                  {showAddPhoneCountry ? "إغلاق" : "+ إضافة دولة مخصصة"}
                </button>
              </div>

              <p className="text-xs text-[#6B6963] leading-relaxed">
                حدّد الدول المسموح للعملاء بإدخال أرقام هواتفهم منها في نافذة إتمام الطلب.
              </p>

              <div>
                <span className="block text-xs font-bold text-[#161615] mb-2">إضافة سريعة لدول شائعة:</span>
                <div className="flex flex-wrap gap-2">
                  {PRESET_PHONE_COUNTRIES.map((preset) => {
                    const currentList = settings.phone_countries || DEFAULT_STORE_SETTINGS.phone_countries || [];
                    const alreadyAdded = currentList.some(
                      (c) => c.id === preset.id || c.dial_code === preset.dial_code
                    );
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        disabled={alreadyAdded}
                        onClick={() => {
                          setSettings({
                            ...settings,
                            phone_countries: [...currentList, { ...preset, is_active: true }],
                          });
                        }}
                        className={`px-2.5 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 transition-colors ${
                          alreadyAdded
                            ? "bg-[#F5F4F0] border-[#E7E5DF] text-[#6B6963] opacity-60 cursor-not-allowed"
                            : "bg-white border-[#E7E5DF] text-[#161615] hover:border-[#161615] cursor-pointer"
                        }`}
                      >
                        <span>{preset.flag}</span>
                        <span>{preset.name}</span>
                        <span dir="ltr" className="font-mono text-[11px] text-[#6B6963]">
                          {preset.dial_code}
                        </span>
                        {alreadyAdded && <Check className="w-3 h-3 text-emerald-600" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {showAddPhoneCountry && (
                <div className="bg-[#F5F4F0] border border-[#E7E5DF] rounded-xl p-4 space-y-3">
                  <div className="text-xs font-extrabold text-[#161615]">إضافة رمز دولة مخصص</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#6B6963] mb-1">اسم الدولة *</label>
                      <input
                        type="text"
                        value={newPhoneCountry.name}
                        onChange={(e) => setNewPhoneCountry({ ...newPhoneCountry, name: e.target.value })}
                        placeholder="مثال: العراق"
                        className={ADMIN_INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#6B6963] mb-1">رمز الدولة *</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={newPhoneCountry.dial_code}
                        onChange={(e) => setNewPhoneCountry({ ...newPhoneCountry, dial_code: e.target.value })}
                        placeholder="+964"
                        className={`${ADMIN_INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#6B6963] mb-1">العلم</label>
                      <input
                        type="text"
                        value={newPhoneCountry.flag}
                        onChange={(e) => setNewPhoneCountry({ ...newPhoneCountry, flag: e.target.value })}
                        placeholder="🇮🇶"
                        className={ADMIN_INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#6B6963] mb-1">مثال للرقم</label>
                      <input
                        type="text"
                        dir="ltr"
                        value={newPhoneCountry.placeholder}
                        onChange={(e) => setNewPhoneCountry({ ...newPhoneCountry, placeholder: e.target.value })}
                        placeholder="07701234567"
                        className={`${ADMIN_INPUT_CLASS} font-mono`}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#6B6963] mb-1">أقل عدد أرقام</label>
                      <input
                        type="number"
                        min={5}
                        max={15}
                        value={newPhoneCountry.min_digits}
                        onChange={(e) =>
                          setNewPhoneCountry({ ...newPhoneCountry, min_digits: Number(e.target.value) || 8 })
                        }
                        className={ADMIN_INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-[#6B6963] mb-1">أقصى عدد أرقام</label>
                      <input
                        type="number"
                        min={5}
                        max={15}
                        value={newPhoneCountry.max_digits}
                        onChange={(e) =>
                          setNewPhoneCountry({ ...newPhoneCountry, max_digits: Number(e.target.value) || 12 })
                        }
                        className={ADMIN_INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => {
                        const name = newPhoneCountry.name.trim();
                        let dial = newPhoneCountry.dial_code.trim();
                        if (!name || !dial || dial === "+") {
                          notify("error", "يرجى إدخال اسم الدولة ورمزها (مثال: +964)");
                          return;
                        }
                        if (!dial.startsWith("+")) dial = `+${dial}`;
                        const currentList = settings.phone_countries || [];
                        const item: PhoneCountryOption = {
                          id: `custom-${Date.now()}`,
                          name,
                          dial_code: dial,
                          flag: newPhoneCountry.flag.trim() || "🌍",
                          placeholder: newPhoneCountry.placeholder.trim() || "123456789",
                          min_digits: Math.max(5, Math.min(15, newPhoneCountry.min_digits)),
                          max_digits: Math.max(newPhoneCountry.min_digits, Math.min(15, newPhoneCountry.max_digits)),
                          is_active: true,
                        };
                        setSettings({ ...settings, phone_countries: [...currentList, item] });
                        setNewPhoneCountry({
                          name: "",
                          dial_code: "+",
                          flag: "🌍",
                          placeholder: "501234567",
                          min_digits: 8,
                          max_digits: 12,
                        });
                        setShowAddPhoneCountry(false);
                      }}
                      className="px-4 py-2 rounded-lg bg-[#161615] text-white font-bold text-xs hover:bg-[#2d2d2b] transition-colors cursor-pointer"
                    >
                      إضافة للقائمة
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-2">
                {(settings.phone_countries || DEFAULT_STORE_SETTINGS.phone_countries || []).map((country, idx, arr) => (
                  <div
                    key={country.id}
                    className={`flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl border transition-opacity ${
                      country.is_active ? "bg-white border-[#E7E5DF]" : "bg-[#F5F4F0] border-[#E7E5DF] opacity-60"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{country.flag}</span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#161615]">{country.name}</span>
                          <span dir="ltr" className="text-xs font-mono font-bold text-[#6B6963]">
                            {country.dial_code}
                          </span>
                          {idx === 0 && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#161615] text-white font-bold">
                              الافتراضية
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-[#6B6963] mt-0.5">
                          مثال: <span dir="ltr" className="font-mono">{country.placeholder}</span> · الطول:{" "}
                          {country.min_digits === country.max_digits
                            ? `${country.min_digits} أرقام`
                            : `${country.min_digits}-${country.max_digits} أرقام`}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const updated = [...arr];
                            const [moved] = updated.splice(idx, 1);
                            updated.unshift(moved);
                            setSettings({ ...settings, phone_countries: updated });
                          }}
                          className="px-2.5 py-1 rounded-lg bg-[#F5F4F0] hover:bg-[#E7E5DF] text-[10px] text-[#161615] font-bold cursor-pointer"
                        >
                          تعيين كافتراضي
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const activeCount = arr.filter((c) => c.is_active).length;
                          if (country.is_active && activeCount <= 1) {
                            notify("error", "يجب أن تبقى دولة واحدة مفعلة على الأقل");
                            return;
                          }
                          const updated = arr.map((c) =>
                            c.id === country.id ? { ...c, is_active: !c.is_active } : c
                          );
                          setSettings({ ...settings, phone_countries: updated });
                        }}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                          country.is_active
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-[#F5F4F0] text-[#6B6963] border-[#E7E5DF]"
                        }`}
                      >
                        {country.is_active ? "مفعلة" : "معطلة"}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (arr.length <= 1) {
                            notify("error", "يجب أن تحتوي القائمة على دولة واحدة على الأقل");
                            return;
                          }
                          setSettings({ ...settings, phone_countries: arr.filter((c) => c.id !== country.id) });
                        }}
                        className="px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-[#9E2A2B] border border-red-200 text-[11px] font-bold cursor-pointer"
                      >
                        حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Price Simulator */}
          <div className="lg:col-span-4 space-y-4">
            <div className={`${ADMIN_CARD_CLASS} p-5 sticky top-24 space-y-4`}>
              <span className="text-xs font-extrabold text-[#161615] block">معاينة عرض الأسعار في الواجهة</span>
              <div className="bg-[#F5F4F0] border border-[#E7E5DF] rounded-xl p-4 space-y-3 text-xs">
                <div className="flex justify-between items-center pb-2 border-b border-[#E7E5DF]">
                  <span className="text-[#6B6963]">سعر تيشيرت أو كاب:</span>
                  <span className="font-bold text-[#161615] text-sm">{formatCurrency(350, settings)}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-[#E7E5DF]">
                  <span className="text-[#6B6963]">سعر بنطلون أو حذاء:</span>
                  <span className="font-bold text-[#161615] text-sm">{formatCurrency(1450, settings)}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b border-[#E7E5DF]">
                  <span className="text-[#6B6963]">سعر بدلة كاملة:</span>
                  <span className="font-extrabold text-[#161615] text-base">{formatCurrency(4800, settings)}</span>
                </div>
                <div className="flex justify-between items-center pt-1 text-emerald-700">
                  <span className="font-bold">إجمالي الطلب:</span>
                  <span className="font-black text-base">{formatCurrency(6600, settings)}</span>
                </div>
              </div>
              <p className="text-[11px] text-[#6B6963] leading-relaxed">
                أي تغيير في العملة وتنسيق الرمز يُطبق فوراً على بطاقات المنتجات، سلة التسوق، وصفحة الدفع.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SECTION 3: SOCIAL MEDIA & CONTACT */}
      {/* ==================================================================== */}
      {subTab === "social" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-6">
            <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
              <h3 className="text-sm font-extrabold text-[#161615] flex items-center gap-2 border-b border-[#E7E5DF] pb-3">
                <Globe className="w-4 h-4 text-[#6B6963]" />
                <span>روابط وحسابات التواصل الاجتماعي</span>
              </h3>

              {/* Facebook */}
              <div className="bg-[#F5F4F0] border border-[#E7E5DF] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#1877F2]/15 text-[#1877F2] flex items-center justify-center">
                      <FacebookIcon className="w-4 h-4 fill-current" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-[#161615]">فيسبوك (Facebook)</div>
                      <div className="text-[10px] text-[#6B6963]">رابط الصفحة الرسمية على فيسبوك</div>
                    </div>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <span className="text-xs text-[#6B6963] font-medium">
                      {settings.social_facebook_enabled ? "ظاهر" : "مخفي"}
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.social_facebook_enabled}
                      onChange={(e) => setSettings({ ...settings, social_facebook_enabled: e.target.checked })}
                      className="w-4 h-4 accent-[#161615] rounded cursor-pointer"
                    />
                  </label>
                </div>
                <input
                  type="url"
                  value={settings.social_facebook}
                  onChange={(e) => setSettings({ ...settings, social_facebook: e.target.value })}
                  placeholder="https://facebook.com/yourpagelink"
                  dir="ltr"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              {/* Instagram */}
              <div className="bg-[#F5F4F0] border border-[#E7E5DF] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white flex items-center justify-center">
                      <InstagramIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-[#161615]">إنستجرام (Instagram)</div>
                      <div className="text-[10px] text-[#6B6963]">حساب المتجر للريلز والصور</div>
                    </div>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <span className="text-xs text-[#6B6963] font-medium">
                      {settings.social_instagram_enabled ? "ظاهر" : "مخفي"}
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.social_instagram_enabled}
                      onChange={(e) => setSettings({ ...settings, social_instagram_enabled: e.target.checked })}
                      className="w-4 h-4 accent-[#161615] rounded cursor-pointer"
                    />
                  </label>
                </div>
                <input
                  type="url"
                  value={settings.social_instagram}
                  onChange={(e) => setSettings({ ...settings, social_instagram: e.target.value })}
                  placeholder="https://instagram.com/yourhandle"
                  dir="ltr"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              {/* TikTok */}
              <div className="bg-[#F5F4F0] border border-[#E7E5DF] rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#161615] text-white flex items-center justify-center">
                      <TikTokIcon className="w-4 h-4 fill-current" />
                    </div>
                    <div>
                      <div className="font-bold text-xs text-[#161615]">تيك توك (TikTok)</div>
                      <div className="text-[10px] text-[#6B6963]">قناة الفيديوهات وتنسيقات الأزياء</div>
                    </div>
                  </div>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <span className="text-xs text-[#6B6963] font-medium">
                      {settings.social_tiktok_enabled ? "ظاهر" : "مخفي"}
                    </span>
                    <input
                      type="checkbox"
                      checked={settings.social_tiktok_enabled}
                      onChange={(e) => setSettings({ ...settings, social_tiktok_enabled: e.target.checked })}
                      className="w-4 h-4 accent-[#161615] rounded cursor-pointer"
                    />
                  </label>
                </div>
                <input
                  type="url"
                  value={settings.social_tiktok}
                  onChange={(e) => setSettings({ ...settings, social_tiktok: e.target.value })}
                  placeholder="https://tiktok.com/@youraccount"
                  dir="ltr"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>

            {/* Direct Contact */}
            <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
              <h3 className="text-sm font-extrabold text-[#161615] flex items-center gap-2 border-b border-[#E7E5DF] pb-3">
                <Phone className="w-4 h-4 text-[#6B6963]" />
                <span>أرقام التواصل وخدمة العملاء</span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-[#161615]">رقم الواتساب (بدون +) *</label>
                    <label className="flex items-center gap-1.5 cursor-pointer">
                      <span className="text-[11px] text-[#6B6963]">
                        {settings.whatsapp_enabled ? "ظاهر" : "مخفي"}
                      </span>
                      <input
                        type="checkbox"
                        checked={settings.whatsapp_enabled}
                        onChange={(e) => setSettings({ ...settings, whatsapp_enabled: e.target.checked })}
                        className="w-3.5 h-3.5 accent-[#161615] cursor-pointer"
                      />
                    </label>
                  </div>
                  <input
                    type="text"
                    value={settings.whatsapp_number}
                    onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                    placeholder="201000000000"
                    dir="ltr"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#161615] mb-1.5">هاتف خدمة العملاء</label>
                  <input
                    type="text"
                    value={settings.phone_number}
                    onChange={(e) => setSettings({ ...settings, phone_number: e.target.value })}
                    placeholder="0100 000 0000"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#161615] mb-1.5">مواعيد وساعات العمل</label>
                  <input
                    type="text"
                    value={settings.sales_hours}
                    onChange={(e) => setSettings({ ...settings, sales_hours: e.target.value })}
                    placeholder="يومياً من 10:00 صباحاً حتى 11:00 مساءً"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#161615] mb-1.5">عنوان المتجر / المقر</label>
                  <input
                    type="text"
                    value={settings.address_text}
                    onChange={(e) => setSettings({ ...settings, address_text: e.target.value })}
                    placeholder="القاهرة، مصر"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className={`${ADMIN_CARD_CLASS} p-5 sticky top-24 space-y-4`}>
              <span className="text-xs font-extrabold text-[#161615] block">معاينة روابط الفوتر</span>
              <div className="p-4 bg-[#F5F4F0] rounded-xl border border-[#E7E5DF] space-y-3">
                <div className="text-xs text-[#6B6963] font-bold">تابعنا وتواصل معنا:</div>
                <div className="flex items-center gap-2.5">
                  {settings.social_facebook_enabled && (
                    <div className="w-8 h-8 rounded-full bg-white border border-[#E7E5DF] text-[#1877F2] flex items-center justify-center">
                      <FacebookIcon className="w-4 h-4 fill-current" />
                    </div>
                  )}
                  {settings.social_instagram_enabled && (
                    <div className="w-8 h-8 rounded-full bg-white border border-[#E7E5DF] text-rose-600 flex items-center justify-center">
                      <InstagramIcon className="w-4 h-4" />
                    </div>
                  )}
                  {settings.social_tiktok_enabled && (
                    <div className="w-8 h-8 rounded-full bg-white border border-[#E7E5DF] text-[#161615] flex items-center justify-center">
                      <TikTokIcon className="w-4 h-4 fill-current" />
                    </div>
                  )}
                  {settings.whatsapp_enabled && (
                    <div className="w-8 h-8 rounded-full bg-white border border-[#E7E5DF] text-[#25D366] flex items-center justify-center">
                      <WhatsAppIcon className="w-4 h-4 fill-current" />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SECTION 4: SHIPPING CONFIGURATION */}
      {/* ==================================================================== */}
      {subTab === "shipping" && (
        <div className="space-y-6">
          <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E7E5DF] pb-3">
              <div className="flex items-center gap-2">
                <Gift className="w-4 h-4 text-[#6B6963]" />
                <h3 className="text-sm font-extrabold text-[#161615]">الشحن المجاني التلقائي</h3>
              </div>
              <label className="flex items-center gap-2 cursor-pointer bg-[#F5F4F0] px-3 py-1.5 rounded-xl border border-[#E7E5DF]">
                <span className="text-xs font-bold text-[#161615]">تفعيل الشحن المجاني:</span>
                <input
                  type="checkbox"
                  checked={settings.free_shipping_enabled}
                  onChange={(e) => setSettings({ ...settings, free_shipping_enabled: e.target.checked })}
                  className="w-4 h-4 accent-[#161615] rounded cursor-pointer"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#161615] mb-1.5">
                  الحد الأدنى للشحن المجاني ({settings.currency}) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="50"
                  value={settings.free_shipping_threshold}
                  onChange={(e) => setSettings({ ...settings, free_shipping_threshold: Number(e.target.value) || 0 })}
                  className={`${ADMIN_INPUT_CLASS} font-bold`}
                />
                <span className="text-[11px] text-[#6B6963] mt-1 block">عند تجاوز هذا المبلغ تصبح رسوم الشحن 0 تلقائياً.</span>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#161615] mb-1.5">رسالة الشحن المجاني في السلة</label>
                <input
                  type="text"
                  value={settings.free_shipping_message}
                  onChange={(e) => setSettings({ ...settings, free_shipping_message: e.target.value })}
                  placeholder="شحن مجاني للطلبات الأعلى من الحد المحدد"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>
          </div>

          <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E7E5DF] pb-4">
              <div>
                <h3 className="text-sm font-extrabold text-[#161615] flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#6B6963]" />
                  <span>أسعار الشحن حسب المحافظات ({settings.shipping_cities.length})</span>
                </h3>
                <p className="text-xs text-[#6B6963] mt-0.5">إدارة المناطق وتكلفة التوصيل ومدة التسليم.</p>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleBulkToggleCities(true)}
                  className="px-3 py-1.5 rounded-lg bg-[#F5F4F0] hover:bg-[#E7E5DF] text-[11px] font-bold text-[#161615] cursor-pointer"
                >
                  تفعيل الكل
                </button>
                <button
                  type="button"
                  onClick={() => handleBulkToggleCities(false)}
                  className="px-3 py-1.5 rounded-lg bg-[#F5F4F0] hover:bg-[#E7E5DF] text-[11px] font-bold text-[#161615] cursor-pointer"
                >
                  تعطيل الكل
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingCityIndex(null);
                    setNewCity({ name: "", shipping: 60, days: "24-48 ساعة", is_active: true });
                    setShowAddCityModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#161615] hover:bg-[#2d2d2b] text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة محافظة</span>
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-right border-collapse">
                <thead>
                  <tr className="border-b border-[#E7E5DF] text-[#6B6963] text-xs bg-[#F5F4F0]/60">
                    <th className="py-3 px-3 font-bold">المحافظة / المدينة</th>
                    <th className="py-3 px-3 font-bold">تكلفة الشحن</th>
                    <th className="py-3 px-3 font-bold">مدة التوصيل</th>
                    <th className="py-3 px-3 text-center font-bold">الحالة</th>
                    <th className="py-3 px-3 text-center font-bold">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E5DF] text-xs">
                  {settings.shipping_cities.map((city, idx) => (
                    <tr key={city.id || idx} className="hover:bg-[#F5F4F0]/50 transition-colors">
                      <td className="py-3 px-3 font-bold text-[#161615]">{city.name}</td>
                      <td className="py-3 px-3 font-extrabold text-[#161615]">{formatCurrency(city.shipping, settings)}</td>
                      <td className="py-3 px-3 text-[#6B6963]">{city.days}</td>
                      <td className="py-3 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleCityActive(idx)}
                          className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer transition-colors ${
                            city.is_active
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-[#F5F4F0] text-[#6B6963] border-[#E7E5DF]"
                          }`}
                        >
                          {city.is_active ? "نشط" : "معطل"}
                        </button>
                      </td>
                      <td className="py-3 px-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingCityIndex(idx);
                              setNewCity({ ...city });
                              setShowAddCityModal(true);
                            }}
                            className="p-1.5 rounded-lg bg-[#F5F4F0] hover:bg-[#E7E5DF] text-[#161615] transition-colors cursor-pointer"
                            title="تعديل"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteCity(idx)}
                            className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-[#9E2A2B] transition-colors cursor-pointer"
                            title="حذف"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SECTION 5: PAYMENT METHODS */}
      {/* ==================================================================== */}
      {subTab === "payment" && (
        <div className="space-y-6">
          {/* COD */}
          <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
            <div className="flex items-center justify-between border-b border-[#E7E5DF] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#F5F4F0] border border-[#E7E5DF] flex items-center justify-center text-[#161615]">
                  <Banknote className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#161615]">الدفع عند الاستلام (COD)</h3>
                  <span className="text-[11px] text-[#6B6963]">المعاينة والفحص قبل الدفع للمندوب</span>
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer bg-[#F5F4F0] px-3 py-1.5 rounded-xl border border-[#E7E5DF]">
                <span className="text-xs font-bold text-[#161615]">
                  {settings.payment_cod_enabled ? "مفعّل" : "معطّل"}
                </span>
                <input
                  type="checkbox"
                  checked={settings.payment_cod_enabled}
                  onChange={(e) => setSettings({ ...settings, payment_cod_enabled: e.target.checked })}
                  className="w-4 h-4 accent-[#161615] cursor-pointer"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#161615] mb-1.5">عنوان طريقة الدفع للعميل</label>
                <input
                  type="text"
                  value={settings.payment_cod_title}
                  onChange={(e) => setSettings({ ...settings, payment_cod_title: e.target.value })}
                  className={`${ADMIN_INPUT_CLASS} font-bold`}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#161615] mb-1.5">ملاحظات وتعليمات الفحص</label>
                <textarea
                  rows={2}
                  value={settings.payment_cod_notes}
                  onChange={(e) => setSettings({ ...settings, payment_cod_notes: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
            </div>
          </div>

          {/* Vodafone Cash */}
          <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
            <div className="flex items-center justify-between border-b border-[#E7E5DF] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#E60000] text-white flex items-center justify-center font-extrabold text-sm">
                  V
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#161615]">فودافون كاش (Vodafone Cash)</h3>
                  <span className="text-[11px] text-[#6B6963]">التحويل عبر المحافظ الإلكترونية</span>
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer bg-[#F5F4F0] px-3 py-1.5 rounded-xl border border-[#E7E5DF]">
                <span className="text-xs font-bold text-[#161615]">
                  {settings.payment_vodafone_cash_enabled ? "مفعّل" : "معطّل"}
                </span>
                <input
                  type="checkbox"
                  checked={settings.payment_vodafone_cash_enabled}
                  onChange={(e) => setSettings({ ...settings, payment_vodafone_cash_enabled: e.target.checked })}
                  className="w-4 h-4 accent-[#161615] cursor-pointer"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              <div className="md:col-span-8 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#161615] mb-1.5">رقم محفظة فودافون كاش *</label>
                  <input
                    type="text"
                    value={settings.payment_vodafone_cash_number}
                    onChange={(e) => setSettings({ ...settings, payment_vodafone_cash_number: e.target.value })}
                    placeholder="01012345678"
                    dir="ltr"
                    className={`${ADMIN_INPUT_CLASS} font-bold text-right`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#161615] mb-1.5">تعليمات التحويل للعميل</label>
                  <textarea
                    rows={2}
                    value={settings.payment_vodafone_cash_instructions}
                    onChange={(e) => setSettings({ ...settings, payment_vodafone_cash_instructions: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="md:col-span-4 space-y-2">
                <label className="block text-xs font-bold text-[#161615]">كود الاستجابة السريعة (QR)</label>
                <div className="border border-dashed border-[#D6D3CD] rounded-xl p-3 bg-[#F5F4F0] text-center flex flex-col items-center justify-center min-h-[120px]">
                  {settings.payment_vodafone_cash_qr ? (
                    <div className="space-y-2">
                      <img src={settings.payment_vodafone_cash_qr} alt="Vodafone QR" className="w-20 h-20 object-contain rounded-lg mx-auto bg-white p-1 border border-[#E7E5DF]" />
                      <button
                        type="button"
                        onClick={() => setSettings({ ...settings, payment_vodafone_cash_qr: "" })}
                        className="text-[11px] font-bold text-[#9E2A2B] hover:underline cursor-pointer block mx-auto"
                      >
                        حذف الكود
                      </button>
                    </div>
                  ) : (
                    <label className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#E7E5DF] border border-[#E7E5DF] text-[#161615] text-[11px] font-bold cursor-pointer inline-block">
                      {uploadingVodafoneQR ? "جاري الرفع..." : "رفع صورة QR"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploadingVodafoneQR(true);
                          const url = await handleImageUpload(file);
                          if (url) setSettings({ ...settings, payment_vodafone_cash_qr: url });
                          setUploadingVodafoneQR(false);
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* InstaPay */}
          <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
            <div className="flex items-center justify-between border-b border-[#E7E5DF] pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#5A287F] text-white flex items-center justify-center">
                  <Zap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#161615]">إنستاباي والتحويل اللحظي (InstaPay)</h3>
                  <span className="text-[11px] text-[#6B6963]">التحويل البنكي اللحظي عبر IPN</span>
                </div>
              </div>
              <label className="flex items-center gap-2 cursor-pointer bg-[#F5F4F0] px-3 py-1.5 rounded-xl border border-[#E7E5DF]">
                <span className="text-xs font-bold text-[#161615]">
                  {settings.payment_instapay_enabled ? "مفعّل" : "معطّل"}
                </span>
                <input
                  type="checkbox"
                  checked={settings.payment_instapay_enabled}
                  onChange={(e) => setSettings({ ...settings, payment_instapay_enabled: e.target.checked })}
                  className="w-4 h-4 accent-[#161615] cursor-pointer"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
              <div className="md:col-span-8 space-y-4">
                <div>
                  <label className="block text-xs font-bold text-[#161615] mb-1.5">معرف إنستاباي (IPA Handle) *</label>
                  <input
                    type="text"
                    value={settings.payment_instapay_handle}
                    onChange={(e) => setSettings({ ...settings, payment_instapay_handle: e.target.value })}
                    placeholder="outfitstore@instapay"
                    dir="ltr"
                    className={`${ADMIN_INPUT_CLASS} font-bold text-right`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#161615] mb-1.5">تعليمات التحويل للعميل</label>
                  <textarea
                    rows={2}
                    value={settings.payment_instapay_instructions}
                    onChange={(e) => setSettings({ ...settings, payment_instapay_instructions: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="md:col-span-4 space-y-2">
                <label className="block text-xs font-bold text-[#161615]">كود InstaPay QR</label>
                <div className="border border-dashed border-[#D6D3CD] rounded-xl p-3 bg-[#F5F4F0] text-center flex flex-col items-center justify-center min-h-[120px]">
                  {settings.payment_instapay_qr ? (
                    <div className="space-y-2">
                      <img src={settings.payment_instapay_qr} alt="InstaPay QR" className="w-20 h-20 object-contain rounded-lg mx-auto bg-white p-1 border border-[#E7E5DF]" />
                      <button
                        type="button"
                        onClick={() => setSettings({ ...settings, payment_instapay_qr: "" })}
                        className="text-[11px] font-bold text-[#9E2A2B] hover:underline cursor-pointer block mx-auto"
                      >
                        حذف الكود
                      </button>
                    </div>
                  ) : (
                    <label className="px-3 py-1.5 rounded-lg bg-white hover:bg-[#E7E5DF] border border-[#E7E5DF] text-[#161615] text-[11px] font-bold cursor-pointer inline-block">
                      {uploadingInstapayQR ? "جاري الرفع..." : "رفع صورة QR"}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploadingInstapayQR(true);
                          const url = await handleImageUpload(file);
                          if (url) setSettings({ ...settings, payment_instapay_qr: url });
                          setUploadingInstapayQR(false);
                        }}
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* SECTION 6: THEME & HERO BANNERS */}
      {/* ==================================================================== */}
      {subTab === "theme" && (
        <div className="space-y-6">
          <div className={`${ADMIN_CARD_CLASS} p-5 space-y-5`}>
            <h3 className="text-sm font-extrabold text-[#161615] flex items-center gap-2 border-b border-[#E7E5DF] pb-3">
              <Palette className="w-4 h-4 text-[#6B6963]" />
              <span>ألوان هوية المتجر</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <label className="block text-xs font-bold text-[#161615]">اللون الأساسي (Primary) *</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={settings.primary_color}
                    onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                    className="w-11 h-11 rounded-xl border border-[#E7E5DF] cursor-pointer bg-white p-0.5"
                  />
                  <input
                    type="text"
                    value={settings.primary_color}
                    onChange={(e) => setSettings({ ...settings, primary_color: e.target.value })}
                    dir="ltr"
                    className={`${ADMIN_INPUT_CLASS} font-mono`}
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {COLOR_PRESETS.map((p) => (
                    <button
                      key={p.hex}
                      type="button"
                      onClick={() => setSettings({ ...settings, primary_color: p.hex })}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-[#F5F4F0] hover:bg-[#E7E5DF] border border-[#E7E5DF] text-[#161615] transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <span className="w-2.5 h-2.5 rounded-full border border-black/10" style={{ backgroundColor: p.hex }} />
                      <span>{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-xs font-bold text-[#161615]">اللون الثانوي (Secondary) *</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={settings.secondary_color}
                    onChange={(e) => setSettings({ ...settings, secondary_color: e.target.value })}
                    className="w-11 h-11 rounded-xl border border-[#E7E5DF] cursor-pointer bg-white p-0.5"
                  />
                  <input
                    type="text"
                    value={settings.secondary_color}
                    onChange={(e) => setSettings({ ...settings, secondary_color: e.target.value })}
                    dir="ltr"
                    className={`${ADMIN_INPUT_CLASS} font-mono`}
                  />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {COLOR_PRESETS.map((p) => (
                    <button
                      key={p.hex}
                      type="button"
                      onClick={() => setSettings({ ...settings, secondary_color: p.hex })}
                      className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-[#F5F4F0] hover:bg-[#E7E5DF] border border-[#E7E5DF] text-[#161615] transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <span className="w-2.5 h-2.5 rounded-full border border-black/10" style={{ backgroundColor: p.hex }} />
                      <span>{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[#F5F4F0] border border-[#E7E5DF] flex flex-wrap items-center justify-between gap-4">
              <span className="text-xs font-bold text-[#6B6963]">معاينة الأزرار والشارات:</span>
              <div className="flex items-center gap-3 flex-wrap">
                <button
                  type="button"
                  style={{ backgroundColor: settings.primary_color }}
                  className="px-4 py-2 rounded-xl text-white font-bold text-xs pointer-events-none"
                >
                  أضف إلى الحقيبة
                </button>
                <span
                  style={{ color: settings.secondary_color, borderColor: "#E7E5DF" }}
                  className="px-3 py-1 rounded-full text-xs font-bold border bg-white"
                >
                  استبدال مرن 14 يوم
                </span>
              </div>
            </div>
          </div>

          {/* Hero Banners */}
          <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E7E5DF] pb-4">
              <div>
                <h3 className="text-sm font-extrabold text-[#161615] flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-[#6B6963]" />
                  <span>صور وبانرات الواجهة الرئيسية ({settings.hero_slides.length})</span>
                </h3>
                <p className="text-xs text-[#6B6963] mt-0.5">إدارة صور الكولكشن والعناوين الرئيسية في الواجهة.</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingSlideIndex(null);
                  setSlideForm({
                    image: "",
                    title: "",
                    subtitle: "",
                    badge: "تشكيلة الموسم الجديد",
                    button_text: "تصفح الكولكشن",
                    button_link: "/shop",
                    is_active: true,
                  });
                  setShowAddSlideModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#161615] hover:bg-[#2d2d2b] text-white font-bold text-xs transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة بانر جديد</span>
              </button>
            </div>

            {settings.hero_slides.length === 0 ? (
              <div className="text-center py-8 text-[#6B6963] text-xs">
                لا توجد شرائح هيرو مضافة حالياً.
              </div>
            ) : (
              <div className="space-y-3">
                {settings.hero_slides.map((slide, idx) => (
                  <div
                    key={slide.id || idx}
                    className="p-3.5 rounded-xl bg-[#F5F4F0]/60 border border-[#E7E5DF] flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 rounded-xl bg-white border border-[#E7E5DF] overflow-hidden shrink-0 flex items-center justify-center">
                        {slide.image ? (
                          <img src={slide.image} alt={slide.title || "Hero"} className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="w-5 h-5 text-[#6B6963]" />
                        )}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-extrabold text-xs text-[#161615]">{slide.title || "بانر بدون عنوان"}</span>
                          {slide.badge && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] bg-white text-[#161615] border border-[#E7E5DF] font-bold">
                              {slide.badge}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#6B6963] line-clamp-1 max-w-lg">{slide.subtitle || "بدون وصف"}</p>
                        <div className="text-[10px] text-[#6B6963] flex items-center gap-2">
                          <span>الزر: {slide.button_text || "تصفح"}</span>
                          <span>·</span>
                          <span dir="ltr">{slide.button_link || "/shop"}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 justify-end shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-[#E7E5DF]">
                      <button
                        type="button"
                        onClick={() => {
                          const updated = [...settings.hero_slides];
                          updated[idx] = { ...updated[idx], is_active: !updated[idx].is_active };
                          setSettings({ ...settings, hero_slides: updated });
                        }}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold border cursor-pointer ${
                          slide.is_active
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-white text-[#6B6963] border-[#E7E5DF]"
                        }`}
                      >
                        {slide.is_active ? "نشط" : "معطل"}
                      </button>

                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => handleMoveSlide(idx, "up")}
                        className="p-1.5 rounded-lg bg-white hover:bg-[#E7E5DF] border border-[#E7E5DF] disabled:opacity-30 text-[#161615] cursor-pointer"
                        title="تحريك لأعلى"
                      >
                        <ChevronUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === settings.hero_slides.length - 1}
                        onClick={() => handleMoveSlide(idx, "down")}
                        className="p-1.5 rounded-lg bg-white hover:bg-[#E7E5DF] border border-[#E7E5DF] disabled:opacity-30 text-[#161615] cursor-pointer"
                        title="تحريك لأسفل"
                      >
                        <ChevronDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingSlideIndex(idx);
                          setSlideForm({ ...slide });
                          setShowAddSlideModal(true);
                        }}
                        className="p-1.5 rounded-lg bg-white hover:bg-[#E7E5DF] border border-[#E7E5DF] text-[#161615] cursor-pointer"
                        title="تعديل"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSlide(idx)}
                        className="p-1.5 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-[#9E2A2B] cursor-pointer"
                        title="حذف"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: ADD / EDIT SHIPPING CITY */}
      {/* ==================================================================== */}
      {renderCityModal && (
        <div
          data-state={cityModalState}
          onClick={() => setShowAddCityModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px] overlay-fade"
        >
          <div
            data-state={cityModalState}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-[#E7E5DF] rounded-2xl w-full max-w-md p-5 sm:p-6 shadow-2xl text-right space-y-4 modal-pop"
          >
            <div className="flex items-center justify-between border-b border-[#E7E5DF] pb-3">
              <h3 className="text-base font-extrabold text-[#161615]">
                {editingCityIndex !== null ? "تعديل بيانات المحافظة" : "إضافة محافظة جديدة"}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddCityModal(false)}
                className="w-8 h-8 rounded-full bg-[#F5F4F0] hover:bg-[#E7E5DF] text-[#161615] grid place-items-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#161615] mb-1">اسم المحافظة أو المدينة *</label>
                <input
                  type="text"
                  value={newCity.name || ""}
                  onChange={(e) => setNewCity({ ...newCity, name: e.target.value })}
                  placeholder="مثال: الغربية (طنطا)"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#161615] mb-1">
                  تكلفة الشحن ({settings.currency}) *
                </label>
                <input
                  type="number"
                  min="0"
                  step="5"
                  value={newCity.shipping ?? 60}
                  onChange={(e) => setNewCity({ ...newCity, shipping: Number(e.target.value) || 0 })}
                  className={`${ADMIN_INPUT_CLASS} font-bold`}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#161615] mb-1">مدة التوصيل التقديرية</label>
                <input
                  type="text"
                  value={newCity.days || ""}
                  onChange={(e) => setNewCity({ ...newCity, days: e.target.value })}
                  placeholder="24-48 ساعة"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>
              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newCity.is_active ?? true}
                  onChange={(e) => setNewCity({ ...newCity, is_active: e.target.checked })}
                  className="w-4 h-4 accent-[#161615] cursor-pointer"
                />
                <span className="text-xs text-[#161615] font-bold">متاحة للشحن فوراً</span>
              </label>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-[#E7E5DF]">
              <button
                type="button"
                onClick={handleSaveCity}
                className="flex-1 py-2.5 rounded-xl bg-[#161615] hover:bg-[#2d2d2b] text-white font-bold text-xs transition-colors cursor-pointer"
              >
                {editingCityIndex !== null ? "حفظ التعديلات" : "إضافة المحافظة"}
              </button>
              <button
                type="button"
                onClick={() => setShowAddCityModal(false)}
                className="py-2.5 px-4 rounded-xl bg-[#F5F4F0] hover:bg-[#E7E5DF] text-[#161615] font-bold text-xs transition-colors cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ==================================================================== */}
      {/* MODAL: ADD / EDIT HERO SLIDE */}
      {/* ==================================================================== */}
      {renderSlideModal && (
        <div
          data-state={slideModalState}
          onClick={() => setShowAddSlideModal(false)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-[2px] overlay-fade"
        >
          <div
            data-state={slideModalState}
            onClick={(e) => e.stopPropagation()}
            className="bg-white border border-[#E7E5DF] rounded-2xl w-full max-w-lg p-5 sm:p-6 shadow-2xl text-right space-y-4 max-h-[90vh] overflow-y-auto modal-pop"
          >
            <div className="flex items-center justify-between border-b border-[#E7E5DF] pb-3">
              <h3 className="text-base font-extrabold text-[#161615]">
                {editingSlideIndex !== null ? "تعديل شريحة البانر" : "إضافة شريحة بانر جديدة"}
              </h3>
              <button
                type="button"
                onClick={() => setShowAddSlideModal(false)}
                className="w-8 h-8 rounded-full bg-[#F5F4F0] hover:bg-[#E7E5DF] text-[#161615] grid place-items-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-[#161615] mb-1">صورة البانر *</label>
                <div className="flex items-center gap-3">
                  {slideForm.image && (
                    <div className="w-16 h-16 rounded-xl bg-[#F5F4F0] border border-[#E7E5DF] p-1 shrink-0 overflow-hidden">
                      <img src={slideForm.image} alt="Preview" className="w-full h-full object-cover rounded-lg" />
                    </div>
                  )}
                  <div className="flex-1 space-y-2">
                    <label className="inline-block px-3.5 py-1.5 rounded-xl bg-[#161615] hover:bg-[#2d2d2b] text-white font-bold text-xs cursor-pointer transition-colors">
                      {uploadingHeroImg ? "جاري الرفع..." : "رفع صورة من الجهاز"}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingHeroImg}
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploadingHeroImg(true);
                          const url = await handleImageUpload(file);
                          if (url) setSlideForm({ ...slideForm, image: url });
                          setUploadingHeroImg(false);
                        }}
                      />
                    </label>
                    <input
                      type="url"
                      value={slideForm.image || ""}
                      onChange={(e) => setSlideForm({ ...slideForm, image: e.target.value })}
                      placeholder="أو ضع رابط مباشر للصورة..."
                      className={ADMIN_INPUT_CLASS}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#161615] mb-1">الشارة العلوية</label>
                <input
                  type="text"
                  value={slideForm.badge || ""}
                  onChange={(e) => setSlideForm({ ...slideForm, badge: e.target.value })}
                  placeholder="تشكيلة الموسم الجديد"
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#161615] mb-1">العنوان الرئيسي *</label>
                <input
                  type="text"
                  value={slideForm.title || ""}
                  onChange={(e) => setSlideForm({ ...slideForm, title: e.target.value })}
                  placeholder="تصاميم تجمع بين البساطة وجودة الخامات"
                  className={`${ADMIN_INPUT_CLASS} font-bold`}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#161615] mb-1">الوصف التوضيحي</label>
                <textarea
                  rows={2}
                  value={slideForm.subtitle || ""}
                  onChange={(e) => setSlideForm({ ...slideForm, subtitle: e.target.value })}
                  className={ADMIN_INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#161615] mb-1">نص الزر</label>
                  <input
                    type="text"
                    value={slideForm.button_text || ""}
                    onChange={(e) => setSlideForm({ ...slideForm, button_text: e.target.value })}
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#161615] mb-1">رابط الزر</label>
                  <input
                    type="text"
                    value={slideForm.button_link || ""}
                    onChange={(e) => setSlideForm({ ...slideForm, button_link: e.target.value })}
                    dir="ltr"
                    className={ADMIN_INPUT_CLASS}
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={slideForm.is_active ?? true}
                  onChange={(e) => setSlideForm({ ...slideForm, is_active: e.target.checked })}
                  className="w-4 h-4 accent-[#161615] cursor-pointer"
                />
                <span className="text-xs text-[#161615] font-bold">عرض هذا البانر في الواجهة الرئيسية</span>
              </label>
            </div>

            <div className="flex items-center gap-2 pt-3 border-t border-[#E7E5DF]">
              <button
                type="button"
                onClick={handleSaveSlide}
                className="flex-1 py-2.5 rounded-xl bg-[#161615] hover:bg-[#2d2d2b] text-white font-bold text-xs transition-colors cursor-pointer"
              >
                {editingSlideIndex !== null ? "حفظ تعديلات البانر" : "إضافة البانر"}
              </button>
              <button
                type="button"
                onClick={() => setShowAddSlideModal(false)}
                className="py-2.5 px-4 rounded-xl bg-[#F5F4F0] hover:bg-[#E7E5DF] text-[#161615] font-bold text-xs transition-colors cursor-pointer"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
