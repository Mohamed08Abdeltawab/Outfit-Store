export interface PredefinedColor {
  id: string;
  name: string;
  name_ar?: string;
  hex_code: string;
  hex?: string;
}

export interface ProductColor {
  id?: string;
  product_id?: string;
  color_id?: string;
  color_name?: string;
  name_ar?: string;
  name?: string;
  hex_code?: string;
  hex?: string;
  quantity?: number;
}

export interface ProductVariant {
  id?: string;
  product_id?: string;
  size?: string;
  color_id?: string;
  color_name?: string;
  price: number;
  quantity: number;
}

export const CLOTHING_SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
export const SHOE_SIZES = ["39", "40", "41", "42", "43", "44", "45"] as const;

export const FASHION_CATEGORIES = [
  { id: "tops", name: "تيشيرتات وملابس علوية", name_en: "T-shirts & Tops", sizeType: "clothing" as const },
  { id: "pants", name: "بناطيل", name_en: "Pants", sizeType: "clothing" as const },
  { id: "dresses-suits", name: "فساتين وبدل", name_en: "Dresses & Suits", sizeType: "clothing" as const },
  { id: "shoes", name: "أحذية", name_en: "Shoes", sizeType: "shoes" as const },
  { id: "bags", name: "شنط", name_en: "Bags", sizeType: "none" as const },
  { id: "accessories", name: "إكسسوارات", name_en: "Accessories", sizeType: "none" as const },
] as const;

export interface Specifications {
  sizes?: string[];
  material?: string; // خامة الصنع (قطن 100%، دنيم، جلد طبيعي...)
  fit?: string; // القصة (Regular Fit, Oversized, Slim Fit...)
  gender?: string; // الفئة (رجالي، حريمي، للجنسين)
  season?: string; // الموسم (صيفي، شتوي، ربيع وخريف، طوال العام)
  care?: string; // تعليمات الغسيل والعناية
  dimensions?: string; // الأبعاد (للشنط والإكسسوارات)
  origin?: string; // بلد الصنع
  warranty?: string; // سياسة الاستبدال والاسترجاع
  notes?: string; // ملاحظات إضافية
  [key: string]: any;
}

export interface Category {
  id: string;
  name: string;
  name_ar?: string;
  parent_id?: string | null;
  image?: string;
  is_active: boolean;
  sort_order: number;
}

export interface Brand {
  id: string;
  name: string;
  name_ar?: string;
  category_id?: string | null;
}

export interface Product {
  id: string;
  name: string;
  sub?: string;
  cat?: string;
  category?: string;
  category_id?: string;
  subcategory?: string;
  brand_id?: string;
  brand?: string;
  price: number;
  old_price?: number | null;
  original_price?: number | null;
  quantity?: number;
  rating?: number;
  reviews?: number;
  tag?: string;
  badge_text?: string;
  image: string;
  images: string[];
  description?: string;
  overview?: string;
  condition?: string;
  sizes?: string[];
  specifications: Specifications;
  colors?: ProductColor[];
  variants?: ProductVariant[];
  in_stock?: boolean | number;
  is_featured?: boolean;
  is_published?: boolean;
  created_at?: string;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  image: string;
  variant?: string;
  variant_id?: string;
  size?: string;
  color?: string;
  selectedColor?: { id: string; name_ar?: string; name?: string; hex?: string; hex_code?: string };
  qty: number;
}

export interface Order {
  id?: number | string;
  order_ref: string;
  customer_name: string;
  customer_phone: string;
  governorate: string;
  address: string;
  payment_method: string;
  items: CartItem[];
  subtotal: number;
  shipping: number;
  total: number;
  status: 'قيد المراجعة' | 'تم التأكيد' | 'جاري الشحن' | 'تم التسليم' | 'ملغي';
  created_at?: string;
}

