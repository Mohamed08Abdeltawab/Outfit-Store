"use client";

import { Badge } from "@/components/ui/badge";
import ScrollReveal from "./ScrollReveal";

export default function ReviewsSection() {
  const reviews = [
    {
      name: "كريم عبد الرحمن",
      city: "القاهرة الجديدة",
      item: "تيشيرت أوفر سايز قطن 100%",
      stars: 5,
      date: "منذ 3 أيام",
      comment:
        "خامة القطن ممتازة جداً وثقيلة زي البراندات العالمية بالظبط. المندوب انتظرني لما فتحت الأوردر وشفت القماش والمقاس قبل ما أدفع. تجربة ممتازة!",
    },
    {
      name: "سلمى طارق",
      city: "الإسكندرية - سموحة",
      item: "فستان ميدي كتان صيفي",
      stars: 5,
      date: "منذ أسبوع",
      comment:
        "الفستان وصلني تاني يوم في إسكندرية بتغليف شيك جداً، والقماش كتان ناعم ومظبوط على المقاس. خدمة العملاء على الواتساب ساعدوني في اختيار المقاس الصح.",
    },
    {
      name: "محمود حسام",
      city: "الجيزة - الشيخ زايد",
      item: "سنيكرز جلد أبيض كلاسيك",
      stars: 5,
      date: "منذ 5 أيام",
      comment:
        "السنيكرز مريح جداً في المشي والجلد نضيف وتقفيله ممتاز. بدلت المقاس من 42 لـ 43 بسهولة وتجاوب سريع جداً.",
    },
    {
      name: "نورهان السعيد",
      city: "المنصورة - الدقهلية",
      item: "شنطة يد جلد كلاسيكية",
      stars: 5,
      date: "منذ أسبوعين",
      comment:
        "الشنطة شكلها على الحقيقة أشيك من الصور بكتير، التقسيم الداخلي عملي والجلد متين وسعرها ممتاز جداً مقارنة بالمحلات.",
    },
  ];

  return (
    <section className="py-14 sm:py-20 bg-neutral-100/60" id="reviews">
      <ScrollReveal className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <Badge variant="outline" className="mb-2 text-xs font-bold text-emerald-800 border-emerald-300 bg-emerald-50">
              آراء وتجارب حقيقية
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-neutral-900 tracking-tight">
              تقييمات عملائنا في <span className="text-emerald-700">مختلف المحافظات</span>
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 mt-1 max-w-lg">
              أكثر من 18,500 عميل راضٍ استلموا طلباتهم وعاينوها قبل الدفع مع تقييم عام 4.9 / 5.
            </p>
          </div>

          <div className="flex items-center gap-2 text-amber-500 font-black text-base shrink-0">
            <span>★★★★★</span>
            <span className="text-neutral-900 text-sm font-extrabold">4.9 / 5 تقييم ممتاز</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {reviews.map((rev, idx) => (
            <div
              key={idx}
              className="p-5 sm:p-6 rounded-3xl bg-white border border-neutral-200/80 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-amber-500 font-bold tracking-wider">★★★★★</span>
                  <span className="text-[11px] text-neutral-400">{rev.date}</span>
                </div>
                <p className="text-xs text-neutral-700 leading-relaxed">&quot;{rev.comment}&quot;</p>
              </div>

              <div className="pt-3 border-t border-neutral-100">
                <div className="font-extrabold text-xs text-neutral-900">{rev.name}</div>
                <div className="text-[11px] text-neutral-400 flex items-center justify-between mt-0.5">
                  <span>📍 {rev.city}</span>
                  <span className="text-emerald-700 font-bold truncate max-w-[130px]">{rev.item}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </ScrollReveal>
    </section>
  );
}
