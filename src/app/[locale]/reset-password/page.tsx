"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale } from "next-intl";
import { Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";

const TXT = {
  en: {
    eyebrow: "Account Security",
    title: "Set New Password",
    lead: "Enter a new password for your kbchrono client account.",
    newPass: "New password (min. 6 characters)",
    confirmPass: "Confirm new password",
    submit: "Update Password",
    wait: "Updating…",
    mismatch: "Passwords do not match.",
    noSession:
      "This password reset link is invalid or has expired. Please request a new reset link.",
    requestNew: "Request new reset link",
    success: "Your password has been updated. Redirecting to your account…",
    goAccount: "Go to My Account",
  },
  tr: {
    eyebrow: "Hesap Güvenliği",
    title: "Yeni Şifre Belirle",
    lead: "kbchrono müşteri hesabınız için yeni şifrenizi girin.",
    newPass: "Yeni şifre (en az 6 karakter)",
    confirmPass: "Yeni şifre (tekrar)",
    submit: "Şifreyi Güncelle",
    wait: "Güncelleniyor…",
    mismatch: "Şifreler eşleşmiyor.",
    noSession:
      "Bu şifre sıfırlama bağlantısı geçersiz veya süresi dolmuş. Lütfen yeni bir bağlantı isteyin.",
    requestNew: "Yeni sıfırlama bağlantısı iste",
    success: "Şifreniz güncellendi. Hesabınıza yönlendiriliyorsunuz…",
    goAccount: "Hesabıma Git",
  },
  ar: {
    eyebrow: "أمان الحساب",
    title: "تعيين كلمة مرور جديدة",
    lead: "أدخل كلمة مرور جديدة لحسابك في kbchrono.",
    newPass: "كلمة المرور الجديدة (٦ أحرف على الأقل)",
    confirmPass: "تأكيد كلمة المرور الجديدة",
    submit: "تحديث كلمة المرور",
    wait: "جارٍ التحديث…",
    mismatch: "كلمتا المرور غير متطابقتين.",
    noSession: "رابط إعادة التعيين غير صالح أو منتهي الصلاحية. يرجى طلب رابط جديد.",
    requestNew: "طلب رابط جديد",
    success: "تم تحديث كلمة المرور بنجاح. جارٍ التوجيه إلى حسابك…",
    goAccount: "الذهاب إلى حسابي",
  },
} as const;

export default function ResetPasswordPage() {
  const locale = useLocale() as "en" | "tr" | "ar";
  const t = TXT[locale] || TXT.en;
  const router = useRouter();
  const { user, ready, updatePassword, openAuth } = useAuth();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password !== confirm) {
      setError(t.mismatch);
      return;
    }
    setBusy(true);
    const res = await updatePassword(password);
    setBusy(false);
    if (!res.ok) {
      setError(res.message || "Error");
      return;
    }
    setDone(true);
    setTimeout(() => {
      router.push(`/${locale}/account`);
    }, 1500);
  };

  return (
    <div className="pt-32 pb-28 min-h-screen">
      <div className="mx-auto max-w-md px-5 space-y-8">
        <div className="pb-6 hairline-b space-y-2">
          <p className="small-caps-label" style={{ color: "var(--scene-accent)" }}>
            {t.eyebrow}
          </p>
          <h1 className="headline-display text-3xl sm:text-4xl">{t.title}</h1>
          <p className="text-xs opacity-70 leading-relaxed">{t.lead}</p>
        </div>

        {!ready ? null : done ? (
          <div className="p-8 hairline-all bg-[var(--scene-surface)] space-y-4 text-center">
            <CheckCircle2
              className="h-8 w-8 mx-auto"
              style={{ color: "var(--scene-accent)" }}
              strokeWidth={1.35}
            />
            <p className="text-sm">{t.success}</p>
            <Link
              href={`/${locale}/account`}
              className="inline-flex min-h-[44px] items-center px-6 hairline-all small-caps-label hover:border-[var(--scene-accent)]"
            >
              {t.goAccount}
            </Link>
          </div>
        ) : !user ? (
          <div className="p-8 hairline-all bg-[var(--scene-surface)] space-y-5 text-center">
            <p className="text-sm opacity-80 leading-relaxed">{t.noSession}</p>
            <button
              type="button"
              onClick={() => openAuth("forgot")}
              className="min-h-[48px] px-7 small-caps-label font-medium cursor-pointer"
              style={{
                backgroundColor: "var(--scene-fg)",
                color: "var(--scene-bg)",
              }}
            >
              {t.requestNew}
            </button>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="relative">
              <input
                required
                type={showPass ? "text" : "password"}
                minLength={6}
                placeholder={t.newPass}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                className="w-full h-12 bg-transparent px-4 pe-11 text-sm hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPass((s) => !s)}
                aria-label="Toggle password visibility"
                className="absolute inset-y-0 end-0 flex w-11 items-center justify-center opacity-55 hover:opacity-100 cursor-pointer"
              >
                {showPass ? (
                  <EyeOff className="h-4 w-4" strokeWidth={1.35} />
                ) : (
                  <Eye className="h-4 w-4" strokeWidth={1.35} />
                )}
              </button>
            </div>

            <input
              required
              type={showPass ? "text" : "password"}
              minLength={6}
              placeholder={t.confirmPass}
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              autoComplete="new-password"
              className="w-full h-12 bg-transparent px-4 text-sm hairline-all focus:border-[var(--scene-accent)] focus:outline-none"
            />

            {error && <p className="text-xs text-red-400">{error}</p>}

            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[50px] small-caps-label font-medium hover:opacity-90 disabled:opacity-60 cursor-pointer"
              style={{
                backgroundColor: "var(--scene-fg)",
                color: "var(--scene-bg)",
              }}
            >
              {busy ? t.wait : t.submit}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
