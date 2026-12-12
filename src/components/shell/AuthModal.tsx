"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useLocale } from "next-intl";
import { useAuth } from "@/components/providers/AuthProvider";

const TXT = {
  en: {
    loginTitle: "Sign in to continue",
    registerTitle: "Create your account",
    lead: "An account is required to add pieces to your bag and place orders.",
    name: "Full name",
    email: "Email address",
    phone: "WhatsApp / Phone",
    password: "Password (min. 6 characters)",
    login: "Sign in",
    register: "Create account",
    toRegister: "No account yet? Register",
    toLogin: "Already have an account? Sign in",
    confirm:
      "Account created. Please confirm the link we emailed you, then sign in.",
    wait: "Please wait…",
  },
  tr: {
    loginTitle: "Devam etmek için giriş yapın",
    registerTitle: "Hesabınızı oluşturun",
    lead: "Sepete ürün eklemek ve sipariş vermek için hesap gereklidir.",
    name: "Ad soyad",
    email: "E-posta adresi",
    phone: "WhatsApp / Telefon",
    password: "Şifre (en az 6 karakter)",
    login: "Giriş yap",
    register: "Hesap oluştur",
    toRegister: "Hesabınız yok mu? Kayıt olun",
    toLogin: "Zaten hesabınız var mı? Giriş yapın",
    confirm:
      "Hesap oluşturuldu. Lütfen e-postanıza gelen bağlantıyı onaylayıp giriş yapın.",
    wait: "Lütfen bekleyin…",
  },
  ar: {
    loginTitle: "سجّل الدخول للمتابعة",
    registerTitle: "أنشئ حسابك",
    lead: "الحساب مطلوب لإضافة القطع إلى الحقيبة وإتمام الطلب.",
    name: "الاسم الكامل",
    email: "البريد الإلكتروني",
    phone: "واتساب / هاتف",
    password: "كلمة المرور (٦ أحرف على الأقل)",
    login: "تسجيل الدخول",
    register: "إنشاء حساب",
    toRegister: "ليس لديك حساب؟ سجّل الآن",
    toLogin: "لديك حساب؟ سجّل الدخول",
    confirm: "تم إنشاء الحساب. يرجى تأكيد الرابط المرسل إلى بريدك ثم تسجيل الدخول.",
    wait: "يرجى الانتظار…",
  },
} as const;

export function AuthModal() {
  const { modalOpen, modalMode, setModalMode, closeAuth, signIn, signUp } =
    useAuth();
  const locale = useLocale() as "en" | "tr" | "ar";
  const t = TXT[locale] || TXT.en;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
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

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const res = isRegister
      ? await signUp(name.trim(), email.trim(), password, phone.trim())
      : await signIn(email.trim(), password);
    setBusy(false);
    if (!res.ok) setMsg({ text: res.message || "Error", ok: false });
    else if (res.needsConfirm) {
      setMsg({ text: t.confirm, ok: true });
      setModalMode("login");
    }
    // On success with a session, AuthProvider closes the modal and runs the queued action.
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
          className="absolute top-3 end-3 h-10 w-10 flex items-center justify-center opacity-70 hover:opacity-100"
          aria-label="Close"
        >
          <X className="h-5 w-5" strokeWidth={1.25} />
        </button>

        <div className="space-y-2 pe-8">
          <p className="font-mono text-[10px] tracking-[0.24em] uppercase text-[#C9A96E]">
            KBCHRONO
          </p>
          <h2 className="font-display text-2xl sm:text-3xl">
            {isRegister ? t.registerTitle : t.loginTitle}
          </h2>
          <p className="text-xs text-[#A9A39A] leading-relaxed">{t.lead}</p>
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
          <input
            required
            type="password"
            minLength={6}
            className={field}
            placeholder={t.password}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isRegister ? "new-password" : "current-password"}
          />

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
            {busy ? t.wait : isRegister ? t.register : t.login}
          </button>
        </form>

        <button
          type="button"
          onClick={() => {
            setMsg(null);
            setModalMode(isRegister ? "login" : "register");
          }}
          className="w-full text-center font-mono text-[10px] tracking-[0.16em] uppercase text-[#A9A39A] hover:text-[#F3EFE7] cursor-pointer"
        >
          {isRegister ? t.toLogin : t.toRegister}
        </button>
      </div>
    </div>
  );
}
