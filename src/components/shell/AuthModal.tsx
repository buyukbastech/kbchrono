"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale } from "next-intl";
import { Check, X } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { DIAL, POPULAR, countryName, dialFor, flag } from "@/lib/kb/dial";

const PERKS: Array<[string, string]> = [
  ["10% off straps & accessories", "Rubber straps, volume rings, belts, sunglasses, charms"],
  ["Early access", "See new arrivals 24 hours before everyone"],
  ["Free strap fitting", "At your door in Dubai"],
];

/** Sign in / join. Member welcome perks, phone with the visitor's country code (changeable), privacy note. */
export function AuthModal() {
  const locale = useLocale();
  const { modalOpen, modalMode, setModalMode, closeAuth, signIn, signUp, resetPassword } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [cc, setCc] = useState("AE");
  const [phone, setPhone] = useState("");
  const [picker, setPicker] = useState(false);
  const [find, setFind] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [detected, setDetected] = useState("AE");

  useEffect(() => {
    const c = document.cookie.match(/(?:^|; )kb_cc=([A-Z]{2})/)?.[1];
    if (c && DIAL.some(([x]) => x === c)) {
      setCc(c);
      setDetected(c);
    }
  }, [modalOpen]);

  const list = useMemo(() => {
    const q = find.toLowerCase();
    return DIAL.map(([c, d]) => ({ c, d, n: countryName(c) })).filter((x) => !q || x.n.toLowerCase().includes(q) || x.d.includes(q));
  }, [find]);

  if (!modalOpen) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const r =
      modalMode === "login"
        ? await signIn(email, password)
        : modalMode === "register"
          ? await signUp(name, email, password, `+${dialFor(cc)} ${phone}`.trim())
          : await resetPassword(email, locale);
    setBusy(false);
    if (r.ok && modalMode !== "forgot" && !r.needsConfirm) return closeAuth();
    setMsg({ ok: r.ok, text: r.message || (r.ok ? "Check your e-mail to continue." : "Something went wrong.") });
  };

  const input = "mt-2.5 h-[52px] w-full border border-[var(--kb-ink)] bg-white px-4 text-[15px] outline-none";
  const others = list.filter((x) => DIAL.findIndex(([c]) => c === x.c) >= POPULAR && x.c !== detected);
  const popular = list.filter((x) => DIAL.findIndex(([c]) => c === x.c) < POPULAR && x.c !== detected);
  const row = (x: { c: string; d: string; n: string }) => (
    <button key={x.c} type="button" onClick={() => { setCc(x.c); setPicker(false); setFind(""); }} className="flex w-full items-center gap-3 border-b border-[var(--kb-line)] py-2.5 text-left text-[14px]">
      <span className="text-[19px]">{flag(x.c)}</span>
      <span className="flex-1">{x.n}</span>
      <span className="font-mono text-[12px] text-[var(--kb-muted)]">+{x.d}</span>
      {x.c === cc ? <Check size={14} className="text-[var(--kb-green)]" /> : null}
    </button>
  );

  return (
    <div className="fixed inset-0 z-[170] flex items-end justify-center bg-black/40 md:items-center" onClick={closeAuth} role="dialog" aria-modal="true">
      <div className="kb relative max-h-[94vh] w-full overflow-y-auto md:flex md:max-w-[1000px] md:gap-12 md:p-10" onClick={(e) => e.stopPropagation()}>
        <button type="button" aria-label="Close" onClick={closeAuth} className="absolute right-4 top-4 z-[2]">
          <X size={22} strokeWidth={1.3} />
        </button>
        <div className="px-5 pt-6 md:flex-1 md:px-0 md:pt-0">
          <div className="kb-mono text-[9.5px] tracking-[.22em] text-[var(--kb-gold)]">My KBCHRONO</div>
          <h2 className="kb-serif mt-2.5 text-[34px] leading-[1.08] md:text-[52px]">
            Welcome to
            <br />
            <i>KBCHRONO.</i>
          </h2>
          <div className="mt-5 bg-[#13211B] px-5 py-5 text-[#F3EFE7]">
            <div className="kb-mono text-[9.5px] tracking-[.22em] text-[#C9A96E]">Member welcome</div>
            <div className="kb-serif mb-2 mt-1.5 text-[22px] md:text-[26px]">Join and enjoy</div>
            {PERKS.map(([t, s], i) => (
              <div key={t} className="flex gap-4 border-t border-white/10 py-3">
                <span className="kb-serif w-5 text-[22px] text-[#C9A96E]">{i + 1}</span>
                <div>
                  <div className="text-[15px]">{t}</div>
                  <div className="mt-0.5 text-[12px] text-[#B9C2BC]">{s}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={submit} className="px-5 pb-8 pt-6 md:w-[440px] md:border md:border-[var(--kb-line)] md:bg-white/55 md:p-9">
          <div className="kb-mono flex gap-5 text-[10px]">
            {(["login", "register"] as const).map((m) => (
              <button key={m} type="button" onClick={() => setModalMode(m)} className={modalMode === m ? "border-b-[1.5px] border-[var(--kb-ink)] pb-1.5" : "text-[var(--kb-muted)]"}>
                {m === "login" ? "Sign in" : "Join"}
              </button>
            ))}
          </div>
          {modalMode === "register" ? <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full name" className={input} /> : null}
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="E-mail" className={input} />
          {modalMode !== "forgot" ? (
            <input required type="password" minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className={input} />
          ) : null}
          {modalMode === "register" ? (
            <div className="mt-2.5 flex h-[52px] items-center border border-[var(--kb-ink)] bg-white">
              <button type="button" onClick={() => setPicker(true)} className="flex h-full items-center gap-1.5 border-r border-[#C9C3B8] px-3.5 font-mono text-[13px]">
                {flag(cc)} +{dialFor(cc)} ▾
              </button>
              <input value={phone} onChange={(e) => setPhone(e.target.value.replace(/[^0-9 ]/g, ""))} inputMode="tel" placeholder="Mobile (WhatsApp)" className="h-full flex-1 px-3.5 text-[15px] outline-none" />
            </div>
          ) : null}
          {msg ? <p className={`mt-3 text-[13px] ${msg.ok ? "text-[var(--kb-green)]" : "text-[#A62629]"}`}>{msg.text}</p> : null}
          <button disabled={busy} className="kb-mono mt-3 h-[52px] w-full bg-[var(--kb-ink)] text-[11px] text-[#F3EFE7] disabled:opacity-60">
            {modalMode === "login" ? "Sign in" : modalMode === "register" ? "Join KBCHRONO" : "Send reset link"}
          </button>
          {modalMode === "login" ? (
            <button type="button" onClick={() => setModalMode("forgot")} className="mt-3 text-[12.5px] text-[var(--kb-muted)] underline">
              Forgot password?
            </button>
          ) : null}
          <div className="mt-4 border border-[#B9D3C1] bg-[#E8F1EB] p-3.5 text-[12.5px] leading-relaxed">
            <b>Private &amp; discreet.</b> Your details and orders are never shared or shown to anyone. We only use your number for your order updates.
          </div>
        </form>

        {picker ? (
          <div className="fixed inset-0 z-[3] bg-black/35" onClick={() => setPicker(false)}>
            <div className="kb absolute bottom-0 left-0 right-0 max-h-[85vh] overflow-y-auto rounded-t-2xl px-5 pb-8 pt-3 md:left-1/2 md:top-1/2 md:max-h-[80vh] md:w-[460px] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-none" onClick={(e) => e.stopPropagation()}>
              <div className="mx-auto mb-3 h-1 w-10 rounded bg-[#C9C3B8]" />
              <div className="kb-serif text-[24px]">Country code</div>
              <input autoFocus value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search country" className="mt-3 h-11 w-full border border-[#C9C3B8] bg-transparent px-3 text-[14px] outline-none" />
              {!find ? (
                <>
                  <div className="kb-mono mt-4 text-[9px] text-[#8A8378]">Detected from your location</div>
                  {row({ c: detected, d: dialFor(detected), n: countryName(detected) })}
                  <div className="kb-mono mt-4 text-[9px] text-[#8A8378]">Popular</div>
                  {popular.map(row)}
                  <div className="kb-mono mt-4 text-[9px] text-[#8A8378]">All countries · A–Z</div>
                </>
              ) : null}
              {(find ? list : others.sort((a, b) => a.n.localeCompare(b.n))).map(row)}
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