export const PREDEFINED_COLORS: PredefinedColor[] = [
  { id: "black", name: "أسود", name_ar: "أسود", hex_code: "#111827", hex: "#111827" },
  { id: "white", name: "أبيض", name_ar: "أبيض", hex_code: "#FFFFFF", hex: "#FFFFFF" },
  { id: "beige", name: "بيج", name_ar: "بيج", hex_code: "#D6C7B2", hex: "#D6C7B2" },
  { id: "camel", name: "جملي", name_ar: "جملي", hex_code: "#C19A6B", hex: "#C19A6B" },
  { id: "navy", name: "كحلي", name_ar: "كحلي", hex_code: "#1E3A5F", hex: "#1E3A5F" },
  { id: "gray", name: "رمادي", name_ar: "رمادي", hex_code: "#6B7280", hex: "#6B7280" },
  { id: "brown", name: "بني", name_ar: "بني", hex_code: "#6F4E37", hex: "#6F4E37" },
  { id: "olive", name: "زيتوني", name_ar: "زيتوني", hex_code: "#556B2F", hex: "#556B2F" },
  { id: "burgundy", name: "نبيتي", name_ar: "نبيتي", hex_code: "#7F1D1D", hex: "#7F1D1D" },
  { id: "blue", name: "أزرق دنيم", name_ar: "أزرق دنيم", hex_code: "#2563EB", hex: "#2563EB" },
  { id: "sky", name: "سماوي", name_ar: "سماوي", hex_code: "#60A5FA", hex: "#60A5FA" },
  { id: "green", name: "أخضر", name_ar: "أخضر", hex_code: "#10B981", hex: "#10B981" },
  { id: "pink", name: "وردي", name_ar: "وردي", hex_code: "#EC4899", hex: "#EC4899" },
  { id: "red", name: "أحمر", name_ar: "أحمر", hex_code: "#DC2626", hex: "#DC2626" },
  { id: "gold", name: "ذهبي", name_ar: "ذهبي", hex_code: "#D4AF37", hex: "#D4AF37" },
  { id: "silver", name: "فضي", name_ar: "فضي", hex_code: "#D1D5DB", hex: "#D1D5DB" },
];

// ==============================================================================
// Store Settings & Configuration Models
// ==============================================================================

export type CurrencyCode = "EGP" | "USD" | "SAR";

export type CurrencyFormat =
  | "symbol_after_arabic" // e.g. "250 ج.م"
  | "symbol_before_english" // e.g. "LE 250"
  | "symbol_after_english" // e.g. "250 LE"
  | "symbol_before_arabic"; // e.g. "ج.م 250"

export interface ShippingCity {
  id: string;
  name: string;
  shipping: number;
  days: string;
  is_active: boolean;
}

export interface PhoneCountryOption {
  id: string;
  name: string;
  dial_code: string;
  flag: string;
  placeholder: string;
  min_digits: number;
  max_digits: number;
  pattern?: string;
  is_active: boolean;
}

export const PRESET_PHONE_COUNTRIES: PhoneCountryOption[] = [
  {
    id: "eg",
    name: "مصر",
    dial_code: "+20",
    flag: "🇪🇬",
    placeholder: "01012345678",
    min_digits: 10,
    max_digits: 11,
    pattern: "^0?1[0125][0-9]{8}$",
    is_active: true,
  },
  {
    id: "sa",
    name: "السعودية",
    dial_code: "+966",
    flag: "🇸🇦",
    placeholder: "0501234567",
    min_digits: 9,
    max_digits: 10,
    pattern: "^0?5[0-9]{8}$",
    is_active: true,
  },
  {
    id: "ae",
    name: "الإمارات",
    dial_code: "+971",
    flag: "🇦🇪",
    placeholder: "0501234567",
    min_digits: 9,
    max_digits: 10,
    pattern: "^0?5[0-9]{8}$",
    is_active: true,
  },
  {
    id: "kw",
    name: "الكويت",
    dial_code: "+965",
    flag: "🇰🇼",
    placeholder: "50123456",
    min_digits: 8,
    max_digits: 8,
    is_active: true,
  },
  {
    id: "qa",
    name: "قطر",
    dial_code: "+974",
    flag: "🇶🇦",
    placeholder: "30123456",
    min_digits: 8,
    max_digits: 8,
    is_active: true,
  },
  {
    id: "bh",
    name: "البحرين",
    dial_code: "+973",
    flag: "🇧🇭",
    placeholder: "30123456",
    min_digits: 8,
    max_digits: 8,
    is_active: true,
  },
  {
    id: "om",
    name: "عُمان",
    dial_code: "+968",
    flag: "🇴🇲",
    placeholder: "90123456",
    min_digits: 8,
    max_digits: 8,
    is_active: true,
  },
  {
    id: "jo",
    name: "الأردن",
    dial_code: "+962",
    flag: "🇯🇴",
    placeholder: "0791234567",
    min_digits: 9,
    max_digits: 10,
    is_active: true,
  },
];

/**
 * Validate a local phone input against a configured country rule.
 */
