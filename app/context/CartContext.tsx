"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import {
  Product,
  CartItem,
  Category,
  Brand,
  PredefinedColor,
  StoreSettings,
  DEFAULT_STORE_SETTINGS,
  PhoneCountryOption,
  PRESET_PHONE_COUNTRIES,
  validatePhoneForCountry,
  formatPhoneWithDialCode,
  formatCurrency,
} from "../../lib/types";

export interface Governorate {
  id: string;
  name: string;
  shipping: number;
  days: string;
}

export const GOVERNORATES: Governorate[] = [
  { id: "cairo", name: "القاهرة", shipping: 50, days: "24-48 ساعة" },
  { id: "giza", name: "الجيزة", shipping: 50, days: "24-48 ساعة" },
  { id: "alex", name: "الإسكندرية", shipping: 60, days: "48 ساعة" },
  {
    id: "delta",
    name: "محافظات الدلتا (المنصورة، طنطا، الزقازيق...)",
    shipping: 65,
    days: "48-72 ساعة",
  },
  {
    id: "canal",
    name: "مدن القناة (الإسماعيلية، بورسعيد، السويس)",
    shipping: 70,
    days: "48-72 ساعة",
  },
  {
    id: "upper",
    name: "محافظات الصعيد (بني سويف، أسيوط، سوهاج...)",
    shipping: 80,
    days: "3-4 أيام",
  },
  {
    id: "remote",
    name: "المحافظات الحدودية (البحر الأحمر، مطروح...)",
    shipping: 95,
    days: "4-5 أيام",
  },
];

interface Toast {
  id: string;
  msg: string;
}

interface CartContextType {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  categories: Category[];
  brands: Brand[];
  colors: PredefinedColor[];
  settings: StoreSettings;
  setSettings: React.Dispatch<React.SetStateAction<StoreSettings>>;
  updateSettings: (newSettings: StoreSettings) => void;
  refreshSettings: () => Promise<void>;
  formatPrice: (amount: number | string | undefined | null) => string;
  activeGovernorates: Governorate[];
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  wishlist: string[];
  addToCart: (
    product: Product,
    qty?: number,
    variant?: string,
    color?: string,
    size?: string
  ) => void;
  updateCartQty: (index: number, delta: number) => void;
  removeFromCart: (index: number) => void;
  toggleWishlist: (productId: string) => void;
  addAllWishlistToCart?: () => void;
  isWishlisted: (productId: string) => boolean;
  sendDirectWhatsApp: (product: Product, size?: string, color?: string) => void;
  openCheckoutWithProduct: (
    product: Product,
    options?: {
      qty?: number;
      variant?: string;
      color?: string;
      size?: string;
    }
  ) => void;
  directBuyItem: CartItem | null;
  setDirectBuyItem: (item: CartItem | null) => void;
  checkoutItems: CartItem[];
  totalCheckoutCount: number;
  checkoutSubtotal: number;
  isCheckoutFreeShipping: boolean;
  checkoutShippingFee: number;
  checkoutTotal: number;
  totalCartCount: number;
  cartSubtotal: number;
  isFreeShipping: boolean;
  shippingFee: number;
  cartTotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
  isMobileMenuOpen: boolean;
  setIsMobileMenuOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  quickProduct: Product | null;
  setQuickProduct: (prod: Product | null) => void;
  toasts: Toast[];
  showToast: (msg: string) => void;
  customerName: string;
  setCustomerName: (val: string) => void;
  customerPhone: string;
  setCustomerPhone: (val: string) => void;
  activePhoneCountries: PhoneCountryOption[];
  selectedPhoneCountry: PhoneCountryOption;
  setSelectedPhoneCountry: (country: PhoneCountryOption) => void;
  selectedGov: Governorate;
  setSelectedGov: (gov: Governorate) => void;
  customerAddress: string;
  setCustomerAddress: (val: string) => void;
  paymentMethod: string;
  setPaymentMethod: (val: string) => void;
  formErrors: Record<string, boolean>;
  submittingOrder: boolean;
  orderCompleted: any;
  setOrderCompleted: (order: any) => void;
  handleOrderSubmit: (e: React.FormEvent) => Promise<void>;
  isAdmin: boolean;
  setIsAdmin: (val: boolean) => void;
  checkAdminAuth: () => Promise<boolean>;
  refreshProducts: () => Promise<void>;
  isSettingsLoaded: boolean;
  isProductsLoaded: boolean;
}

