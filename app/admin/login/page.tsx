"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShoppingBag, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useCart } from "../../context/CartContext";

export default function AdminLoginPage() {
  const router = useRouter();
  const { checkAdminAuth, settings } = useCart();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const storeName = settings?.store_name || "OUTFIT STORE";

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data: any = await res.json();
      if (data.success) {
        if (typeof window !== "undefined") {
          localStorage.setItem("outfit_admin_hint", "true");
        }
        await checkAdminAuth();
        router.push("/admin");
      } else {
        setError(data.error || "بيانات الدخول غير صحيحة");
      }
    } catch {
      setError("حدث خطأ أثناء الاتصال بالسيرفر");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen bg-[#F5F4F0] text-[#161615] flex items-center justify-center p-4"
      dir="rtl"
    >
      <div className="w-full max-w-md bg-white border border-[#E7E5DF] rounded-md shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B6963] hover:text-[#161615] transition-colors"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            <span>العودة للمتجر</span>
          </Link>
        </div>

        <div className="text-center space-y-2">
          <div className="w-11 h-11 mx-auto rounded-md bg-[#F5F4F0] border border-[#E7E5DF] text-[#161615] flex items-center justify-center">
            <ShoppingBag className="w-5 h-5 stroke-[1.6]" />
          </div>
          <h1 className="text-xl font-semibold text-[#161615]">
            لوحة تحكم {storeName}
          </h1>
          <p className="text-xs text-[#6B6963]">
            تسجيل دخول الإدارة لإدارة المنتجات والمقاسات والطلبات
          </p>
        </div>

        {error && (
          <div className="p-3 rounded-md bg-[#9E2A2B]/10 border border-[#9E2A2B]/30 text-[#9E2A2B] text-xs text-center font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-[#161615]">اسم المستخدم</Label>
            <Input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="h-10 rounded-md bg-white border-[#E7E5DF] text-[#161615] text-sm focus:border-[#161615]"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-[#161615]">كلمة المرور</Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="h-10 rounded-md bg-white border-[#E7E5DF] text-[#161615] text-sm focus:border-[#161615]"
            />
          </div>

          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-[#161615] hover:bg-[#2d2d2b] text-white font-medium h-11 rounded-md text-sm cursor-pointer"
          >
            {loading ? "جاري التحقق..." : "تسجيل الدخول"}
          </Button>
        </form>
      </div>
    </div>
  );
}
