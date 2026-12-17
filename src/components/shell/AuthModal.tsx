"use client";

import { useEffect, useState } from "react";
import { X, Eye, EyeOff } from "lucide-react";
import { useLocale } from "next-intl";
import { useAuth } from "@/components/providers/AuthProvider";

const TXT = {
  en: {
    loginTitle: "Sign in to your account",
    registerTitle: "Create your account",
    forgotTitle: "Reset your password",
    leadLogin: "Sign in to place orders and track your private reservations.",
    leadRegister: "Create a client account to complete orders with our concierge.",
    leadForgot: "Enter your account email and we will send you a password reset link.",
    name: "Full name",
    email: "Email address",
    phone: "WhatsApp / Phone",
    password: "Password (min. 6 characters)",
    login: "Sign in",
    register: "Create account",
    sendReset: "Send reset link",
    forgotLink: "Forgot password?",
    toRegister: "No account yet? Create one",
    toLogin: "Already have an account? Sign in",
    backToLogin: "Back to sign in",
    confirm:
      "Account created. Please confirm the link we emailed you, then sign in.",
    resetSent:
      "Password reset link sent. Please check your inbox (and spam folder).",
    invalidCreds: "Invalid email or password. Please check and try again.",
    emailNotConfirmed: "Please confirm your email address before signing in.",
    alreadyRegistered: "An account with this email already exists. Please sign in.",
    wait: "Please wait…",
  },
  tr: {
    loginTitle: "Hesabınıza giriş yapın",
    registerTitle: "Hesabınızı oluşturun",
    forgotTitle: "Şifrenizi sıfırlayın",
    leadLogin: "Sipariş oluşturmak ve siparişlerinizi takip etmek için giriş yapın.",
    leadRegister: "Danışmanımızla siparişinizi tamamlamak için müşteri hesabı oluşturun.",
    leadForgot: "E-posta adresinizi girin; şifre sıfırlama bağlantısını hemen gönderelim.",
    name: "Ad soyad",
    email: "E-posta adresi",
    phone: "WhatsApp / Telefon",
    password: "Şifre (en az 6 karakter)",
    login: "Giriş yap",
    register: "Hesap oluştur",
    sendReset: "Sıfırlama bağlantısı gönder",
    forgotLink: "Şifremi unuttum",
    toRegister: "Hesabınız yok mu? Kayıt olun",
    toLogin: "Zaten hesabınız var mı? Giriş yapın",
    backToLogin: "Giriş ekranına dön",
    confirm:
      "Hesap oluşturuldu. Lütfen e-postanıza gelen bağlantıyı onaylayıp giriş yapın.",
    resetSent:
      "Şifre sıfırlama bağlantısı gönderildi. Lütfen gelen kutunuzu (ve spam klasörünü) kontrol edin.",
    invalidCreds: "E-posta veya şifre hatalı. Lütfen kontrol edip tekrar deneyin.",
    emailNotConfirmed: "Giriş yapmadan önce lütfen e-posta adresinizi onaylayın.",
    alreadyRegistered: "Bu e-posta ile kayıtlı bir hesap zaten var. Lütfen giriş yapın.",
    wait: "Lütfen bekleyin…",
  },
  ar: {
    loginTitle: "تسجيل الدخول إلى حسابك",
    registerTitle: "أنشئ حسابك",
    forgotTitle: "إعادة تعيين كلمة المرور",
    leadLogin: "سجّل الدخول لإتمام الطلبات ومتابعة حجوزاتك الخاصة.",
    leadRegister: "أنشئ حساب عميل لإتمام طلباتك مع الكونسيرج.",
    leadForgot: "أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور.",
    name: "الاسم الكامل",
    email: "البريد الإلكتروني",
    phone: "واتساب / هاتف",
    password: "كلمة المرور (٦ أحرف على الأقل)",
    login: "تسجيل الدخول",
    register: "إنشاء حساب",
    sendReset: "إرسال رابط إعادة التعيين",
    forgotLink: "نسيت كلمة المرور؟",
    toRegister: "ليس لديك حساب؟ سجّل الآن",
    toLogin: "لديك حساب بالفعل؟ سجّل الدخول",
    backToLogin: "العودة لتسجيل الدخول",
    confirm: "تم إنشاء الحساب. يرجى تأكيد الرابط المرسل إلى بريدك ثم تسجيل الدخول.",
    resetSent: "تم إرسال رابط إعادة التعيين. يرجى فحص بريدك الوارد (أو الرسائل غير المرغوب فيها).",
    invalidCreds: "البريد الإلكتروني أو كلمة المرور غير صحيحة.",
    emailNotConfirmed: "يرجى تأكيد بريدك الإلكتروني قبل تسجيل الدخول.",
    alreadyRegistered: "يوجد حساب مسجل بهذا البريد بالفعل. يرجى تسجيل الدخول.",
    wait: "يرجى الانتظار…",
  },
} as const;

