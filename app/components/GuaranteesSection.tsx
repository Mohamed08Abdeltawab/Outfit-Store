"use client";

import { Badge } from "@/components/ui/badge";
import ScrollReveal from "./ScrollReveal";
import { useCart } from "../context/CartContext";

export default function GuaranteesSection() {
  const { settings } = useCart();
  const storeName = settings?.store_name || "أوتفيت ستور";

  const guarantees = [
    {
      icon: "🔍",
      title: "معاينة كاملة قبل الدفع",
      desc: "افتح الشحنة وتأكد من الخامة والمقاس واللون وجودة التقفيل أمام المندوب قبل دفع أي جنيه.",
    },
    {
      icon: "🔄",
      title: "استبدال واسترجاع مرن",
      desc: "إمكانية استبدال المقاس أو الموديل أو الاسترجاع بكل سهولة خلال 14 يوماً من تاريخ الاستلام.",
    },
    {
      icon: "⚡",
      title: "شحن سريع لكافة المحافظات",
      desc: "توصيل آمن ومغلف بعناية لجميع محافظات جمهورية مصر العربية خلال 24 إلى 48 ساعة فقط.",
    },
    {
      icon: "✨",
      title: "خامات عالية الجودة 100%",
      desc: "أقمشة مختارة بعناية من القطن المصري والكتان والجلد الطبيعي لتدوم طويلاً وتحافظ على رونقها.",
    },
  ];

  return (
    <section className="py-14 sm:py-20 bg-white border-t border-neutral-100" id="guarantees">
      <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 sm:mb-14 space-y-2">
          <Badge variant="outline" className="text-xs font-bold text-emerald-800 border-emerald-300 bg-emerald-50">
            لماذا يثق بنا آلاف العملاء في مصر؟
          </Badge>
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-neutral-900 tracking-tight">
            معايير الجودة والأناقة في <span className="text-emerald-700">{storeName}</span>
          </h2>
          <p className="text-xs sm:text-sm text-neutral-600">
            تجربة تسوق أزياء مريحة وخالية تماماً من المخاطر. لا تدفع قبل أن تعاين طلبك بنفسك.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {guarantees.map((item, idx) => (
            <div
              key={idx}
              className="p-6 rounded-3xl bg-neutral-50/70 border border-neutral-200 hover:border-lime-400 hover:shadow-xl transition-all duration-300 space-y-3"
            >
              <div className="w-12 h-12 rounded-2xl bg-lime-400/20 text-lime-600 flex items-center justify-center text-2xl shadow-inner">
                {item.icon}
              </div>
              <h3 className="font-extrabold text-base text-neutral-900">{item.title}</h3>
              <p className="text-xs text-neutral-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </ScrollReveal>
    </section>
  );
}
