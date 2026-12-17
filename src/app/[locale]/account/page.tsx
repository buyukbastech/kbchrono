"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useLocale } from "next-intl";
import { LogOut, KeyRound, Package } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useStage } from "@/components/providers/StageProvider";
import { getSupabaseBrowser } from "@/lib/supabaseBrowser";
import { formatPrice } from "@/lib/currency";

interface OrderRow {
  id: string;
  order_no: string;
  status: string;
  subtotal_usd: number;
  currency: string;
  delivery_city: string;
  created_at: string;
  order_items?: Array<{
    id: string;
    product_name: string;
    quantity: number;
    unit_price_usd: number;
    size: string | null;
  }>;
}

const TXT = {
  en: {
    eyebrow: "Private Client",
    title: "My Account",
    guestLead:
      "Sign in or create an account to place orders, manage your details, and track your reservations.",
    signIn: "Sign in",
    createAccount: "Create account",
    forgot: "Forgot password?",
    profile: "Profile Details",
    fullName: "Full name",
    email: "Email address",
    phone: "WhatsApp / Phone",
    save: "Save Changes",
    saved: "Profile updated.",
    saving: "Saving…",
    changePassword: "Change Password",
    signOut: "Sign Out",
    orders: "My Orders",
    noOrders: "You have not placed any orders yet.",
    explore: "Explore Collections",
    statusMap: {
      new: "Received",
      confirmed: "Confirmed",
      preparing: "Preparing",
      shipped: "Shipped",
      delivered: "Delivered",
      cancelled: "Cancelled",
    } as Record<string, string>,
  },
  tr: {
    eyebrow: "Özel Müşteri",
    title: "Hesabım",
    guestLead:
      "Sipariş oluşturmak, bilgilerinizi yönetmek ve siparişlerinizi takip etmek için giriş yapın veya kayıt olun.",
    signIn: "Giriş Yap",
    createAccount: "Kayıt Ol",
    forgot: "Şifremi unuttum",
    profile: "Profil Bilgileri",
    fullName: "Ad Soyad",
    email: "E-posta adresi",
    phone: "WhatsApp / Telefon",
    save: "Bilgileri Kaydet",
    saved: "Profil bilgileriniz güncellendi.",
    saving: "Kaydediliyor…",
    changePassword: "Şifre Değiştir",
    signOut: "Çıkış Yap",
    orders: "Siparişlerim",
    noOrders: "Henüz bir siparişiniz bulunmuyor.",
    explore: "Koleksiyonları Keşfet",
    statusMap: {
      new: "Alındı",
      confirmed: "Onaylandı",
      preparing: "Hazırlanıyor",
      shipped: "Kargoda",
      delivered: "Teslim Edildi",
      cancelled: "İptal Edildi",
    } as Record<string, string>,
  },
  ar: {
    eyebrow: "عميل خاص",
    title: "حسابي",
    guestLead:
      "سجّل الدخول أو أنشئ حساباً لإتمام الطلبات وإدارة بياناتك ومتابعة حجوزاتك.",
    signIn: "تسجيل الدخول",
    createAccount: "إنشاء حساب",
    forgot: "نسيت كلمة المرور؟",
    profile: "بيانات الحساب",
    fullName: "الاسم الكامل",
    email: "البريد الإلكتروني",
    phone: "واتساب / الهاتف",
    save: "حفظ التغييرات",
    saved: "تم تحديث البيانات.",
    saving: "جارٍ الحفظ…",
    changePassword: "تغيير كلمة المرور",
    signOut: "تسجيل الخروج",
    orders: "طلباتي",
    noOrders: "لم تقم بإجراء أي طلبات بعد.",
    explore: "استكشف المجموعات",
    statusMap: {
      new: "تم الاستلام",
      confirmed: "مؤكد",
      preparing: "قيد التجهيز",
      shipped: "تم الشحن",
      delivered: "تم التسليم",
      cancelled: "ملغي",
    } as Record<string, string>,
  },
} as const;

