import { FASHION_CATEGORIES } from "@/lib/types";

export const CATEGORIES = FASHION_CATEGORIES.map((c) => c.name);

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
  "الأكثر طلباً",
  "الأعلى تقييماً",
  "الأكثر مبيعاً",
  "وصل حديثاً",
  "عرض خاص",
  "كمية محدودة",
  "خصم مميز",
  "كتابة شارة مخصصة...",
] as const;

export const FIT_OPTIONS = [
  "",
  "Regular Fit",
  "Oversized Fit",
  "Slim Fit",
  "Relaxed Fit",
  "Tailored Fit",
  "Tapered Fit",
];
export const GENDER_OPTIONS = ["للجنسين (Unisex)", "رجالي", "حريمي"];
export const SEASON_OPTIONS = ["طوال العام", "ربيع وصيف", "خريف وشتاء", "صيفي", "شتوي"];

export const ORDER_STATUSES = [
  "قيد المراجعة",
  "تم التأكيد",
  "جاري الشحن",
  "تم التسليم",
  "ملغي",
] as const;

export function getSuggestedSizesForCategory(categoryName: string): string[] {
  const cat = FASHION_CATEGORIES.find((c) => c.name === categoryName);
  if (!cat) return [];
  if (cat.sizeType === "clothing") return ["S", "M", "L", "XL"];
  if (cat.sizeType === "shoes") return ["40", "41", "42", "43", "44"];
  return [];
}

export function getOrderStatusBadgeClass(status: string): string {
  switch (status) {
    case "تم التسليم":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "جاري الشحن":
    case "تم الشحن":
      return "bg-sky-50 text-sky-800 border-sky-200";
    case "تم التأكيد":
      return "bg-indigo-50 text-indigo-800 border-indigo-200";
    case "ملغي":
      return "bg-[#9E2A2B]/10 text-[#9E2A2B] border-[#9E2A2B]/25";
    case "قيد المراجعة":
    default:
      return "bg-amber-50 text-amber-800 border-amber-200";
  }
}

export function getStockBadgeInfo(qty: number): { label: string; className: string } {
  if (qty <= 0) {
    return {
      label: "نفذ المخزون",
      className: "bg-[#9E2A2B]/10 text-[#9E2A2B] border-[#9E2A2B]/25",
    };
  }
  if (qty <= 5) {
    return {
      label: `منخفض (${qty})`,
      className: "bg-amber-50 text-amber-800 border-amber-200",
    };
  }
  return {
    label: `متوفر (${qty})`,
    className: "bg-emerald-50 text-emerald-800 border-emerald-200",
  };
}

export function getPaymentMethodLabel(method?: string): string {
  switch (method) {
    case "cod":
      return "الدفع عند الاستلام";
    case "vodafone_cash":
      return "فودافون كاش";
    case "instapay":
      return "إنستاباي";
    default:
      return method || "أونلاين";
  }
}

export function parseOrderItems(items: any): any[] {
  if (Array.isArray(items)) return items;
  if (typeof items === "string") {
    try {
      const parsed = JSON.parse(items);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

export const ADMIN_CARD_CLASS =
  "bg-white border border-[#E7E5DF] rounded-md";
export const ADMIN_INPUT_CLASS =
  "w-full h-10 bg-white border border-[#E7E5DF] rounded-md px-3 text-sm text-[#161615] placeholder-[#6B6963] outline-none focus:border-[#161615] transition-colors";
export const ADMIN_SELECT_CLASS =
  "h-10 bg-white border border-[#E7E5DF] rounded-md px-3 text-xs sm:text-sm text-[#161615] font-medium outline-none focus:border-[#161615] transition-colors cursor-pointer";