export function validatePhoneForCountry(rawPhone: string, country: PhoneCountryOption): boolean {
  let cleaned = rawPhone.replace(/[\s\-()]/g, "");
  if (country.dial_code && cleaned.startsWith(country.dial_code)) {
    cleaned = cleaned.slice(country.dial_code.length);
  }
  if (!/^\d+$/.test(cleaned)) return false;
  if (country.pattern) {
    try {
      return new RegExp(country.pattern).test(cleaned);
    } catch {
      // Fallback to digit length check if custom regex is invalid
    }
  }
  return cleaned.length >= country.min_digits && cleaned.length <= country.max_digits;
}

/**
 * Format a validated phone number with its country dial code (e.g. +201012345678).
 */
export function formatPhoneWithDialCode(rawPhone: string, country: PhoneCountryOption): string {
  let cleaned = rawPhone.replace(/[\s\-()]/g, "");
  if (country.dial_code && cleaned.startsWith(country.dial_code)) {
    return cleaned;
  }
  if (cleaned.startsWith("0")) {
    cleaned = cleaned.slice(1);
  }
  return `${country.dial_code}${cleaned}`;
}

export interface HeroSlide {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  button_text?: string;
  button_link?: string;
  badge?: string;
  is_active: boolean;
  sort_order: number;
}

export interface StoreSettings {
  // 1. Brand & Identity
  store_name: string;
  logo_url: string;
  logo_dark_url?: string;
  tagline: string;
  description: string;

  // 2. Localization & Currency
  currency: CurrencyCode;
  currency_format: CurrencyFormat;
  custom_currency_symbol?: string;
  phone_countries?: PhoneCountryOption[];

  // 3. Social Media Links (Marketing)
  social_facebook: string;
  social_facebook_enabled: boolean;
  social_instagram: string;
  social_instagram_enabled: boolean;
  social_tiktok: string;
  social_tiktok_enabled: boolean;
  whatsapp_number: string;
  whatsapp_enabled: boolean;
  phone_number: string;
  sales_hours: string;
  address_text: string;

  // 4. Shipping Configuration
  shipping_cities: ShippingCity[];
  free_shipping_enabled: boolean;
  free_shipping_threshold: number;
  free_shipping_message: string;

  // 5. Payment Methods
  payment_cod_enabled: boolean;
  payment_cod_title: string;
  payment_cod_notes: string;

  payment_vodafone_cash_enabled: boolean;
  payment_vodafone_cash_number: string;
  payment_vodafone_cash_instructions: string;
  payment_vodafone_cash_qr?: string;

  payment_instapay_enabled: boolean;
  payment_instapay_handle: string;
  payment_instapay_instructions: string;
  payment_instapay_qr?: string;

  // 6. Theme & Visual Appearance
  primary_color: string;
  secondary_color: string;
  hero_slides: HeroSlide[];

