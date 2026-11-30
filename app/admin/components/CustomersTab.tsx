"use client";

import { useState, useMemo } from "react";
import { Search, Users } from "lucide-react";
import { WhatsAppIcon } from "@/app/components/icons/SocialIcons";
import {
  ADMIN_CARD_CLASS,
  ADMIN_INPUT_CLASS,
  getOrderStatusBadgeClass,
} from "./AdminTypes";

interface CustomersTabProps {
  orders: any[];
  storeName: string;
  formatPrice: (amount: number | string | undefined | null) => string;
}

interface CustomerSummary {
  key: string;
  name: string;
  phone: string;
  governorate: string;
  address: string;
  orderCount: number;
  totalSpent: number;
  lastOrderRef: string;
  lastOrderStatus: string;
  lastOrderDate?: string;
}

export default function CustomersTab({ orders, storeName, formatPrice }: CustomersTabProps) {
  const [search, setSearch] = useState("");

  const customers = useMemo(() => {
    const map = new Map<string, CustomerSummary>();

    for (const order of orders) {
      const phoneRaw = String(order.customer_phone || "").trim();
      const normalizedKey = phoneRaw.replace(/\D/g, "") || order.customer_name || String(order.id);
      const amount = parseFloat(order.total_price || order.total) || 0;
      const isCancelled = order.status === "ملغي";

      const existing = map.get(normalizedKey);
      if (existing) {
        existing.orderCount += 1;
        if (!isCancelled) existing.totalSpent += amount;
      } else {
        map.set(normalizedKey, {
          key: normalizedKey,
          name: order.customer_name || "عميل",
          phone: phoneRaw,
          governorate: order.governorate || "—",
          address: order.address || "",
          orderCount: 1,
          totalSpent: isCancelled ? 0 : amount,
          lastOrderRef: order.order_ref || String(order.id),
          lastOrderStatus: order.status || "قيد المراجعة",
          lastOrderDate: order.created_at,
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.phone.toLowerCase().includes(q) ||
        c.governorate.toLowerCase().includes(q)
    );
  }, [customers, search]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-[#161615]">العملاء ({customers.length})</h2>
          <p className="text-xs text-[#6B6963] mt-0.5">
            سجل العملاء المستخلص تلقائياً من الطلبات الفعلية وإجمالي مشتريات كل عميل.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="بحث بالاسم، الهاتف، المحافظة..."
            className={`${ADMIN_INPUT_CLASS} pr-9 text-xs`}
          />
          <Search className="w-4 h-4 text-[#6B6963] absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className={`${ADMIN_CARD_CLASS} p-12 text-center space-y-2`}>
          <Users className="w-8 h-8 text-[#6B6963] stroke-[1.4] mx-auto" />
          <div className="text-sm font-semibold text-[#161615]">لا يوجد عملاء مطابقون</div>
          <p className="text-xs text-[#6B6963]">
            يتم تسجيل العملاء تلقائياً عند إتمام أي طلب جديد من المتجر.
          </p>
        </div>
      ) : (
        <div className={`${ADMIN_CARD_CLASS} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs">
              <thead>
                <tr className="border-b border-[#E7E5DF] bg-[#F5F4F0]/60 text-[#6B6963]">
                  <th className="py-3.5 px-4 font-medium">العميل</th>
                  <th className="py-3.5 px-4 font-medium">رقم الهاتف</th>
                  <th className="py-3.5 px-4 font-medium">المحافظة / العنوان</th>
                  <th className="py-3.5 px-4 font-medium">عدد الطلبات</th>
                  <th className="py-3.5 px-4 font-medium">إجمالي المشتريات</th>
                  <th className="py-3.5 px-4 font-medium">آخر طلب</th>
                  <th className="py-3.5 px-4 font-medium">تواصل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E5DF]">
                {filtered.map((c) => {
                  const cleanPhone = c.phone.replace(/\D/g, "");
                  const intlPhone = cleanPhone.startsWith("0") ? `2${cleanPhone}` : cleanPhone;
                  const waUrl = `https://wa.me/${intlPhone}?text=${encodeURIComponent(
                    `مرحباً ${c.name}، نتواصل معك من متجر ${storeName}.`
                  )}`;
                  return (
                    <tr key={c.key} className="hover:bg-[#F5F4F0]/40 transition-colors">
                      <td className="py-3.5 px-4 font-semibold text-[#161615]">{c.name}</td>
                      <td className="py-3.5 px-4 font-mono text-[#161615]" dir="ltr">
                        {c.phone || "—"}
                      </td>
                      <td className="py-3.5 px-4 max-w-xs">
                        <div className="font-medium text-[#161615]">{c.governorate}</div>
                        {c.address && (
                          <div className="text-[11px] text-[#6B6963] truncate">{c.address}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 font-medium text-[#161615]">
                        {c.orderCount} طلب
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-[#161615]">
                        {formatPrice(c.totalSpent)}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-mono text-[11px] text-[#6B6963] mb-1">
                          #{c.lastOrderRef}
                        </div>
                        <span
                          className={`inline-block text-[10px] font-medium px-2 py-0.5 rounded-full border ${getOrderStatusBadgeClass(
                            c.lastOrderStatus
                          )}`}
                        >
                          {c.lastOrderStatus}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        {cleanPhone ? (
                          <a
                            href={waUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#E7E5DF] hover:border-[#161615] text-[#161615] font-medium transition-colors"
                          >
                            <WhatsAppIcon className="w-3.5 h-3.5 fill-current" />
                            <span>واتساب</span>
                          </a>
                        ) : (
                          <span className="text-[#6B6963]">—</span>
                        )}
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
  );
}
