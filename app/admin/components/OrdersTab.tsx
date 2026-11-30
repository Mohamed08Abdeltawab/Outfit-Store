"use client";

import { useState, useMemo } from "react";
import { Search, Eye, X, ShoppingBag } from "lucide-react";
import { WhatsAppIcon } from "@/app/components/icons/SocialIcons";
import { useAnimatedPresence, useOverlayBehavior } from "@/app/components/MotionPrimitives";
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  ORDER_STATUSES,
  getOrderStatusBadgeClass,
  getPaymentMethodLabel,
  parseOrderItems,
} from "./AdminTypes";

interface OrdersTabProps {
  orders: any[];
  storeName: string;
  formatPrice: (amount: number | string | undefined | null) => string;
  onUpdateStatus: (orderRef: string, newStatus: string) => Promise<void>;
}

export default function OrdersTab({
  orders,
  storeName,
  formatPrice,
  onUpdateStatus,
}: OrdersTabProps) {
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [search, setSearch] = useState<string>("");
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);

  const detailPresence = useAnimatedPresence(Boolean(selectedOrder), 220);
  useOverlayBehavior(Boolean(selectedOrder), () => setSelectedOrder(null));

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && (o.status || "قيد المراجعة") !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const refCode = String(o.order_ref || o.id || "").toLowerCase();
      return (
        refCode.includes(q) ||
        String(o.customer_name || "").toLowerCase().includes(q) ||
        String(o.customer_phone || "").toLowerCase().includes(q) ||
        String(o.governorate || "").toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, search]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: orders.length };
    for (const st of ORDER_STATUSES) counts[st] = 0;
    for (const o of orders) {
      const st = o.status || "قيد المراجعة";
      counts[st] = (counts[st] || 0) + 1;
    }
    return counts;
  }, [orders]);

  const buildWaUrl = (order: any) => {
    const refCode = order.order_ref || order.order_reference || order.id;
    const cleanPhone = (order.customer_phone || "").replace(/\D/g, "");
    const intlPhone = cleanPhone.startsWith("0") ? `2${cleanPhone}` : cleanPhone;
    return `https://wa.me/${intlPhone}?text=${encodeURIComponent(
      `مرحباً ${order.customer_name}، نتواصل معك بخصوص طلبك رقم #${refCode} من متجر ${storeName}.`
    )}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#161615]">إدارة الطلبات ({orders.length})</h2>
          <p className="text-xs text-[#6B6963] mt-0.5">
            متابعة الطلبات الواردة، تحديث حالة الشحن، ومعاينة تفاصيل المقاسات والألوان لكل طلب.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث برقم الطلب، الاسم، الهاتف..."
            className={`${ADMIN_INPUT_CLASS} pr-9 text-xs`}
          />
          <Search className="w-4 h-4 text-[#6B6963] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setStatusFilter("all")}
          className={`h-9 px-3.5 rounded-md text-xs font-medium shrink-0 border transition-colors cursor-pointer ${
            statusFilter === "all"
              ? "bg-[#161615] border-[#161615] text-white"
              : "bg-white border-[#E7E5DF] text-[#161615] hover:border-[#161615]"
          }`}
        >
          الكل ({statusCounts.all})
        </button>
        {ORDER_STATUSES.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            className={`h-9 px-3.5 rounded-md text-xs font-medium shrink-0 border transition-colors cursor-pointer ${
              statusFilter === st
                ? "bg-[#161615] border-[#161615] text-white"
                : "bg-white border-[#E7E5DF] text-[#161615] hover:border-[#161615]"
            }`}
          >
            {st} ({statusCounts[st] || 0})
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className={`${ADMIN_CARD_CLASS} p-12 text-center space-y-2`}>
          <ShoppingBag className="w-8 h-8 text-[#6B6963] stroke-[1.4] mx-auto" />
          <div className="text-sm font-semibold text-[#161615]">لا توجد طلبات مطابقة</div>
          <p className="text-xs text-[#6B6963]">جرّب تغيير فلتر الحالة أو كلمة البحث.</p>
        </div>
      ) : (
        <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-[#E7E5DF] bg-[#F5F4F0]/60 text-[#6B6963]">
                  <th className="py-3.5 px-4 font-medium">رقم الطلب</th>
                  <th className="py-3.5 px-4 font-medium">العميل</th>
                  <th className="py-3.5 px-4 font-medium">المحافظة</th>
                  <th className="py-3.5 px-4 font-medium">القطع</th>
                  <th className="py-3.5 px-4 font-medium">الدفع</th>
                  <th className="py-3.5 px-4 font-medium">الإجمالي</th>
                  <th className="py-3.5 px-4 font-medium">الحالة</th>
                  <th className="py-3.5 px-4 font-medium">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5DF]">
                {filtered.map((order: any) => {
                  const refCode = order.order_ref || order.order_reference || order.id;
                  const items = parseOrderItems(order.items);
                  const qtySum = items.reduce(
                    (sum, it) => sum + Number(it.qty || it.quantity || 1),
                    0
                  );

                  return (
                    <tr key={order.id} className="hover:bg-[#F5F4F0]/40 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-semibold text-[#161615]">
                        #{refCode}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-[#161615]">{order.customer_name}</div>
                        <div className="text-[11px] text-[#6B6963] font-mono" dir="ltr">
                          {order.customer_phone}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#161615]">
                        {order.governorate || "—"}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-[#161615]">{qtySum} قطعة</div>
                        <div className="text-[11px] text-[#6B6963] truncate max-w-[180px]">
                          {items.map((it: any) => it.name).join("، ")}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#6B6963]">
                        {getPaymentMethodLabel(order.payment_method)}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#161615]">
                        {formatPrice(parseFloat(order.total_price || order.total) || 0)}
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={order.status || "قيد المراجعة"}
                          onChange={(e) => onUpdateStatus(refCode, e.target.value)}
                          className={`text-[11px] font-medium px-2.5 py-1 rounded-md border outline-none cursor-pointer ${getOrderStatusBadgeClass(
                            order.status
                          )}`}
                        >
                          {ORDER_STATUSES.map((st) => (
                            <option key={st} value={st} className="bg-white text-[#161615]">
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(order)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-[#E7E5DF] hover:border-[#161615] text-[#161615] font-medium transition-colors cursor-pointer"
                            title="عرض التفاصيل"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>التفاصيل</span>
                          </button>

                          <a
                            href={buildWaUrl(order)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center w-8 h-8 rounded-md border border-[#E7E5DF] hover:border-[#161615] text-[#161615] transition-colors"
                            title="محادثة واتساب"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
                          </a>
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

      {/* Order Details Modal */}
      {detailPresence.shouldRender && selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true">
          <div
            className={`fixed inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity duration-220 ${
              detailPresence.isShown ? "opacity-100" : "opacity-0"
            }`}
            onClick={() => setSelectedOrder(null)}
          />
          <div
            className={`relative z-10 w-full max-w-2xl bg-white rounded-md border border-[#E7E5DF] shadow-2xl overflow-hidden my-auto transition-all duration-220 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              detailPresence.isShown
                ? "opacity-100 scale-100 translate-y-0"
                : "opacity-0 scale-[0.97] translate-y-2"
            }`}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#E7E5DF] bg-[#F5F4F0]/60">
              <div className="flex items-center gap-3">
                <span className="font-mono font-semibold text-sm text-[#161615]">
                  #{selectedOrder.order_ref || selectedOrder.id}
                </span>
                <span
                  className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${getOrderStatusBadgeClass(
                    selectedOrder.status
                  )}`}
                >
                  {selectedOrder.status || "قيد المراجعة"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-md hover:bg-[#E7E5DF]/70 flex items-center justify-center cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Customer & Shipping Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-md bg-[#F5F4F0] border border-[#E7E5DF] text-xs">
                <div className="space-y-1">
                  <div className="text-[#6B6963]">بيانات العميل</div>
                  <div className="font-semibold text-[#161615]">{selectedOrder.customer_name}</div>
                  <div className="font-mono text-[#161615]" dir="ltr">
                    {selectedOrder.customer_phone}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-[#6B6963]">عنوان التوصيل</div>
                  <div className="font-semibold text-[#161615]">{selectedOrder.governorate}</div>
                  <div className="text-[#161615] leading-relaxed">{selectedOrder.address}</div>
                </div>
              </div>

              {/* Order Items */}
              <div className="space-y-2.5">
                <div className="text-xs font-semibold text-[#161615]">القطع المطلوبة</div>
                <div className="divide-y divide-[#E7E5DF] border border-[#E7E5DF] rounded-md">
                  {parseOrderItems(selectedOrder.items).map((item: any, idx: number) => (
                    <div key={idx} className="p-3 flex items-center gap-3">
                      <img
                        src={item.image || "/img/placeholder.png"}
                        alt={item.name}
                        className="w-12 h-12 bg-[#F3F2EE] object-cover rounded-xs shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium text-[#161615] truncate">
                          {item.name}
                        </div>
                        {(item.variant || item.size || item.color) && (
                          <div className="text-[11px] text-[#6B6963] mt-0.5">
                            {item.variant ||
                              [
                                item.size ? `المقاس: ${item.size}` : null,
                                item.color ? `اللون: ${item.color}` : null,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                          </div>
                        )}
                      </div>
                      <div className="text-xs text-left shrink-0">
                        <div className="text-[#6B6963]">
                          {item.qty || item.quantity || 1} × {formatPrice(item.price)}
                        </div>
                        <div className="font-semibold text-[#161615]">
                          {formatPrice((item.qty || item.quantity || 1) * Number(item.price || 0))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Totals & Status Control */}
              <div className="p-4 rounded-md bg-[#F5F4F0] border border-[#E7E5DF] space-y-2 text-xs">
                <div className="flex justify-between text-[#6B6963]">
                  <span>طريقة الدفع</span>
                  <span className="font-medium text-[#161615]">
                    {getPaymentMethodLabel(selectedOrder.payment_method)}
                  </span>
                </div>
                <div className="flex justify-between text-[#6B6963]">
                  <span>المجموع الفرعي</span>
                  <span className="font-medium text-[#161615]">
                    {formatPrice(selectedOrder.subtotal || 0)}
                  </span>
                </div>
                <div className="flex justify-between text-[#6B6963]">
                  <span>الشحن</span>
                  <span className="font-medium text-[#161615]">
                    {Number(selectedOrder.shipping) === 0
                      ? "مجاني"
                      : formatPrice(selectedOrder.shipping || 0)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-semibold text-[#161615] pt-2 border-t border-[#E7E5DF]">
                  <span>الإجمالي</span>
                  <span>
                    {formatPrice(parseFloat(selectedOrder.total_price || selectedOrder.total) || 0)}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <a
                  href={buildWaUrl(selectedOrder)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 px-4 rounded-md bg-[#161615] hover:bg-[#2d2d2b] text-white text-xs font-medium inline-flex items-center gap-2 transition-colors"
                >
                  <WhatsAppIcon className="w-4 h-4 fill-current" />
                  <span>مراسلة العميل عبر واتساب</span>
                </a>

                <select
                  value={selectedOrder.status || "قيد المراجعة"}
                  onChange={async (e) => {
                    const next = e.target.value;
                    await onUpdateStatus(selectedOrder.order_ref || selectedOrder.id, next);
                    setSelectedOrder({ ...selectedOrder, status: next });
                  }}
                  className="h-10 px-3 rounded-md border border-[#E7E5DF] bg-white text-xs font-medium text-[#161615] cursor-pointer"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