  updated_at?: string;
}

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  store_name: "OUTFIT STORE",
  logo_url: "",
  logo_dark_url: "",
  tagline: "أزياء عصرية · أحذية · شنط وإكسسوارات",
  description:
    "متجر Outfit Store المتخصص في الأزياء والملابس العصرية، الأحذية، الشنط، والإكسسوارات المختارة بعناية. نحرص على تقديم أعلى جودة خامات، مقاسات دقيقة، معاينة قبل الدفع، واستبدال مرن.",

  currency: "EGP",
  currency_format: "symbol_after_arabic",
  custom_currency_symbol: "",
  phone_countries: [PRESET_PHONE_COUNTRIES[0]],

  social_facebook: "https://facebook.com",
  social_facebook_enabled: true,
  social_instagram: "https://instagram.com",
  social_instagram_enabled: true,
  social_tiktok: "https://tiktok.com",
  social_tiktok_enabled: true,
  whatsapp_number: "201131350988",
  whatsapp_enabled: true,
  phone_number: "0106 571 2366",
  sales_hours: "يومياً من 10:00 صباحاً حتى 11:00 مساءً",
  address_text: "التجمع الخامس، شارع التسعين، القاهرة، جمهورية مصر العربية",

  shipping_cities: [
    { id: "cairo", name: "القاهرة", shipping: 50, days: "24-48 ساعة", is_active: true },
    { id: "giza", name: "الجيزة", shipping: 50, days: "24-48 ساعة", is_active: true },
    { id: "alex", name: "الإسكندرية", shipping: 60, days: "48 ساعة", is_active: true },
    { id: "delta", name: "محافظات الدلتا (المنصورة، طنطا، الزقازيق...)", shipping: 65, days: "48-72 ساعة", is_active: true },
    { id: "canal", name: "مدن القناة (الإسماعيلية، بورسعيد، السويس)", shipping: 70, days: "48-72 ساعة", is_active: true },
    { id: "upper", name: "محافظات الصعيد (بني سويف، أسيوط، سوهاج...)", shipping: 80, days: "3-4 أيام", is_active: true },
    { id: "remote", name: "المحافظات الحدودية (البحر الأحمر، مطروح...)", shipping: 95, days: "4-5 أيام", is_active: true },
  ],
  free_shipping_enabled: true,
  free_shipping_threshold: 1500,
  free_shipping_message: "شحن مجاني لكافة المحافظات للطلبات الأعلى من 1500 ج.م",

  payment_cod_enabled: true,
  payment_cod_title: "الدفع عند الاستلام بعد المعاينة",
  payment_cod_notes:
    "لك كامل الحق في فتح الشحنة ومعاينة الخامة والمقاس وتقفيل القطعة قبل دفع أي مبلغ للمندوب.",

  payment_vodafone_cash_enabled: true,
  payment_vodafone_cash_number: "01012345678",
  payment_vodafone_cash_instructions:
    "قم بتحويل قيمة الطلب أو العربون إلى محفظة فودافون كاش، وأرسل صورة رسالة التحويل عبر الواتساب لتأكيد الشحن فوراً.",
  payment_vodafone_cash_qr: "",

  payment_instapay_enabled: true,
  payment_instapay_handle: "outfitstore@instapay",
  payment_instapay_instructions:
    "قم بالتحويل عبر تطبيق إنستاباي إلى المعرف (IPA) الموضح أعلاه، واحتفظ بإيصال العملية للمعاينة.",
  payment_instapay_qr: "",

  primary_color: "#A3E635",
  secondary_color: "#10B981",
  hero_slides: [
    {
      id: "slide-1",
      image: "/img/hero-fashion.png",
      title: "أناقة تصنع الفرق، وإطلالة تليق باختياراتك",
      subtitle:
        "استكشف عالم Outfit Store المتخصص في أحدث تشكيلات الملابس العصرية، الأحذية، الشنط، والإكسسوارات بخامات فاخرة ومعاينة كاملة قبل الدفع.",
      button_text: "تصفح الكولكشن",
      button_link: "/shop",
      badge: "أحدث تشكيلة أزياء وملابس 2026",
      is_active: true,
      sort_order: 1,
    },
  ],
};

/**
 * Universal Currency Formatter respecting active store settings
 */
export function formatCurrency(
  amount: number | string | undefined | null,
  settings?: Partial<StoreSettings>
): string {
  const num = typeof amount === "number" ? amount : parseFloat(String(amount || 0));
  if (isNaN(num)) return "0";

  const currency = settings?.currency || "EGP";
  const format = settings?.currency_format || "symbol_after_arabic";

  const isInt = Math.round(num) === num;
  const numStrAr = isInt
    ? num.toLocaleString("ar-EG")
    : num.toLocaleString("ar-EG", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const numStrEn = isInt
    ? num.toLocaleString("en-US")
    : num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  if (currency === "USD") {
    switch (format) {
      case "symbol_before_english":
        return `$${numStrEn}`;
      case "symbol_after_english":
        return `${numStrEn} USD`;
      case "symbol_before_arabic":
        return `$ ${numStrEn}`;
      case "symbol_after_arabic":
      default:
        return `${numStrAr} دولار`;
    }
  }

  if (currency === "SAR") {
    switch (format) {
      case "symbol_before_english":
        return `SAR ${numStrEn}`;
      case "symbol_after_english":
        return `${numStrEn} SAR`;
      case "symbol_before_arabic":
        return `ر.س ${numStrAr}`;
      case "symbol_after_arabic":
      default:
        return `${numStrAr} ر.س`;
    }
  }

  if (currency === "EGP") {
    switch (format) {
      case "symbol_before_english":
        return `LE ${numStrEn}`;
      case "symbol_after_english":
        return `${numStrEn} LE`;
      case "symbol_before_arabic":
        return `ج.م ${numStrAr}`;
      case "symbol_after_arabic":
      default:
        return `${numStrAr} ج.م`;
    }
  }

  // Custom or other currencies
  const customSymbol = settings?.custom_currency_symbol?.trim() || String(currency);
  switch (format) {
    case "symbol_before_english":
      return `${customSymbol} ${numStrEn}`;
    case "symbol_after_english":
      return `${numStrEn} ${customSymbol}`;
    case "symbol_before_arabic":
      return `${customSymbol} ${numStrAr}`;
    case "symbol_after_arabic":
    default:
      return `${numStrAr} ${customSymbol}`;
  }
}