function translateAuthError(raw: string | undefined, t: (typeof TXT)["en"] | (typeof TXT)["tr"] | (typeof TXT)["ar"]) {
  if (!raw) return "Error";
  const lower = raw.toLowerCase();
  if (lower.includes("invalid login credentials")) return t.invalidCreds;
  if (lower.includes("email not confirmed")) return t.emailNotConfirmed;
  if (lower.includes("already registered")) return t.alreadyRegistered;
  return raw;
}

export function AuthModal() {
  const {
    modalOpen,
    modalMode,
    setModalMode,
    closeAuth,
    signIn,
    signUp,
    resetPassword,
  } = useAuth();
  const locale = useLocale() as "en" | "tr" | "ar";
  const t = TXT[locale] || TXT.en;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ text: string; ok: boolean } | null>(null);

  useEffect(() => {
    if (!modalOpen) return;
    setMsg(null);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAuth();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen, modalMode, closeAuth]);

  if (!modalOpen) return null;
  const isRegister = modalMode === "register";
  const isForgot = modalMode === "forgot";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);

    if (isForgot) {
      const res = await resetPassword(email.trim(), locale);
      setBusy(false);
      if (!res.ok) setMsg({ text: translateAuthError(res.message, t), ok: false });
      else setMsg({ text: t.resetSent, ok: true });
      return;
    }

    const res = isRegister
      ? await signUp(name.trim(), email.trim(), password, phone.trim())
      : await signIn(email.trim(), password);
    setBusy(false);

    if (!res.ok) {
      setMsg({ text: translateAuthError(res.message, t), ok: false });
    } else if (res.needsConfirm) {
      setMsg({ text: t.confirm, ok: true });
      setModalMode("login");
    }
  };

  const field =
    "w-full h-12 bg-transparent border border-white/20 px-4 text-sm text-[#F3EFE7] placeholder:text-white/35 focus:border-[#C9A96E] focus:outline-none";

  return (
    <div
      className="fixed inset-0 z-[300] flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      onClick={closeAuth}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-md bg-[#0B0B0C] text-[#F3EFE7] border border-white/15 p-7 sm:p-9 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeAuth}
          className="absolute top-3 end-3 h-10 w-10 flex items-center justify-center opacity-70 hover:opacity-100 cursor-pointer"
          aria-label="Close"
        >
          <X className="h-5 w-5" strokeWidth={1.25} />
        </button>

        <div className="space-y-2 pe-8">
          <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A96E]">
            KBCHRONO
          </p>
          <h2 className="font-display text-2xl sm:text-3xl">
            {isForgot ? t.forgotTitle : isRegister ? t.registerTitle : t.loginTitle}
          </h2>
          <p className="text-xs text-[#A9A39A] leading-relaxed">
            {isForgot ? t.leadForgot : isRegister ? t.leadRegister : t.leadLogin}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-3">
          {isRegister && (
            <>
              <input
                required
                className={field}
                placeholder={t.name}
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
              />
              <input
                required
                className={field}
                placeholder={t.phone}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                autoComplete="tel"
              />
            </>
          )}

          <input
            required
            type="email"
            className={field}
            placeholder={t.email}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />

          {!isForgot && (
            <div className="relative">
              <input
                required
                type={showPass ? "text" : "password"}
                minLength={6}
                className={`${field} pe-11`}
                placeholder={t.password}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={isRegister ? "new-password" : "current-password"}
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
          )}

          {!isRegister && !isForgot && (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setMsg(null);
                  setModalMode("forgot");
                }}
                className="font-mono text-[10px] tracking-[0.14em] uppercase text-[#A9A39A] hover:text-[#C9A96E] transition-colors cursor-pointer"
              >
                {t.forgotLink}
              </button>
            </div>
          )}

          {msg && (
            <p
              className={`text-xs leading-relaxed ${
                msg.ok ? "text-[#C9A96E]" : "text-red-400"
              }`}
            >
              {msg.text}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-[50px] bg-[#C9A96E] text-[#0B0B0C] font-mono text-[11px] tracking-[0.22em] uppercase font-medium hover:opacity-90 disabled:opacity-60 cursor-pointer"
          >
            {busy
              ? t.wait
              : isForgot
              ? t.sendReset
              : isRegister
              ? t.register
              : t.login}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMsg(null);
            setModalMode(isForgot ? "login" : isRegister ? "login" : "register");
          }}
          className="w-full text-center font-mono text-[10px] tracking-[0.16em] uppercase text-[#A9A39A] hover:text-[#F3EFE7] cursor-pointer"
        >
          {isForgot ? t.backToLogin : isRegister ? t.toLogin : t.toRegister}
        </button>
      </div>
    </div>
  );
}
