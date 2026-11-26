"use client";

export default function MarqueeTicker() {
  const items = [
    { text: "خامات قطنية وفاخرة مختارة بعناية 100%", icon: "✨" },
    { text: "معاينة الخامة والمقاس وتقفيل القطعة قبل الدفع", icon: "🔍" },
    { text: "استبدال واسترجاع مرن خلال 14 يوماً بدون تعقيد", icon: "🔄" },
    { text: "شحن سريع لكافة محافظات مصر خلال 24-48 ساعة", icon: "⚡" },
    { text: "الدفع عند الاستلام كاش أو إنستاباي ومحافظ إلكترونية", icon: "💵" },
    { text: "تشكيلات متجددة من الملابس والأحذية والشنط والإكسسوارات", icon: "🛍️" },
  ];

  return (
    <div
      className="bg-[#141c18] border-y border-white/10 py-3 overflow-hidden text-neutral-300 text-xs sm:text-sm select-none group"
      dir="ltr"
      aria-label="شريط المميزات والضمانات"
    >
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused]">
        {/* Track 1 */}
        <div className="flex items-center shrink-0" dir="rtl">
          {items.map((it, idx) => (
            <div key={`t1-${idx}`} className="flex items-center gap-2 mx-6 whitespace-nowrap">
              <span className="text-base">{it.icon}</span>
              <span className="font-extrabold text-white">{it.text}</span>
              <span className="text-lime-400 font-black mr-4">•</span>
            </div>
          ))}
        </div>

        {/* Track 2 */}
        <div className="flex items-center shrink-0" dir="rtl">
          {items.map((it, idx) => (
            <div key={`t2-${idx}`} className="flex items-center gap-2 mx-6 whitespace-nowrap">
              <span className="text-base">{it.icon}</span>
              <span className="font-extrabold text-white">{it.text}</span>
              <span className="text-lime-400 font-black mr-4">•</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
