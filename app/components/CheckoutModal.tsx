"use client";

import { useState } from "react";
import { X, Check, Copy, ShieldCheck, Banknote, Smartphone, Zap } from "lucide-react";
import { useCart } from "../context/CartContext";
import { Button } from "@/components/ui/button";
import { WhatsAppIcon } from "./icons/SocialIcons";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAnimatedPresence, useOverlayBehavior } from "./MotionPrimitives";

export default function CheckoutModal() {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    directBuyItem,
    setDirectBuyItem,
    checkoutItems,
    totalCheckoutCount,
    checkoutSubtotal,
    isCheckoutFreeShipping,
    checkoutShippingFee,
    checkoutTotal,
    customerName,
    setCustomerName,
    customerPhone,
    setCustomerPhone,
    activePhoneCountries,
    selectedPhoneCountry,
    setSelectedPhoneCountry,
    selectedGov,
    setSelectedGov,
    customerAddress,
    setCustomerAddress,
    paymentMethod,
    setPaymentMethod,
    formErrors,
    submittingOrder,
    orderCompleted,
    setOrderCompleted,
    handleOrderSubmit,
    activeGovernorates,
    settings,
    formatPrice,
  } = useCart();

  const [copiedHandle, setCopiedHandle] = useState<string | null>(null);

  function closeModal() {
    setIsCheckoutOpen(false);
    setDirectBuyItem(null);
    setOrderCompleted(null);
  }

  const { shouldRender, isShown } = useAnimatedPresence(isCheckoutOpen, 240);
  useOverlayBehavior(isCheckoutOpen, closeModal);

  function copyToClipboard(text: string, label: string) {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(text);
      setCopiedHandle(label);
      setTimeout(() => setCopiedHandle(null), 2500);
    }
  }

  if (!shouldRender) return null;

  const hasCod = settings?.payment_cod_enabled ?? true;
  const hasVodafone = settings?.payment_vodafone_cash_enabled ?? true;
  const hasInstapay = settings?.payment_instapay_enabled ?? true;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-hidden"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`fixed inset-0 bg-black/55 backdrop-blur-[2px] transition-opacity duration-240 ease-out ${
          isShown ? "opacity-100" : "opacity-0"
        }`}
        onClick={closeModal}
      />

      <div
        className={`relative z-10 w-full max-w-xl max-h-[85vh] flex flex-col bg-white rounded-md shadow-2xl border border-[#E7E5DF] overflow-hidden transition-all duration-240 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          isShown ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-[0.97] translate-y-2"
        }`}
      >
        <div className="flex items-start justify-between px-5 py-4 border-b border-[#E7E5DF] bg-[#F5F4F0]/60 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-base sm:text-lg text-[#161615]">
                إتمام الطلب
              </h3>
              {directBuyItem && (
                <span className="px-2 py-0.5 rounded-sm bg-[#161615] text-white text-[10px] font-medium">
                  طلب مباشر
                </span>
              )}
            </div>
            <p className="text-xs text-[#6B6963] mt-0.5">
              أدخل بيانات التوصيل وسيتم إنشاء كود مرجعي للطلب مع حق المعاينة قبل الدفع
            </p>
          </div>
          <button
            className="flex items-center justify-center w-9 h-9 rounded-md hover:bg-[#E7E5DF]/60 active:scale-90 text-[#161615] transition-all duration-150 shrink-0 cursor-pointer"
            type="button"
            onClick={closeModal}
            aria-label="إغلاق"
          >
            <X className="w-4 h-4 stroke-[1.7]" />
          </button>
        </div>

        {orderCompleted ? (
          <div className="p-6 sm:p-8 text-center space-y-5 overflow-y-auto animate-fade-scale">
            <div className="w-12 h-12 rounded-full bg-[#161615] text-white flex items-center justify-center mx-auto animate-heart-pop">
              <Check className="w-6 h-6" />
            </div>

            <div className="space-y-1">
              <h3 className="font-semibold text-lg text-[#161615]">تم تسجيل طلبك بنجاح</h3>
              <p className="text-xs text-[#6B6963]">
                يمكنك متابعة تفاصيل الطلب مباشرة عبر واتساب باستخدام الكود المرجعي.
              </p>
            </div>

            <div className="bg-[#F5F4F0] border border-[#E7E5DF] rounded-md p-4">
              <span className="text-xs text-[#6B6963]">رقم مرجع الطلب</span>
              <div className="text-2xl font-semibold text-[#161615] tracking-wider my-1">
                #{orderCompleted.orderRef}
              </div>
              <small className="text-[11px] text-[#6B6963]">
                احتفظ بهذا الكود لتتبع شحنتك ومعاينة الطلب مع المندوب
              </small>
            </div>

            <div className="space-y-2 pt-1">
              <Button
                asChild
                className="w-full bg-[#161615] hover:bg-[#2d2d2b] text-white font-medium h-11 rounded-md text-sm"
              >
                <a
                  href={orderCompleted.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2"
                >
                  <WhatsAppIcon className="w-4 h-4 fill-current shrink-0" />
                  <span>متابعة الطلب عبر واتساب</span>
                </a>
              </Button>

              <Button
                variant="outline"
                className="w-full rounded-md text-xs font-medium border-[#E7E5DF] h-10"
                onClick={closeModal}
              >
                العودة للمتجر
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleOrderSubmit} className="p-5 sm:p-6 space-y-4 overflow-y-auto">
            {directBuyItem && (
              <div className="flex items-center gap-3 p-3 rounded-md bg-[#F5F4F0] border border-[#E7E5DF]">
                <img
                  src={directBuyItem.image || "/img/placeholder.png"}
                  alt={directBuyItem.name}
                  className="w-14 h-14 object-cover bg-white border border-[#E7E5DF] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-xs sm:text-sm text-[#161615] truncate">
                    {directBuyItem.name}
                  </div>
                  {directBuyItem.variant && (
                    <div className="text-[11px] text-[#6B6963] mt-0.5">{directBuyItem.variant}</div>
                  )}
                  <div className="text-xs font-semibold text-[#161615] mt-1">
                    {formatPrice(directBuyItem.price)} × {directBuyItem.qty}
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[#161615]">الاسم بالكامل *</Label>
              <Input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="أحمد محمد علي"
                className={`h-10 rounded-md bg-white border-[#E7E5DF] text-sm transition-colors ${
                  formErrors.name ? "border-[#9E2A2B] ring-1 ring-[#9E2A2B]" : ""
                }`}
              />
              {formErrors.name && (
                <span className="text-[11px] text-[#9E2A2B]">يرجى كتابة الاسم بالكامل</span>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[#161615]">رقم الهاتف *</Label>
              <div className="flex gap-2" dir="ltr">
                {activePhoneCountries.length > 1 ? (
                  <select
                    value={selectedPhoneCountry.id}
                    onChange={(e) => {
                      const found = activePhoneCountries.find((c) => c.id === e.target.value);
                      if (found) setSelectedPhoneCountry(found);
                    }}
                    aria-label="رمز الدولة"
                    className="h-10 px-2.5 rounded-md border border-[#E7E5DF] bg-[#F5F4F0] text-xs font-medium text-[#161615] outline-none cursor-pointer shrink-0"
                  >
                    {activePhoneCountries.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.flag} {c.dial_code} ({c.name})
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="h-10 px-3 rounded-md border border-[#E7E5DF] bg-[#F5F4F0] text-xs font-medium text-[#161615] flex items-center gap-1.5 shrink-0 select-none">
                    <span>{selectedPhoneCountry.flag}</span>
                    <span className="font-mono">{selectedPhoneCountry.dial_code}</span>
                  </div>
                )}
                <Input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder={selectedPhoneCountry.placeholder}
                  dir="ltr"
                  className={`h-10 flex-1 rounded-md bg-white border-[#E7E5DF] text-sm text-left transition-colors ${
                    formErrors.phone ? "border-[#9E2A2B] ring-1 ring-[#9E2A2B]" : ""
                  }`}
                />
              </div>
              {formErrors.phone && (
                <span className="text-[11px] text-[#9E2A2B]">
                  يرجى إدخال رقم هاتف صحيح لدولة {selectedPhoneCountry.name} (مثال:{" "}
                  {selectedPhoneCountry.placeholder})
                </span>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[#161615]">المحافظة *</Label>
              <select
                value={selectedGov.id}
                onChange={(e) => {
                  const g = activeGovernorates.find((gov) => gov.id === e.target.value);
                  if (g) setSelectedGov(g);
                }}
                className="w-full h-10 px-3 rounded-md border border-[#E7E5DF] bg-white text-xs font-medium text-[#161615] outline-none cursor-pointer transition-colors focus:border-[#161615]"
              >
                {activeGovernorates.map((gov) => (
                  <option key={gov.id} value={gov.id}>
                    {gov.name} ({gov.shipping === 0 ? "شحن مجاني" : formatPrice(gov.shipping)} · {gov.days})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-medium text-[#161615]">
                العنوان بالتفصيل (المنطقة، الشارع، رقم العمارة والشقة) *
              </Label>
              <Input
                type="text"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder="التجمع الخامس، شارع التسعين، عمارة 14 الدور 3"
                className={`h-10 rounded-md bg-white border-[#E7E5DF] text-sm transition-colors ${
                  formErrors.addr ? "border-[#9E2A2B] ring-1 ring-[#9E2A2B]" : ""
                }`}
              />
              {formErrors.addr && (
                <span className="text-[11px] text-[#9E2A2B]">
                  يرجى كتابة عنوان التوصيل بالتفصيل
                </span>
              )}
            </div>

            <div className="space-y-2 pt-1">
              <Label className="text-xs font-medium text-[#161615]">طريقة الدفع *</Label>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {hasCod && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("cod")}
                    className={`p-3 rounded-md border text-right transition-all duration-150 active:scale-[0.98] cursor-pointer flex flex-col justify-between ${
                      paymentMethod === "cod"
                        ? "bg-[#161615] border-[#161615] text-white"
                        : "bg-white border-[#E7E5DF] text-[#161615] hover:border-[#161615]"
                    }`}
                  >
                    <Banknote className="w-4 h-4 mb-1.5 stroke-[1.6]" />
                    <span className="font-medium text-xs">الدفع عند الاستلام</span>
                    <span className={`text-[10px] mt-0.5 ${paymentMethod === "cod" ? "text-white/75" : "text-[#6B6963]"}`}>
                      معاينة قبل الدفع
                    </span>
                  </button>
                )}

                {hasVodafone && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("vodafone_cash")}
                    className={`p-3 rounded-md border text-right transition-all duration-150 active:scale-[0.98] cursor-pointer flex flex-col justify-between ${
                      paymentMethod === "vodafone_cash"
                        ? "bg-[#161615] border-[#161615] text-white"
                        : "bg-white border-[#E7E5DF] text-[#161615] hover:border-[#161615]"
                    }`}
                  >
                    <Smartphone className="w-4 h-4 mb-1.5 stroke-[1.6]" />
                    <span className="font-medium text-xs">فودافون كاش</span>
                    <span className={`text-[10px] mt-0.5 ${paymentMethod === "vodafone_cash" ? "text-white/75" : "text-[#6B6963]"}`}>
                      محفظة إلكترونية
                    </span>
                  </button>
                )}

                {hasInstapay && (
                  <button
                    type="button"
                    onClick={() => setPaymentMethod("instapay")}
                    className={`p-3 rounded-md border text-right transition-all duration-150 active:scale-[0.98] cursor-pointer flex flex-col justify-between ${
                      paymentMethod === "instapay"
                        ? "bg-[#161615] border-[#161615] text-white"
                        : "bg-white border-[#E7E5DF] text-[#161615] hover:border-[#161615]"
                    }`}
                  >
                    <Zap className="w-4 h-4 mb-1.5 stroke-[1.6]" />
                    <span className="font-medium text-xs">إنستاباي</span>
                    <span className={`text-[10px] mt-0.5 ${paymentMethod === "instapay" ? "text-white/75" : "text-[#6B6963]"}`}>
                      تحويل لحظي
                    </span>
                  </button>
                )}
              </div>

              {paymentMethod === "cod" && (
                <div className="p-3.5 rounded-md bg-[#F5F4F0] border border-[#E7E5DF] text-xs text-[#161615] space-y-1 animate-fade-scale">
                  <div className="font-medium flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 stroke-[1.6]" />
                    <span>{settings?.payment_cod_title || "الدفع عند الاستلام بعد المعاينة"}</span>
                  </div>
                  <p className="text-[11px] text-[#6B6963] leading-relaxed">
                    {settings?.payment_cod_notes ||
                      "يحق لك فتح الشحنة ومعاينة الخامة والمقاس وتقفيل القطعة قبل دفع أي مبلغ للمندوب."}
                  </p>
                </div>
              )}

              {paymentMethod === "vodafone_cash" && (
                <div className="p-3.5 rounded-md bg-[#F5F4F0] border border-[#E7E5DF] text-xs text-[#161615] space-y-2 animate-fade-scale">
                  <div className="font-medium flex items-center justify-between gap-2">
                    <span>
                      محفظة فودافون كاش:{" "}
                      <strong dir="ltr">{settings?.payment_vodafone_cash_number || "01012345678"}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        copyToClipboard(settings?.payment_vodafone_cash_number || "01012345678", "vodafone")
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#161615] text-white text-[10px] active:scale-95 transition-transform cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedHandle === "vodafone" ? "تم النسخ" : "نسخ"}</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-[#6B6963] leading-relaxed">
                    {settings?.payment_vodafone_cash_instructions ||
                      "قم بتحويل قيمة الطلب إلى محفظة فودافون كاش، وأرسل صورة رسالة التحويل عبر الواتساب لتأكيد الشحن."}
                  </p>
                  {settings?.payment_vodafone_cash_qr && (
                    <div className="pt-1 flex items-center gap-3">
                      <img
                        src={settings.payment_vodafone_cash_qr}
                        alt="Vodafone Cash QR"
                        className="w-16 h-16 rounded bg-white p-1 border border-[#E7E5DF] object-contain"
                      />
                      <span className="text-[10px] text-[#6B6963]">
                        امسح الكود عبر تطبيق أنا فودافون
                      </span>
                    </div>
                  )}
                </div>
              )}

              {paymentMethod === "instapay" && (
                <div className="p-3.5 rounded-md bg-[#F5F4F0] border border-[#E7E5DF] text-xs text-[#161615] space-y-2 animate-fade-scale">
                  <div className="font-medium flex items-center justify-between gap-2">
                    <span>
                      معرف InstaPay IPA:{" "}
                      <strong dir="ltr">{settings?.payment_instapay_handle || "outfitstore@instapay"}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        copyToClipboard(
                          settings?.payment_instapay_handle || "outfitstore@instapay",
                          "instapay"
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-[#161615] text-white text-[10px] active:scale-95 transition-transform cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedHandle === "instapay" ? "تم النسخ" : "نسخ"}</span>
                    </button>
                  </div>
                  <p className="text-[11px] text-[#6B6963] leading-relaxed">
                    {settings?.payment_instapay_instructions ||
                      "قم بالتحويل عبر تطبيق إنستاباي إلى المعرف (IPA) الموضح أعلاه، واحتفظ بإيصال العملية."}
                  </p>
                  {settings?.payment_instapay_qr && (
                    <div className="pt-1 flex items-center gap-3">
                      <img
                        src={settings.payment_instapay_qr}
                        alt="InstaPay QR"
                        className="w-16 h-16 rounded bg-white p-1 border border-[#E7E5DF] object-contain"
                      />
                      <span className="text-[10px] text-[#6B6963]">
                        امسح الكود عبر تطبيق إنستاباي
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-3.5 rounded-md bg-[#F5F4F0] space-y-1.5 text-xs text-[#6B6963]">
              <div className="flex justify-between">
                <span>{directBuyItem ? "سعر القطعة" : `القطع (${totalCheckoutCount})`}</span>
                <span className="font-medium text-[#161615]">{formatPrice(checkoutSubtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>الشحن ({selectedGov.name})</span>
                <span className="font-medium text-[#161615]">
                  {isCheckoutFreeShipping ? "مجاني" : formatPrice(checkoutShippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[#161615] pt-2 border-t border-[#E7E5DF]">
                <span>الإجمالي</span>
                <span>{formatPrice(checkoutTotal)}</span>
              </div>
            </div>

            <Button
              type="submit"
              disabled={submittingOrder}
              className="w-full bg-[#161615] hover:bg-[#2d2d2b] active:scale-[0.985] text-white font-medium h-11 rounded-md text-sm cursor-pointer transition-all duration-150"
            >
              {submittingOrder
                ? "جاري تأكيد الطلب..."
                : `تأكيد الطلب (${formatPrice(checkoutTotal)})`}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