const CartContext = createContext<CartContextType | null>(null);

function resolveProductDefaults(product: Product, color?: string, size?: string) {
  const defaultColorName =
    product.colors && product.colors[0]
      ? product.colors[0].color_name ||
        (product.colors[0] as any).name_ar ||
        (product.colors[0] as any).name ||
        ""
      : "";
  const chosenColor = color !== undefined ? color : defaultColorName;

  const productSizes =
    Array.isArray(product.sizes) && product.sizes.length > 0
      ? product.sizes
      : Array.isArray(product.specifications?.sizes)
      ? product.specifications.sizes
      : [];
  const defaultSize = productSizes.length > 0 ? productSizes[0] : "";
  const chosenSize = size !== undefined ? size : defaultSize;

  const parts: string[] = [];
  if (chosenSize) parts.push(`المقاس: ${chosenSize}`);
  if (chosenColor) parts.push(`اللون: ${chosenColor}`);

  return {
    chosenColor,
    chosenSize,
    variantLabel: parts.join(" · "),
  };
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [colors, setColors] = useState<PredefinedColor[]>([]);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_STORE_SETTINGS);
  const [isSettingsLoaded, setIsSettingsLoaded] = useState(false);
  const [isProductsLoaded, setIsProductsLoaded] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const activeGovernorates: Governorate[] =
    settings.shipping_cities && settings.shipping_cities.length > 0
      ? settings.shipping_cities
          .filter((c) => c.is_active)
          .map((c) => ({
            id: c.id,
            name: c.name,
            shipping: c.shipping,
            days: c.days,
          }))
      : GOVERNORATES;

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickProduct, setQuickProduct] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const [directBuyItem, setDirectBuyItem] = useState<CartItem | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const configuredPhoneCountries =
    settings.phone_countries && settings.phone_countries.length > 0
      ? settings.phone_countries.filter((c) => c.is_active)
      : [];
  const activePhoneCountries: PhoneCountryOption[] =
    configuredPhoneCountries.length > 0
      ? configuredPhoneCountries
      : [PRESET_PHONE_COUNTRIES[0]];
  const [selectedPhoneCountry, setSelectedPhoneCountry] = useState<PhoneCountryOption>(
    activePhoneCountries[0]
  );

  useEffect(() => {
    if (activePhoneCountries.length > 0) {
      const match = activePhoneCountries.find((c) => c.id === selectedPhoneCountry?.id);
      if (!match) {
        setSelectedPhoneCountry(activePhoneCountries[0]);
      } else if (
        match.dial_code !== selectedPhoneCountry.dial_code ||
        match.pattern !== selectedPhoneCountry.pattern ||
        match.min_digits !== selectedPhoneCountry.min_digits ||
        match.max_digits !== selectedPhoneCountry.max_digits
      ) {
        setSelectedPhoneCountry(match);
      }
    }
  }, [settings.phone_countries]);

  const [selectedGov, setSelectedGov] = useState<Governorate>(GOVERNORATES[0]);
  const [customerAddress, setCustomerAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [formErrors, setFormErrors] = useState<Record<string, boolean>>({});
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderCompleted, setOrderCompleted] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (activeGovernorates.length > 0) {
      const exists = activeGovernorates.some((g) => g.id === selectedGov?.id);
      if (!exists) {
        setSelectedGov(activeGovernorates[0]);
      }
    }
  }, [activeGovernorates]);

  function applyBrandTheme(primaryColor?: string, secondaryColor?: string) {
    if (typeof document === "undefined") return;
    // Migrate legacy neon-lime template default pair transparently
    const isLegacyNeonPair =
      primaryColor?.toUpperCase() === "#A3E635" &&
      secondaryColor?.toUpperCase() === "#10B981";
    const primary = isLegacyNeonPair || !primaryColor ? "#161615" : primaryColor;
    const secondary = isLegacyNeonPair || !secondaryColor ? "#6B6963" : secondaryColor;

    const hexToRgb = (hex: string) => {
      const clean = hex.replace("#", "").trim();
      const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
      const num = parseInt(full, 16);
      if (isNaN(num)) return { r: 22, g: 22, b: 21 };
      return {
        r: (num >> 16) & 255,
        g: (num >> 8) & 255,
        b: num & 255,
      };
    };

    const getContrast = (hex: string) => {
      const { r, g, b } = hexToRgb(hex);
      const yiq = (r * 299 + g * 587 + b * 114) / 1000;
      return yiq >= 140 ? "#161615" : "#ffffff";
    };

    const adjustBrightness = (hex: string, factor: number) => {
      const { r, g, b } = hexToRgb(hex);
      const adjR = Math.min(255, Math.max(0, Math.round(r * factor)));
      const adjG = Math.min(255, Math.max(0, Math.round(g * factor)));
      const adjB = Math.min(255, Math.max(0, Math.round(b * factor)));
      return `#${((1 << 24) + (adjR << 16) + (adjG << 8) + adjB).toString(16).slice(1)}`;
    };

    const pRgb = hexToRgb(primary);
    const sRgb = hexToRgb(secondary);

    const root = document.documentElement.style;
    root.setProperty("--brand-primary", primary);
    root.setProperty("--brand-primary-hover", adjustBrightness(primary, 0.88));
    root.setProperty("--brand-primary-text", getContrast(primary));
    root.setProperty("--brand-primary-glow", `rgba(${pRgb.r}, ${pRgb.g}, ${pRgb.b}, 0.14)`);
    root.setProperty("--brand-primary-light", `rgba(${pRgb.r}, ${pRgb.g}, ${pRgb.b}, 0.06)`);

    root.setProperty("--brand-secondary", secondary);
    root.setProperty("--brand-secondary-hover", adjustBrightness(secondary, 0.88));
    root.setProperty("--brand-secondary-text", getContrast(secondary));
    root.setProperty("--brand-secondary-glow", `rgba(${sRgb.r}, ${sRgb.g}, ${sRgb.b}, 0.14)`);
    root.setProperty("--brand-secondary-light", `rgba(${sRgb.r}, ${sRgb.g}, ${sRgb.b}, 0.08)`);

    root.setProperty("--primary", primary);
    root.setProperty("--primary-foreground", getContrast(primary));

    try {
      localStorage.setItem(
        "outfit_brand_colors",
        JSON.stringify({ primary, secondary })
      );
    } catch {}
  }

  function updateSettings(newSettings: StoreSettings) {
    const merged = { ...DEFAULT_STORE_SETTINGS, ...newSettings };
    setSettings(merged);
    setIsSettingsLoaded(true);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem("outfit_store_settings", JSON.stringify(newSettings));
      } catch {}
    }
    applyBrandTheme(merged.primary_color, merged.secondary_color);
  }

  useEffect(() => {
    if (!isSettingsLoaded) return;
    applyBrandTheme(settings.primary_color, settings.secondary_color);
  }, [settings.primary_color, settings.secondary_color, isSettingsLoaded]);

  async function checkAdminAuth(): Promise<boolean> {
    const shouldCheck =
      typeof window !== "undefined" &&
      (window.location.pathname.startsWith("/admin") ||
        localStorage.getItem("outfit_admin_hint") === "true");

    if (!shouldCheck) {
      setIsAdmin(false);
      return false;
    }

    try {
      const res = await fetch("/api/admin/login");
      const data: any = await res.json();
      const authed = Boolean(data.authenticated);
      setIsAdmin(authed);
      if (!authed && typeof window !== "undefined") {
        localStorage.removeItem("outfit_admin_hint");
      }
      return authed;
    } catch {
      setIsAdmin(false);
      return false;
    }
  }

  async function loadInitialData() {
    if (typeof window !== "undefined") {
      try {
        const localSettings = localStorage.getItem("outfit_store_settings");
        if (localSettings) {
          const parsedLocal = JSON.parse(localSettings);
          if (parsedLocal && typeof parsedLocal === "object") {
            const mergedLocal = { ...DEFAULT_STORE_SETTINGS, ...parsedLocal };
            setSettings(mergedLocal);
            setIsSettingsLoaded(true);
            applyBrandTheme(mergedLocal.primary_color, mergedLocal.secondary_color);
          }
        }
      } catch {}

      try {
        const cached = sessionStorage.getItem("outfit_store_bootstrap");
        if (cached) {
          const parsed = JSON.parse(cached);
          if (
            parsed &&
            parsed.products &&
            parsed.timestamp &&
            Date.now() - parsed.timestamp < 120000
          ) {
            setProducts(parsed.products || []);
            setIsProductsLoaded(true);
            setCategories(parsed.categories || []);
            setBrands(parsed.brands || []);
            setColors(parsed.colors || []);
            if (parsed.settings) {
              setSettings({ ...DEFAULT_STORE_SETTINGS, ...parsed.settings });
              setIsSettingsLoaded(true);
            }
          }
        }
      } catch {}
    }

    try {
      const res = await fetch(`/api/bootstrap?t=${Date.now()}`, { cache: "no-store" });
      const data: any = await res.json();
      if (data.success) {
        if (Array.isArray(data.products)) setProducts(data.products);
        setIsProductsLoaded(true);
        if (Array.isArray(data.categories)) setCategories(data.categories);
        if (Array.isArray(data.brands)) setBrands(data.brands);
        if (Array.isArray(data.colors)) setColors(data.colors);
        if (data.settings) {
          const merged = { ...DEFAULT_STORE_SETTINGS, ...data.settings };
          setSettings(merged);
          setIsSettingsLoaded(true);
          applyBrandTheme(merged.primary_color, merged.secondary_color);
          try {
            localStorage.setItem("outfit_store_settings", JSON.stringify(data.settings));
          } catch {}
        }

        if (typeof window !== "undefined") {
          try {
            sessionStorage.setItem(
              "outfit_store_bootstrap",
              JSON.stringify({
                products: data.products,
                categories: data.categories,
                brands: data.brands,
                colors: data.colors,
                settings: data.settings,
                timestamp: Date.now(),
              })
            );
          } catch {}
        }
      }
    } catch (err) {
      console.error("Error loading bootstrap data:", err);
      setIsProductsLoaded(true);
    }
  }

  async function refreshProducts() {
    try {
      const res = await fetch("/api/products", { cache: "no-store" });
      const data: any = await res.json();
      if (data.success && Array.isArray(data.products)) {
        setProducts(data.products);
        if (typeof window !== "undefined") {
          sessionStorage.removeItem("outfit_store_bootstrap");
        }
      }
    } catch (err) {
      console.error("Error loading products:", err);
    }
  }

  async function refreshSettings() {
    try {
      const res = await fetch("/api/settings", { cache: "no-store" });
      const data: any = await res.json();
      if (data.success && data.settings) {
        setSettings({ ...DEFAULT_STORE_SETTINGS, ...data.settings });
        if (typeof window !== "undefined") {
          sessionStorage.removeItem("outfit_store_bootstrap");
        }
      }
    } catch (err) {
      console.error("Error refreshing settings:", err);
    }
  }

  function formatPrice(amount: number | string | undefined | null) {
    return formatCurrency(amount, settings);
  }

  useEffect(() => {
    checkAdminAuth();
    loadInitialData();

    try {
      const savedCart = localStorage.getItem("outfit_store_cart");
      if (savedCart) setCart(JSON.parse(savedCart));
    } catch {}

    try {
      const savedWish = localStorage.getItem("outfit_store_wishlist");
      if (savedWish) {
        const parsed = JSON.parse(savedWish);
        if (Array.isArray(parsed)) {
          setWishlist([...new Set(parsed)]);
        }
      }
    } catch {}

    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("outfit_store_cart", JSON.stringify(cart));
    }
  }, [cart, isLoaded]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(
        "outfit_store_wishlist",
        JSON.stringify([...new Set(wishlist)])
      );
    }
  }, [wishlist, isLoaded]);

  function showToast(msg: string) {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, msg }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  }

  function addToCart(
    product: Product,
    qty: number = 1,
    variant: string = "",
    color?: string,
    size?: string
  ) {
    if (!product) return;
    const { chosenColor, chosenSize, variantLabel } = resolveProductDefaults(product, color, size);
    const vName = variant || variantLabel;

    setCart((prev) => {
      const existing = prev.find(
        (item) => item.id === product.id && item.variant === vName
      );
      if (existing) {
        return prev.map((item) =>
          item === existing ? { ...item, qty: item.qty + qty } : item
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          variant: vName,
          color: chosenColor,
          size: chosenSize,
          qty,
        },
      ];
    });

    showToast(`تمت إضافة "${product.name}" إلى حقيبة التسوق`);
    setIsCartOpen(true);
  }

  function updateCartQty(index: number, delta: number) {
    setCart((prev) => {
      return prev
        .map((item, i) => {
          if (i === index) {
            return { ...item, qty: item.qty + delta };
          }
          return item;
        })
        .filter((item) => item.qty > 0);
    });
  }

  function removeFromCart(index: number) {
    setCart((prev) => prev.filter((_, i) => i !== index));
    showToast("تم حذف القطعة من الحقيبة");
  }

  function toggleWishlist(productId: string) {
    const isCurrentlyFav = wishlist.includes(productId);
    if (isCurrentlyFav) {
      setWishlist((prev) => prev.filter((id) => id !== productId));
      showToast("تمت الإزالة من المفضلة");
    } else {
      setWishlist((prev) => {
        if (prev.includes(productId)) return prev;
        return [...prev, productId];
      });
      showToast("تمت الإضافة إلى المفضلة ❤️");
    }
  }

  function isWishlisted(productId: string) {
    return wishlist.includes(productId);
  }

  function addAllWishlistToCart() {
    const favProducts = products.filter((p) => wishlist.includes(p.id));
    if (favProducts.length === 0) return;

    setCart((prev) => {
      const updated = [...prev];
      for (const product of favProducts) {
        const { chosenColor, chosenSize, variantLabel } = resolveProductDefaults(product);
        const existingIdx = updated.findIndex(
          (item) => item.id === product.id && item.variant === variantLabel
        );
        if (existingIdx > -1) {
          updated[existingIdx] = {
            ...updated[existingIdx],
            qty: updated[existingIdx].qty + 1,
          };
        } else {
          updated.push({
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            variant: variantLabel,
            color: chosenColor,
            size: chosenSize,
            qty: 1,
          });
        }
      }
      return updated;
    });

    showToast(`تمت إضافة ${favProducts.length} من عناصر المفضلة إلى الحقيبة`);
    setIsWishlistOpen(false);
    setIsCartOpen(true);
  }

  function sendDirectWhatsApp(product: Product, size?: string, color?: string) {
    if (!product) return;
    const num = (settings.whatsapp_number || "201131350988").replace(/\D/g, "") || "201131350988";
    const { variantLabel } = resolveProductDefaults(product, color, size);
    const detailsText = variantLabel ? ` (${variantLabel})` : "";
    const text = `مرحباً، أود الاستفسار وطلب *${product.name}*${detailsText} بسعر *${formatPrice(product.price)}* مع المعاينة قبل الاستلام.`;
    const url = `https://wa.me/${num}?text=${encodeURIComponent(text)}`;
    window.open(url, "_blank");
  }

  function openCheckoutWithProduct(
    product: Product,
    options?: {
      qty?: number;
      variant?: string;
      color?: string;
      size?: string;
    }
  ) {
    if (!product) return;
    const { chosenColor, chosenSize, variantLabel } = resolveProductDefaults(
      product,
      options?.color,
      options?.size
    );
    const vName = options?.variant || variantLabel;

    const singleItem: CartItem = {
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      variant: vName,
      color: chosenColor,
      size: chosenSize,
      qty: options?.qty || 1,
    };

    setDirectBuyItem(singleItem);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  }

  const totalCartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const isFreeShipping = Boolean(
    settings.free_shipping_enabled && cartSubtotal >= settings.free_shipping_threshold
  );
  const shippingFee = isFreeShipping ? 0 : selectedGov?.shipping ?? 0;
  const cartTotal = cartSubtotal + shippingFee;

  const checkoutItems: CartItem[] = directBuyItem ? [directBuyItem] : cart;
  const totalCheckoutCount = checkoutItems.reduce((sum, item) => sum + item.qty, 0);
  const checkoutSubtotal = checkoutItems.reduce(
    (sum, item) => sum + item.price * item.qty,
    0
  );
  const isCheckoutFreeShipping = Boolean(
    settings.free_shipping_enabled && checkoutSubtotal >= settings.free_shipping_threshold
  );
  const checkoutShippingFee = isCheckoutFreeShipping ? 0 : selectedGov?.shipping ?? 0;
  const checkoutTotal = checkoutSubtotal + checkoutShippingFee;

  async function handleOrderSubmit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, boolean> = {};

    if (!customerName.trim()) errs.name = true;
    if (
      !customerPhone.trim() ||
      !validatePhoneForCountry(customerPhone, selectedPhoneCountry)
    )
      errs.phone = true;
    if (!customerAddress.trim()) errs.addr = true;

    if (Object.keys(errs).length > 0) {
      setFormErrors(errs);
      return;
    }

    setSubmittingOrder(true);
    try {
      const formattedPhone = formatPhoneWithDialCode(customerPhone, selectedPhoneCountry);
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName.trim(),
          customer_phone: formattedPhone,
          governorate: selectedGov.name,
          address: customerAddress.trim(),
          payment_method: paymentMethod,
          items: checkoutItems,
          subtotal: checkoutSubtotal,
          shipping: checkoutShippingFee,
          total: checkoutTotal,
        }),
      });

      const data: any = await res.json();
      if (data.success) {
        setOrderCompleted(data);
        if (directBuyItem) {
          setDirectBuyItem(null);
        } else {
          setCart([]);
        }
        if (data.whatsappUrl) {
          window.open(data.whatsappUrl, "_blank");
        }
      } else {
        alert(data.error || "حدث خطأ أثناء حفظ الطلب");
      }
    } catch {
      alert("فشل الاتصال بقاعدة البيانات");
    } finally {
      setSubmittingOrder(false);
    }
  }

  return (
    <CartContext.Provider
      value={{
        products,
        setProducts,
        categories,
        brands,
        colors,
        settings,
        setSettings,
        updateSettings,
        refreshSettings,
        formatPrice,
        activeGovernorates,
        cart,
        setCart,
        wishlist,
        addToCart,
        updateCartQty,
        removeFromCart,
        toggleWishlist,
        addAllWishlistToCart,
        isWishlisted,
        sendDirectWhatsApp,
        openCheckoutWithProduct,
        directBuyItem,
        setDirectBuyItem,
        checkoutItems,
        totalCheckoutCount,
        checkoutSubtotal,
        isCheckoutFreeShipping,
        checkoutShippingFee,
        checkoutTotal,
        totalCartCount,
        cartSubtotal,
        isFreeShipping,
        shippingFee,
        cartTotal,
        isCartOpen,
        setIsCartOpen,
        isWishlistOpen,
        setIsWishlistOpen,
        isMobileMenuOpen,
        setIsMobileMenuOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        isSearchOpen,
        setIsSearchOpen,
        quickProduct,
        setQuickProduct,
        toasts,
        showToast,
        customerName,
        setCustomerName,
        customerPhone,
        setCustomerPhone,
        activePhoneCountries,
        selectedPhoneCountry,
        setSelectedPhoneCountry,
        selectedGov,
        setSelectedGov,
        customerAddress,
        setCustomerAddress,
        paymentMethod,
        setPaymentMethod,
        formErrors,
        submittingOrder,
        orderCompleted,
        setOrderCompleted,
        handleOrderSubmit,
        isAdmin,
        setIsAdmin,
        checkAdminAuth,
        refreshProducts,
        isSettingsLoaded,
        isProductsLoaded,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
