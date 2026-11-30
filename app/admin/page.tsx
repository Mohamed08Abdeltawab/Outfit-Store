"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Tags,
  ShoppingBag,
  Users,
  BarChart3,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
  RefreshCw,
  Plus,
  Check,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { Product } from "@/lib/types";
import { useAnimatedPresence, useOverlayBehavior } from "@/app/components/MotionPrimitives";
import OverviewTab, { AdminSection } from "./components/OverviewTab";
import ProductsTab from "./components/ProductsTab";
import CatalogTab from "./components/CatalogTab";
import OrdersTab from "./components/OrdersTab";
import CustomersTab from "./components/CustomersTab";
import ReportsTab from "./components/ReportsTab";
import StoreSettingsTab from "./components/StoreSettingsTab";

interface NavItem {
  id: AdminSection;
  label: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  {
    id: "overview",
    label: "لوحة المتابعة",
    subtitle: "ملخص المبيعات والطلبات وتنبيهات المخزون",
    icon: LayoutDashboard,
  },
  {
    id: "products",
    label: "المنتجات والمخزون",
    subtitle: "إضافة وتعديل الأزياء والمقاسات والألوان والكميات",
    icon: Package,
  },
  {
    id: "catalog",
    label: "التصنيفات والسمات",
    subtitle: "الأقسام، الماركات، المقاسات القياسية ولوحة الألوان",
    icon: Tags,
  },
  {
    id: "orders",
    label: "الطلبات",
    subtitle: "متابعة طلبات العملاء وتحديث حالات التنفيذ والشحن",
    icon: ShoppingBag,
  },
  {
    id: "customers",
    label: "العملاء",
    subtitle: "دليل العملاء وإجمالي مشترياتهم وتكرار الطلب",
    icon: Users,
  },
  {
    id: "reports",
    label: "التقارير والإحصائيات",
    subtitle: "تحليل الإيرادات وطرق الدفع والمحافظات والمنتجات",
    icon: BarChart3,
  },
  {
    id: "settings",
    label: "إعدادات المتجر",
    subtitle: "الهوية البصرية، العملات، الشحن وبوابات الدفع",
    icon: Settings,
  },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const { setIsAdmin, settings, setSettings, formatPrice } = useCart();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminSection>("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // Cross-tab actions (from Overview -> Products)
  const [externalEditProduct, setExternalEditProduct] = useState<Product | null>(null);
  const [externalCreateTrigger, setExternalCreateTrigger] = useState(0);

  const { shouldRender: renderMobileDrawer, state: mobileDrawerState } = useAnimatedPresence(
    mobileMenuOpen,
    240
  );
  useOverlayBehavior(mobileMenuOpen, () => setMobileMenuOpen(false));

  const notify = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadData = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      else setRefreshing(true);

      try {
        const ts = Date.now();
        const [prodRes, ordRes] = await Promise.all([
          fetch(`/api/products?t=${ts}`, { cache: "no-store" }),
          fetch(`/api/orders?t=${ts}`, { cache: "no-store" }),
        ]);

        if (ordRes.status === 401) {
          setIsAuthenticated(false);
          setIsAdmin(false);
          setAuthChecked(true);
          router.replace("/admin/login");
          return;
        }

        const prodData: any = await prodRes.json();
        const ordData: any = await ordRes.json();

        if (prodData.success && Array.isArray(prodData.products)) {
          setProducts(prodData.products);
        }
        if (ordData.success && Array.isArray(ordData.orders)) {
          setOrders(ordData.orders);
        }

        setIsAuthenticated(true);
        setIsAdmin(true);
        setAuthChecked(true);
      } catch (err) {
        console.error("Failed to fetch admin data:", err);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [router, setIsAdmin]
  );

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleLogout() {
    try {
      await fetch("/api/admin/logout", { method: "POST" });
    } catch {}
    setIsAdmin(false);
    router.replace("/admin/login");
  }

  async function handleUpdateOrderStatus(orderRef: string, newStatus: string) {
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderRef)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data: any = await res.json();
      if (data.success) {
        setOrders((prev) =>
          prev.map((o) =>
            o.order_ref === orderRef || o.id === orderRef ? { ...o, status: newStatus } : o
          )
        );
        notify(`تم تحديث حالة الطلب ${orderRef}`);
      } else {
        notify(data.error || "فشل تحديث حالة الطلب");
      }
    } catch (err: any) {
      notify("حدث خطأ: " + err.message);
    }
  }

  const pendingOrdersCount = useMemo(
    () => orders.filter((o) => o.status === "pending").length,
    [orders]
  );

  const lowStockCount = useMemo(
    () => products.filter((p) => Number(p.quantity ?? 0) <= 5).length,
    [products]
  );

  const currentNav = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];

  function handleSelectTab(tab: AdminSection) {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  }

  function handleQuickCreateProduct() {
    setActiveTab("products");
    setExternalCreateTrigger((n) => n + 1);
    setMobileMenuOpen(false);
  }

  function handleEditProductFromOverview(product: Product) {
    setExternalEditProduct(product);
    setActiveTab("products");
  }

  if (!authChecked || !isAuthenticated) {
    return (
      <div
        dir="rtl"
        className="min-h-screen bg-[#FFFFFF] flex flex-col items-center justify-center p-6 text-center"
      >
        <div className="w-10 h-10 rounded-full border-2 border-[#E7E5DF] border-t-[#161615] animate-spin mb-4" />
        <p className="text-sm font-bold text-[#161615]">جاري التحقق من صلاحيات الإدارة...</p>
        <p className="text-xs text-[#6B6963] mt-1">يتم تحميل بيانات المتجر</p>
      </div>
    );
  }

  const SidebarContent = (
    <div className="flex flex-col h-full bg-white text-right">
      {/* Brand Header */}
      <div className="h-16 px-5 border-b border-[#E7E5DF] flex items-center justify-between shrink-0">
        <Link href="/admin" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-[#161615] text-white flex items-center justify-center font-black text-xs tracking-wider">
            {(settings?.store_name || "O").slice(0, 1).toUpperCase()}
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-black tracking-wide text-[#161615] leading-none">
              {settings?.store_name || "OUTFIT"}
            </span>
            <span className="text-[10px] font-medium text-[#6B6963] mt-1">لوحة الإدارة</span>
          </div>
        </Link>

        {mobileMenuOpen && (
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden w-8 h-8 rounded-full bg-[#F5F4F0] text-[#161615] grid place-items-center cursor-pointer"
            aria-label="إغلاق القائمة"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto p-3.5 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTab(item.id)}
              className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                active
                  ? "bg-[#161615] text-white"
                  : "text-[#6B6963] hover:text-[#161615] hover:bg-[#F5F4F0]"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Icon className={`w-4 h-4 shrink-0 ${active ? "text-white" : "text-[#6B6963]"}`} />
                <span>{item.label}</span>
              </span>

              {item.id === "orders" && pendingOrdersCount > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    active ? "bg-white text-[#161615]" : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {pendingOrdersCount}
                </span>
              )}

              {item.id === "products" && lowStockCount > 0 && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    active ? "bg-white/20 text-white" : "bg-red-50 text-[#9E2A2B]"
                  }`}
                >
                  {lowStockCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer Actions */}
      <div className="p-3.5 border-t border-[#E7E5DF] space-y-2 shrink-0">
        <Link
          href="/"
          target="_blank"
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#F5F4F0] hover:bg-[#E7E5DF] text-xs font-bold text-[#161615] transition-colors"
        >
          <span>عرض واجهة المتجر</span>
          <ExternalLink className="w-3.5 h-3.5 text-[#6B6963]" />
        </Link>

        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-[#E7E5DF] hover:bg-red-50 hover:border-red-200 hover:text-[#9E2A2B] text-xs font-bold text-[#6B6963] transition-colors cursor-pointer"
        >
          <span>تسجيل الخروج</span>
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );

  return (
    <div dir="rtl" className="min-h-screen bg-[#F8F7F4] text-[#161615] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-l border-[#E7E5DF] bg-white sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {renderMobileDrawer && (
        <div
          data-state={mobileDrawerState}
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-50 lg:hidden bg-black/35 backdrop-blur-[2px] flex justify-start overlay-fade"
        >
          <div
            data-state={mobileDrawerState}
            onClick={(e) => e.stopPropagation()}
            className="w-72 max-w-[85vw] h-full bg-white border-l border-[#E7E5DF] shadow-2xl drawer-slide-right"
          >
            {SidebarContent}
          </div>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Sticky Top Header */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-[#E7E5DF] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-9 h-9 rounded-xl bg-[#F5F4F0] hover:bg-[#E7E5DF] text-[#161615] flex items-center justify-center cursor-pointer shrink-0"
              aria-label="فتح القائمة"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base font-extrabold text-[#161615] truncate">
                {currentNav.label}
              </h1>
              <p className="hidden sm:block text-[11px] text-[#6B6963] truncate">
                {currentNav.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => loadData(true)}
              disabled={refreshing}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-[#F5F4F0] border border-[#E7E5DF] text-xs font-bold text-[#161615] transition-colors cursor-pointer disabled:opacity-50"
              title="تحديث البيانات"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#6B6963] ${refreshing ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">تحديث</span>
            </button>

            <button
              type="button"
              onClick={handleQuickCreateProduct}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#161615] hover:bg-[#2d2d2b] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">إضافة منتج</span>
            </button>

            <Link
              href="/"
              target="_blank"
              className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#F5F4F0] hover:bg-[#E7E5DF] text-xs font-bold text-[#161615] transition-colors"
            >
              <span>المتجر</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#6B6963]" />
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {loading ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="h-28 rounded-2xl bg-white border border-[#E7E5DF] animate-pulse"
                  />
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 h-72 rounded-2xl bg-white border border-[#E7E5DF] animate-pulse" />
                <div className="lg:col-span-5 h-72 rounded-2xl bg-white border border-[#E7E5DF] animate-pulse" />
              </div>
            </div>
          ) : (
            <>
              {activeTab === "overview" && (
                <OverviewTab
                  products={products}
                  orders={orders}
                  formatPrice={formatPrice}
                  onNavigate={handleSelectTab}
                  onAddProduct={handleQuickCreateProduct}
                  onEditProduct={handleEditProductFromOverview}
                />
              )}

              {activeTab === "products" && (
                <ProductsTab
                  products={products}
                  loading={loading}
                  formatPrice={formatPrice}
                  onRefresh={() => loadData(true)}
                  notify={notify}
                  externalEditProduct={externalEditProduct}
                  onClearExternalEdit={() => setExternalEditProduct(null)}
                  externalCreateTrigger={externalCreateTrigger}
                />
              )}

              {activeTab === "catalog" && <CatalogTab products={products} notify={notify} />}

              {activeTab === "orders" && (
                <OrdersTab
                  orders={orders}
                  storeName={settings?.store_name || "OUTFIT"}
                  formatPrice={formatPrice}
                  onUpdateStatus={handleUpdateOrderStatus}
                />
              )}

              {activeTab === "customers" && (
                <CustomersTab
                  orders={orders}
                  storeName={settings?.store_name || "OUTFIT"}
                  formatPrice={formatPrice}
                />
              )}

              {activeTab === "reports" && (
                <ReportsTab products={products} orders={orders} formatPrice={formatPrice} />
              )}

              {activeTab === "settings" && (
                <StoreSettingsTab
                  initialSettings={settings}
                  onSaved={(newSettings) => {
                    setSettings(newSettings);
                    notify("تم حفظ إعدادات المتجر بنجاح");
                  }}
                  showToast={notify}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Global Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl bg-[#161615] text-white text-xs font-bold shadow-xl border border-white/10">
          <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
