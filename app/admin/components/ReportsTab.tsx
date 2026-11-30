"use client";

import { Product } from "@/lib/types";
import {
  ADMIN_CARD_CLASS,
  ORDER_STATUSES,
  getOrderStatusBadgeClass,
  getPaymentMethodLabel,
  parseOrderItems,
} from "./AdminTypes";

interface ReportsTabProps {
  products: Product[];
  orders: any[];
  formatPrice: (amount: number | string | undefined | null) => string;
}

export default function ReportsTab({ products, orders, formatPrice }: ReportsTabProps) {
  const validOrders = orders.filter((o) => o.status !== "ملغي");
  const totalRevenue = validOrders.reduce(
    (sum, o) => sum + (parseFloat(o.total_price || o.total) || 0),
    0
  );
  const avgOrderValue = validOrders.length > 0 ? totalRevenue / validOrders.length : 0;
  const inventoryValue = products.reduce(
    (sum, p) => sum + Number(p.price || 0) * Number(p.quantity ?? 0),
    0
  );

  // Orders by status
  const statusBreakdown = ORDER_STATUSES.map((st) => {
    const list = orders.filter((o) => (o.status || "قيد المراجعة") === st);
    const sum = list.reduce((s, o) => s + (parseFloat(o.total_price || o.total) || 0), 0);
    return { status: st, count: list.length, total: sum };
  });

  // Payment methods breakdown
  const paymentMap = new Map<string, { count: number; total: number }>();
  for (const o of validOrders) {
    const key = o.payment_method || "cod";
    const cur = paymentMap.get(key) || { count: 0, total: 0 };
    cur.count += 1;
    cur.total += parseFloat(o.total_price || o.total) || 0;
    paymentMap.set(key, cur);
  }
  const paymentBreakdown = Array.from(paymentMap.entries());

  // Top Governorates
  const govMap = new Map<string, { count: number; total: number }>();
  for (const o of validOrders) {
    const g = o.governorate || "غير محدد";
    const cur = govMap.get(g) || { count: 0, total: 0 };
    cur.count += 1;
    cur.total += parseFloat(o.total_price || o.total) || 0;
    govMap.set(g, cur);
  }
  const topGovernorates = Array.from(govMap.entries()).sort((a, b) => b[1].total - a[1].total);

  // Top ordered products
  const prodMap = new Map<string, { name: string; qty: number; revenue: number }>();
  for (const o of validOrders) {
    for (const item of parseOrderItems(o.items)) {
      const id = String(item.id || item.name);
      const qty = Number(item.qty || item.quantity || 1);
      const rev = Number(item.price || 0) * qty;
      const cur = prodMap.get(id) || { name: item.name || id, qty: 0, revenue: 0 };
      cur.qty += qty;
      cur.revenue += rev;
      prodMap.set(id, cur);
    }
  }
  const topOrderedProducts = Array.from(prodMap.values())
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 6);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-[#161615]">التقارير والإحصائيات</h2>
        <p className="text-xs text-[#6B6963] mt-0.5">
          تقارير مستخلصة مباشرة من قاعدة بيانات الطلبات والمنتجات الفعلية.
        </p>
      </div>

      {/* Top Financial Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className={`${ADMIN_CARD_CLASS} p-5 space-y-1.5`}>
          <span className="text-xs text-[#6B6963]">إجمالي المبيعات (بدون الملغي)</span>
          <div className="text-2xl font-semibold text-[#161615]">{formatPrice(totalRevenue)}</div>
        </div>
        <div className={`${ADMIN_CARD_CLASS} p-5 space-y-1.5`}>
          <span className="text-xs text-[#6B6963]">متوسط قيمة الطلب</span>
          <div className="text-2xl font-semibold text-[#161615]">{formatPrice(avgOrderValue)}</div>
        </div>
        <div className={`${ADMIN_CARD_CLASS} p-5 space-y-1.5`}>
          <span className="text-xs text-[#6B6963]">القيمة التقديرية للمخزون الحالي</span>
          <div className="text-2xl font-semibold text-[#161615]">{formatPrice(inventoryValue)}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Orders by Status */}
        <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
          <h3 className="text-sm font-semibold text-[#161615] border-b border-[#E7E5DF] pb-3">
            الطلبات حسب الحالة
          </h3>
          <div className="space-y-3">
            {statusBreakdown.map((row) => {
              const pct = orders.length > 0 ? Math.round((row.count / orders.length) * 100) : 0;
              return (
                <div key={row.status} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span
                      className={`px-2.5 py-0.5 rounded-full border font-medium ${getOrderStatusBadgeClass(
                        row.status
                      )}`}
                    >
                      {row.status}
                    </span>
                    <span className="text-[#161615] font-medium">
                      {row.count} طلب · {formatPrice(row.total)}
                    </span>
                  </div>
                  <div className="w-full h-1.5 bg-[#F5F4F0] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#161615] rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Payment Methods & Governorates */}
        <div className="space-y-6">
          <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
            <h3 className="text-sm font-semibold text-[#161615] border-b border-[#E7E5DF] pb-3">
              المبيعات حسب طريقة الدفع
            </h3>
            {paymentBreakdown.length === 0 ? (
              <p className="text-xs text-[#6B6963]">لا توجد بيانات طلبات كافية بعد.</p>
            ) : (
              <div className="space-y-3">
                {paymentBreakdown.map(([method, stats]) => (
                  <div key={method} className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#161615]">
                      {getPaymentMethodLabel(method)}
                    </span>
                    <span className="text-[#6B6963]">
                      {stats.count} طلب ·{" "}
                      <strong className="text-[#161615]">{formatPrice(stats.total)}</strong>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className={`${ADMIN_CARD_CLASS} p-5 space-y-4`}>
            <h3 className="text-sm font-semibold text-[#161615] border-b border-[#E7E5DF] pb-3">
              التوزيع الجغرافي للمبيعات
            </h3>
            {topGovernorates.length === 0 ? (
              <p className="text-xs text-[#6B6963]">لا توجد بيانات شحن بعد.</p>
            ) : (
              <div className="space-y-2.5">
                {topGovernorates.slice(0, 5).map(([gov, stats]) => (
                  <div key={gov} className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#161615]">{gov}</span>
                    <span className="text-[#6B6963]">
                      {stats.count} طلب ·{" "}
                      <strong className="text-[#161615]">{formatPrice(stats.total)}</strong>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Top Ordered Products */}
      <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
        <div className="px-5 py-4 border-b border-[#E7E5DF]">
          <h3 className="text-sm font-semibold text-[#161615]">القطع الأكثر طلباً في الطلبات المسجلة</h3>
        </div>
        {topOrderedProducts.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#6B6963]">
            لم يتم تسجيل مبيعات منتجات بعد.
          </div>
        ) : (
          <table className="w-full text-right text-xs">
            <thead>
              <tr className="border-b border-[#E7E5DF] bg-[#F5F4F0]/60 text-[#6B6963]">
                <th className="py-3 px-4 font-medium">المنتج</th>
                <th className="py-3 px-4 font-medium">الكمية المطلوبة</th>
                <th className="py-3 px-4 font-medium">إجمالي المبيعات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7E5DF]">
              {topOrderedProducts.map((item) => (
                <tr key={item.name} className="hover:bg-[#F5F4F0]/40">
                  <td className="py-3 px-4 font-medium text-[#161615]">{item.name}</td>
                  <td className="py-3 px-4 text-[#6B6963]">{item.qty} قطعة</td>
                  <td className="py-3 px-4 font-semibold text-[#161615]">
                    {formatPrice(item.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