export default function AccountPage() {
  const locale = useLocale() as "en" | "tr" | "ar";
  const t = TXT[locale] || TXT.en;
  const { user, ready, openAuth, signOut, updateProfile } = useAuth();
  const { currency } = useStage();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const [orders, setOrders] = useState<OrderRow[]>([]);

  useEffect(() => {
    if (!user) return;
    setFullName(String(user.user_metadata?.full_name || ""));
    setPhone(String(user.user_metadata?.phone || ""));

    getSupabaseBrowser()
      .from("orders")
      .select("id,order_no,status,subtotal_usd,currency,delivery_city,created_at,order_items(id,product_name,quantity,unit_price_usd,size)")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        if (Array.isArray(data)) setOrders(data as OrderRow[]);
      });
  }, [user]);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg(null);
    const res = await updateProfile(fullName.trim(), phone.trim());
    setSaving(false);
    setSavedMsg(res.ok ? t.saved : res.message || "Error");
  };

  return (
    <div className="pt-32 pb-28 min-h-screen">
      <div className="mx-auto max-w-5xl px-5 lg:px-12 space-y-10">
        <div className="pb-8 hairline-b flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-2">
            <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
              {t.eyebrow}
            </p>
            <h1 className="headline-display">{t.title}</h1>
          </div>

          {user && (
            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={`/${locale}/reset-password`}
                className="inline-flex min-h-[42px] items-center gap-2 px-4 hairline-all small-caps-label hover:border-[var(--scene-accent)] transition-colors"
              >
                <KeyRound className="h-3.5 w-3.5" strokeWidth={1.35} />
                <span>{t.changePassword}</span>
              </Link>
              <button
                type="button"
                onClick={() => signOut()}
                className="inline-flex min-h-[42px] items-center gap-2 px-4 hairline-all small-caps-label opacity-75 hover:opacity-100 hover:border-red-400/60 transition-colors cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" strokeWidth={1.35} />
                <span>{t.signOut}</span>
              </button>
            </div>
          )}
        </div>

        {!ready ? null : !user ? (
          <div className="py-16 px-6 text-center space-y-6 hairline-all bg-[var(--scene-surface)]">
            <p className="text-sm opacity-80 max-w-md mx-auto leading-relaxed">
              {t.guestLead}
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => openAuth("login")}
                className="min-h-[48px] px-8 small-caps-label font-medium cursor-pointer"
                style={{
                  backgroundColor: "var(--scene-fg)",
                  color: "var(--scene-bg)",
                }}
              >
                {t.signIn}
              </button>
              <button
                type="button"
                onClick={() => openAuth("register")}
                className="min-h-[48px] px-8 hairline-all small-caps-label cursor-pointer hover:border-[var(--scene-accent)]"
              >
                {t.createAccount}
              </button>
            </div>
            <button
              type="button"
              onClick={() => openAuth("forgot")}
              className="font-mono text-[10px] tracking-[0.16em] uppercase opacity-65 hover:opacity-100 cursor-pointer"
            >
              {t.forgot}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Left: Profile Form */}
            <form
              onSubmit={onSave}
              className="lg:col-span-5 p-6 sm:p-8 hairline-all bg-[var(--scene-surface)] space-y-4 h-fit"
            >
              <p className="small-caps-label opacity-65">{t.profile}</p>
              <input
                required
                placeholder={t.fullName}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-12 bg-transparent px-4 text-sm hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
              />
              <input
                disabled
                value={user.email || ""}
                className="w-full h-12 bg-transparent px-4 text-sm hairline-all opacity-55 cursor-not-allowed"
              />
              <input
                required
                placeholder={t.phone}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-12 bg-transparent px-4 text-sm hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
              />
              {savedMsg && (
                <p className="text-xs" style={{ color: "var(--scene-accent)" }}>
                  {savedMsg}
                </p>
              )}
              <button
                type="submit"
                disabled={saving}
                className="w-full min-h-[48px] small-caps-label font-medium hover:opacity-90 disabled:opacity-60 cursor-pointer"
                style={{
                  backgroundColor: "var(--scene-fg)",
                  color: "var(--scene-bg)",
                }}
              >
                {saving ? t.saving : t.save}
              </button>
            </form>

            {/* Right: Orders History */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2">
                <Package
                  className="h-4 w-4"
                  style={{ color: "var(--scene-accent)" }}
                  strokeWidth={1.35}
                />
                <p className="small-caps-label opacity-70">
                  {t.orders} ({orders.length})
                </p>
              </div>

              {orders.length === 0 ? (
                <div className="p-10 hairline-all bg-[var(--scene-surface)] text-center space-y-4">
                  <p className="text-sm opacity-70">{t.noOrders}</p>
                  <Link
                    href={`/${locale}/collections`}
                    className="inline-flex min-h-[44px] items-center px-6 hairline-all small-caps-label hover:border-[var(--scene-accent)]"
                  >
                    {t.explore}
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="p-5 sm:p-6 hairline-all bg-[var(--scene-surface)] space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 hairline-b">
                        <div>
                          <p
                            className="font-mono text-xs tracking-[0.14em]"
                            style={{ color: "var(--scene-accent)" }}
                          >
                            {ord.order_no}
                          </p>
                          <p className="text-[11px] opacity-60">
                            {new Date(ord.created_at).toLocaleDateString(locale)} ·{" "}
                            {ord.delivery_city}
                          </p>
                        </div>
                        <div className="text-end">
                          <span className="inline-block px-2.5 py-1 hairline-all font-mono text-[10px] uppercase tracking-[0.14em]">
                            {t.statusMap[ord.status] || ord.status}
                          </span>
                          <p className="font-mono text-sm mt-1 tabular-nums">
                            {formatPrice(ord.subtotal_usd, currency, locale)}
                          </p>
                        </div>
                      </div>

                      {ord.order_items && ord.order_items.length > 0 && (
                        <ul className="space-y-1.5 text-xs opacity-80">
                          {ord.order_items.map((it) => (
                            <li
                              key={it.id}
                              className="flex items-center justify-between gap-3"
                            >
                              <span className="truncate">
                                {it.product_name}
                                {it.size ? ` (${it.size})` : ""} × {it.quantity}
                              </span>
                              <span className="font-mono tabular-nums opacity-75">
                                {formatPrice(
                                  (it.unit_price_usd || 0) * it.quantity,
                                  currency,
                                  locale
                                )}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
