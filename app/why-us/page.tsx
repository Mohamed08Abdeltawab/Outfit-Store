"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCart } from "../context/CartContext";

export default function WhyUsPage() {
  const { settings } = useCart();
  const storeName = settings?.store_name || "أوتفيت ستور";

  return (
    <div className="pb-20">
      <section className="bg-gradient-to-b from-[#0d1210] to-[#141c18] text-white py-12 sm:py-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-3 text-center sm:text-right">
          <Badge className="bg-lime-400/20 text-lime-400 border-lime-400/30 text-xs font-bold">
            معايير الجودة والأناقة
          </Badge>
          <h1 className="text-2xl sm:text-4xl font-black text-white">
            لماذا يختار العملاء {storeName}؟
          </h1>
          <p className="text-xs sm:text-sm text-neutral-300 max-w-2xl leading-relaxed">
            نقدم تجربة تسوق أزياء وملابس شفافة تضمن لك راحة البال الكاملة، خامات أصلية فاخرة، ومقاسات دقيقة مطابقة للمواصفات.
          </p>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-7 rounded-3xl bg-white border border-neutral-200 shadow-sm space-y-3">
            <span className="text-3xl">1️⃣</span>
            <h3 className="font-extrabold text-lg text-neutral-900">مبدأ المعاينة قبل الدفع</h3>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              لا نطلب أي مخاطرة. المندوب يصلك حتى باب منزلك ويمنحك الوقت الكافي لفتح الشحنة ومعاينة الخامة واللون والمقاس وجودة التقفيل قبل أن تدفع أي مليم.
            </p>
          </div>

          <div className="p-7 rounded-3xl bg-white border border-neutral-200 shadow-sm space-y-3">
            <span className="text-3xl">2️⃣</span>
            <h3 className="font-extrabold text-lg text-neutral-900">استبدال واسترجاع مرن خلال 14 يوماً</h3>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              في حال لم يكن المقاس مناسباً أو رغبت في تغيير اللون أو الموديل، نوفر خدمة استبدال واسترجاع سريعة ومباشرة بدون أي تعقيدات.
            </p>
          </div>

          <div className="p-7 rounded-3xl bg-white border border-neutral-200 shadow-sm space-y-3">
            <span className="text-3xl">3️⃣</span>
            <h3 className="font-extrabold text-lg text-neutral-900">خامات مختارة وأسعار عادلة</h3>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              نختار كل قطعة من أرقى مصانع القطن المصري والكتان والجلد الطبيعي لنوفر لك جودة تضاهي الماركات العالمية بأسعار تنافسية وعروض مستمرة.
            </p>
          </div>

          <div className="p-7 rounded-3xl bg-white border border-neutral-200 shadow-sm space-y-3">
            <span className="text-3xl">4️⃣</span>
            <h3 className="font-extrabold text-lg text-neutral-900">شحن سريع وتغليف أنيق</h3>
            <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
              يصل طلبك في تغليف مرتب وأنيق يحافظ على الملابس والأحذية والشنط بحالة ممتازة، مع توصيل سريع خلال 24-48 ساعة لجميع المحافظات.
            </p>
          </div>
        </div>

        <div className="text-center pt-6">
          <Button
            asChild
            className="bg-lime-400 hover:bg-lime-500 text-black font-extrabold h-12 px-8 rounded-full shadow-lg shadow-lime-400/20 text-sm"
          >
            <Link href="/shop">ابدأ التسوق واستعرض الكولكشن المتاح الآن ←</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
