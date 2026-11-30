"use client";

import Link from "next/link";
import { ShieldCheck, RefreshCw, Sparkles, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "../context/CartContext";
import ScrollReveal from "../components/ScrollReveal";

export default function WhyUsPage() {
  const { settings } = useCart();
  const storeName = settings?.store_name || "OUTFIT STORE";

  const pillars = [
    {
      icon: ShieldCheck,
      title: "المعاينة قبل الدفع",
      desc: "يحق لك فتح الشحنة ومعاينة الخامة واللون والمقاس وجودة التقفيل أمام المندوب قبل دفع أي مبلغ.",
    },
    {
      icon: RefreshCw,
      title: "استبدال واسترجاع خلال 14 يوماً",
      desc: "في حال لم يكن المقاس مناسباً أو رغبت في التبديل، نوفر خدمة استبدال سريعة ومباشرة بدون تعقيد.",
    },
    {
      icon: Sparkles,
      title: "خامات مختارة بعناية",
      desc: "نركز على الأقمشة الطبيعية كالقطن المصري والكتان والجلد الطبيعي لتقديم قطع مريحة تدوم طويلاً.",
    },
    {
      icon: Truck,
      title: "شحن سريع وتغليف مرتب",
      desc: "يصل طلبك في تغليف يحافظ على الملابس والأحذية والحقائب بحالتها، خلال 24 إلى 48 ساعة في أغلب المحافظات.",
    },
  ];

  return (
    <div className="bg-white text-[#161615] pb-20">
      <section className="bg-[#F5F4F0] border-b border-[#E7E5DF] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="text-xs font-medium text-[#6B6963] block">معايير الجودة</span>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#161615]">
            لماذا {storeName}؟
          </h1>
          <p className="text-xs sm:text-sm text-[#6B6963] max-w-2xl leading-relaxed">
            تجربة تسوق أزياء واضحة ومريحة تبدأ من اختيار الخامة والمقاس وتنتهي بالمعاينة الكاملة عند الاستلام.
          </p>
        </div>
      </section>

      <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="p-7 rounded-md bg-white border border-[#E7E5DF] hover:border-[#161615]/40 transition-colors duration-200 space-y-3"
              >
                <Icon className="w-5 h-5 text-[#161615] stroke-[1.6]" />
                <h3 className="font-semibold text-base text-[#161615]">{item.title}</h3>
                <p className="text-xs sm:text-sm text-[#6B6963] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="pt-2">
          <Button
            asChild
            className="bg-[#161615] hover:bg-[#2d2d2b] active:scale-[0.985] text-white font-medium h-11 px-7 rounded-md text-sm transition-all duration-150"
          >
            <Link href="/shop">تصفح الكولكشن</Link>
          </Button>
        </div>
      </ScrollReveal>
    </div>
  );
}
