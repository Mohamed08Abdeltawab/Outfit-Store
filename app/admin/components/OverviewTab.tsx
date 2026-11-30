"use client";

import { Package, ShoppingBag, Clock, Banknote, Plus, ArrowLeft, AlertTriangle } from "lucide-react";
import { Product } from "@/lib/types";
import {
  ADMIN_CARD_CLASS,
  getOrderStatusBadgeClass,
  getStockBadgeInfo,
  parseOrderItems,
} from "./AdminTypes";

export type AdminSection =
  | "overview"
  | "products"
  | "catalog"
  | "orders"
  | "customers"
  | "reports"
  | "settings";

interface OverviewTabProps {
  products: Product[];
  orders: any[];
  formatPrice: (amount: number | string | undefined | null) => string;
  onNavigate: (tab: AdminSection) => void;
  onAddProduct: () => void;
  onEditProduct: (p: Product) => void;
}

export default function OverviewTab({
  products,
  orders,
  formatPrice,
  onNavigate,
  onAddProduct,
  onEditProduct,
}: OverviewTabProps) {
  const validOrders = orders.filter((o) => o.status !== "ملغي");
  const totalSales = validOrders.reduce(
    (sum, o) => sum + (parseFloat(o.total_price || o.total) || 0),
    0
  );
  const pendingOrders = orders.filter(
    (o) => o.status === "قيد المراجعة" || o.status === "pending"
  ).length;
  const totalStockUnits = products.reduce((sum, p) => sum + Number(p.quantity ?? 0), 0);
  const lowStockProducts = products.filter((p) => Number(p.quantity ?? 0) <= 5);
  const uniqueCustomers = new Set(
    orders.map((o) => (o.customer_phone || "").replace(/\D/g, "")).filter(Boolean)
  ).size;

  const recentOrders = orders.slice(0, 5);

  const categoryCounts = products.reduce<Record<string, number>>((acc, p) => {
    const catName = p.category || p.cat || "أخرى";
    acc[catName] = (acc[catName] || 0) + 1;
    return acc;
  }, {});

  const categoryEntries = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      {/* Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#161615]">ملخص المتجر</h2>
          <p className="text-xs text-[#6B6963] mt-0.5">
            متابعة سريعة لحالة المبيعات، الطلبات المعلقة، ومستوى المخزون.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            type="button"
            onClick={onAddProduct}
            className="h-10 px-4 rounded-md bg-[#161615] hover:bg-[#2d2d2b] active:scale-[0.985] text-white text-xs font-medium inline-flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة منتج</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate("orders")}
            className="h-10 px-4 rounded-md bg-white border border-[#E7E5DF] hover:border-[#161615] text-[#161615] text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>مراجعة الطلبات ({pendingOrders})</span>
          </button>
        </div>
      </div>

      {/* 4 Core KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-2`}>
          <div className="flex items-center justify-between text-[#6B6963]">
            <span className="text-xs font-medium">صافي المبيعات</span>
            <Banknote className="w-4 h-4 stroke-[1.6]" />
          </div>
          <div className="text-lg sm:text-2xl font-semibold text-[#161615]">
            {formatPrice(totalSales)}
          </div>
          <div className="text-[11px] text-[#6B6963]">
            من {validOrders.length} طلب فعّال
          </div>
        </div>

        <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-2`}>
          <div className="flex items-center justify-between text-[#6B6963]">
            <span className="text-xs font-medium">إجمالي الطلبات</span>
            <ShoppingBag className="w-4 h-4 stroke-[1.6]" />
          </div>
          <div className="text-lg sm:text-2xl font-semibold text-[#161615]">
            {orders.length}
          </div>
          <div className="text-[11px] text-[#6B6963]">
            {uniqueCustomers} عميل مسجل
          </div>
        </div>

        <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-2`}>
          <div className="flex items-center justify-between text-[#6B6963]">
            <span className="text-xs font-medium">بانتظار التأكيد</span>
            <Clock className="w-4 h-4 stroke-[1.6]" />
          </div>
          <div
            className={`text-lg sm:text-2xl font-semibold ${
              pendingOrders > 0 ? "text-amber-700" : "text-[#161615]"
            }`}
          >
            {pendingOrders}
          </div>
          <div className="text-[11px] text-[#6B6963]">
            طلبات قيد المراجعة
          </div>
        </div>

        <div className={`${ADMIN_CARD_CLASS} p-4 sm:p-5 space-y-2`}>
          <div className="flex items-center justify-between text-[#6B6963]">
            <span className="text-xs font-medium">المنتجات والمخزون</span>
            <Package className="w-4 h-4 stroke-[1.6]" />
          </div>
          <div className="text-lg sm:text-2xl font-semibold text-[#161615]">
            {products.length}
          </div>
          <div className="text-[11px] text-[#6B6963]">
            {totalStockUnits} قطعة متوفرة بالمخزن
          </div>
        </div>
      </div>

      {/* Main Content Split: Recent Orders + Inventory Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders Table */}
        <div className={`${ADMIN_CARD_CLASS} lg:col-span-7 overflow-hidden`}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#E7E5DF]">
            <h3 className="text-sm font-semibold text-[#161615]">أحدث الطلبات</h3>
            <button
              type="button"
              onClick={() => onNavigate("orders")}
              className="text-xs font-medium text-[#6B6963] hover:text-[#161615] inline-flex items-center gap-1 cursor-pointer"
            >
              <span>عرض الكل</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>

          {recentOrders.length === 0 ? (
            <div className="p-10 text-center text-xs text-[#6B6963]">
              لا توجد طلبات واردة حتى الآن.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead>
                  <tr className="border-b border-[#E7E5DF] bg-[#F5F4F0]/60 text-[#6B6963]">
                    <th className="py-3 px-4 font-medium">رقم الطلب</th>
                    <th className="py-3 px-4 font-medium">العميل</th>
                    <th className="py-3 px-4 font-medium">القطع</th>
                    <th className="py-3 px-4 font-medium">الإجمالي</th>
                    <th className="py-3 px-4 font-medium">الحالة</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7E5DF]">
                  {recentOrders.map((order: any) => {
                    const refCode = order.order_ref || order.id;
                    const items = parseOrderItems(order.items);
                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-[#F5F4F0]/40 transition-colors"
                      >
                        <td className="py-3 px-4 font-mono font-semibold text-[#161615]">
                          #{refCode}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#161615]">{order.customer_name}</div>
                          <div className="text-[11px] text-[#6B6963]">{order.governorate}</div>
                        </td>
                        <td className="py-3 px-4 text-[#6B6963]">
                          {items.reduce((s, i) => s + Number(i.qty || 1), 0)} قطعة
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#161615]">
                          {formatPrice(parseFloat(order.total_price || order.total) || 0)}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-block text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${getOrderStatusBadgeClass(
                              order.status
                            )}`}
                          >
                            {order.status || "قيد المراجعة"}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right Column: Inventory Alerts + Category Distribution */}
        <div className="lg:col-span-5 space-y-6">
          {/* Low Stock Alerts */}
          <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E7E5DF]">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-700 stroke-[1.6]" />
                <h3 className="text-sm font-semibold text-[#161615]">
                  تنبيهات المخزون ({lowStockProducts.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate("products")}
                className="text-xs font-medium text-[#6B6963] hover:text-[#161615] cursor-pointer"
              >
                إدارة المخزون
              </button>
            </div>

            {lowStockProducts.length === 0 ? (
              <div className="p-6 text-center text-xs text-[#6B6963]">
                جميع المنتجات متوفرة بكميات جيدة حالياً.
              </div>
            ) : (
              <div className="divide-y divide-[#E7E5DF] max-h-64 overflow-y-auto">
                {lowStockProducts.slice(0, 6).map((p) => {
                  const badge = getStockBadgeInfo(Number(p.quantity ?? 0));
                  return (
                    <div
                      key={p.id}
                      className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-[#F5F4F0]/40 transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <img
                          src={p.image || "/img/placeholder.png"}
                          alt={p.name}
                          className="w-9 h-9 bg-[#F3F2EE] object-cover rounded-sm shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[#161615] truncate">
                            {p.name}
                          </div>
                          <div className="text-[11px] text-[#6B6963]">{p.cat}</div>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onEditProduct(p)}
                        className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border shrink-0 cursor-pointer ${badge.className}`}
                      >
                        {badge.label}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Category Breakdown */}
          <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[#161615]">توزيع المنتجات حسب القسم</h3>
              <button
                type="button"
                onClick={() => onNavigate("catalog")}
                className="text-xs text-[#6B6963] hover:text-[#161615] cursor-pointer"
              >
                التصنيفات
              </button>
            </div>
            <div className="space-y-3">
              {categoryEntries.map(([catName, count]) => {
                const pct = products.length > 0 ? Math.round((count / products.length) * 100) : 0;
                return (
                  <div key={catName} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-[#161615]">{catName}</span>
                      <span className="text-[#6B6963]">
                        {count} منتج ({pct}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-[#F5F4F0] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[#161615] rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
