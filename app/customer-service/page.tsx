"use client";

import { ShieldCheck, RefreshCw, Truck } from "lucide-react";
import { useCart } from "../context/CartContext";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "../components/icons/SocialIcons";
import ScrollReveal from "../components/ScrollReveal";

export default function CustomerServicePage() {
  const { settings } = useCart();
  const waNumber = settings?.whatsapp_number || "201131350988";
  const storeName = settings?.store_name || "OUTFIT STORE";
  const salesHours = settings?.sales_hours || "يومياً من 10 صباحاً حتى 11 مساءً";

  return (
    <div className="bg-white text-[#161615] pb-20">
      <section className="bg-[#F5F4F0] border-b border-[#E7E5DF] py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3">
          <span className="text-xs font-medium text-[#6B6963] block">خدمة العملاء</span>
          <h1 className="text-2xl sm:text-3xl font-semibold text-[#161615]">
            الاستبدال، المعاينة، والشحن
          </h1>
          <p className="text-xs sm:text-sm text-[#6B6963] max-w-2xl leading-relaxed">
            نساعدك في اختيار المقاس المناسب، متابعة شحنتك، وإتمام أي طلب استبدال أو استرجاع بوضوح.
          </p>
        </div>
      </section>

      <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-md bg-white border border-[#E7E5DF] hover:border-[#161615]/40 transition-colors duration-200 space-y-3">
            <ShieldCheck className="w-5 h-5 text-[#161615] stroke-[1.6]" />
            <h3 className="font-semibold text-base text-[#161615]">المعاينة قبل الدفع</h3>
            <p className="text-xs text-[#6B6963] leading-relaxed">
              يحق للعميل فتح الشحنة بحضور مندوب شركة الشحن، ومعاينة الخامة واللون والمقاس قبل الدفع.
            </p>
          </div>

          <div className="p-6 rounded-md bg-white border border-[#E7E5DF] hover:border-[#161615]/40 transition-colors duration-200 space-y-3">
            <RefreshCw className="w-5 h-5 text-[#161615] stroke-[1.6]" />
            <h3 className="font-semibold text-base text-[#161615]">الاستبدال والاسترجاع</h3>
            <p className="text-xs text-[#6B6963] leading-relaxed">
              يمكنك طلب استبدال المقاس أو استرجاع القطعة خلال 14 يوماً من تاريخ الاستلام بشرط بقائها بحالتها الأصلية مع البطاقة التعريفية.
            </p>
          </div>

          <div className="p-6 rounded-md bg-white border border-[#E7E5DF] hover:border-[#161615]/40 transition-colors duration-200 space-y-3">
            <Truck className="w-5 h-5 text-[#161615] stroke-[1.6]" />
            <h3 className="font-semibold text-base text-[#161615]">مواعيد الشحن</h3>
            <p className="text-xs text-[#6B6963] leading-relaxed">
              تستغرق الطلبات 24–48 ساعة للقاهرة والجيزة والإسكندرية والدلتا، و3–4 أيام لمحافظات الصعيد.
            </p>
          </div>
        </div>

        <div className="p-8 rounded-md bg-[#F5F4F0] border border-[#E7E5DF] flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center sm:text-right">
            <h3 className="text-base sm:text-lg font-semibold text-[#161615]">
              تحتاج مساعدة في اختيار المقاس أو متابعة طلبك؟
            </h3>
            <p className="text-xs text-[#6B6963]">
              فريق خدمة العملاء متواجد {salesHours} عبر واتساب.
            </p>
          </div>
          <Button
            asChild
            className="bg-[#161615] hover:bg-[#2d2d2b] active:scale-[0.985] text-white font-medium h-11 px-6 rounded-md shrink-0 text-xs sm:text-sm transition-all duration-150"
          >
            <a
              href={`https://wa.me/${waNumber}?text=${encodeURIComponent(
                `مرحباً خدمة عملاء ${storeName}، أود الاستفسار بخصوص طلبي`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2"
            >
              <WhatsAppIcon className="w-4 h-4 fill-current shrink-0" />
              <span>تواصل عبر واتساب</span>
            </a>
          </Button>
        </div>
      </ScrollReveal>
    </div>
  );
}
