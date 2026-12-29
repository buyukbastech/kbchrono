import Link from "next/link";

const PAY = ["Cash", "Visa", "Mastercard", "Amex", "Apple Pay", "Google Pay", "Payment link", "Crypto", "PayPal", "Tabby"];

/** Footer on every page. Hours, e-mail, licence and TRN are filled in once Muhammed sends them. */
const AR: Record<string, string> = {"New arrivals, first.": "الجديد أولاً.", "Join our WhatsApp channel. One message when something special arrives.": "انضم إلى قناتنا على واتساب. رسالة واحدة عند وصول قطعة مميزة.", "Join the channel": "انضم إلى القناة", "We accept": "نقبل", "Every piece arrives in its original box.": "كل قطعة تصل في علبتها الأصلية.", "Dubai boutique": "بوتيك دبي", "Istanbul boutique": "بوتيك إسطنبول", "Get directions": "الاتجاهات", "Contact": "تواصل", "Reply within 15 minutes": "نرد خلال 15 دقيقة", "Help": "مساعدة", "About us": "من نحن", "Delivery & returns": "التوصيل والإرجاع", "FAQ": "الأسئلة الشائعة", "Terms": "الشروط", "Privacy": "الخصوصية", "Shop": "تسوّق", "Cash": "نقداً", "Payment link": "رابط دفع", "Crypto": "عملات رقمية", "Timepieces": "الساعات", "Rare Bags": "حقائب نادرة", "Jewellery": "المجوهرات", "Clothing & Shoes": "ملابس وأحذية", "Accessories": "إكسسوارات"};

export function KbFooter({ locale }: { locale: string }) {
  const tx = (s: string) => (locale === "ar" ? AR[s] || s : s);
  const col = (t: string, rows: Array<[string, string?]>) => (
    <div>
      <div className="kb-mono text-[10px] tracking-[.22em] text-[#C9A96E]">{tx(t)}</div>
      {rows.map(([r, h]) => (
        <div key={r} className="mt-3 text-[14px] text-[#D9D4CA]">
          {h ? <Link href={h}>{tx(r)}</Link> : tx(r)}
        </div>
      ))}
    </div>
  );
  return (
    <footer className="bg-[#0B0B0C] px-5 pb-8 pt-12 text-[#F3EFE7] md:px-14 md:pt-16">
      <div className="border-b border-[#2A2A2A] pb-10 md:flex md:items-center md:justify-between">
        <div>
          <div className="kb-serif text-[28px] md:text-[36px]">{tx("New arrivals, first.")}</div>
          <p className="mt-2 text-[14px] text-[#A9A49A]">{tx("Join our WhatsApp channel. One message when something special arrives.")}</p>
        </div>
        <a href="https://whatsapp.com/channel/0029ValDN5z9Gv7PUpHcAD0v" className="kb-mono mt-5 inline-flex rounded-full bg-[#1F6B4A] px-8 py-4 text-[11px] md:mt-0">
          {tx("Join the channel")}
        </a>
      </div>
      <div className="grid grid-cols-2 gap-8 py-10 md:grid-cols-5 md:gap-10">
        {col("Dubai boutique", [["Nobles Tower, Business Bay"], ["Get directions", "https://maps.google.com/?q=Nobles+Tower+Business+Bay+Dubai"]])}
        {col("Istanbul boutique", [["Vezirköşkü Sokak, Bebek"], ["Get directions", "https://maps.google.com/?q=Vezirk%C3%B6%C5%9Fk%C3%BC+Sokak+Bebek+Istanbul"]])}
        {col("Contact", [["WhatsApp +90 530 604 47 63", "https://wa.me/905306044763"], ["Reply within 15 minutes"]])}
        {col("Shop", [["Timepieces", `/${locale}/collections`], ["Rare Bags", `/${locale}/rare-bags`], ["Jewellery", `/${locale}/jewellery`], ["Clothing & Shoes", `/${locale}/clothing-shoes`], ["Accessories", `/${locale}/accessories`]])}
        {col("Help", [["About us", `/${locale}/about`], ["Delivery & returns", `/${locale}/delivery-returns`], ["FAQ", `/${locale}/faq`], ["Terms", `/${locale}/terms`], ["Privacy", `/${locale}/privacy`]])}
      </div>
      <div className="flex flex-wrap items-center gap-3 border-y border-[#2A2A2A] py-5">
        <span className="kb-mono mr-2 text-[10px] text-[#C9A96E]">{tx("We accept")}</span>
        {PAY.map((p) => (
          <span key={p} className="kb-mono rounded-[4px] border border-[#3A3A3A] px-3 py-1.5 text-[10px] text-[#D9D4CA]">
            {tx(p)}
          </span>
        ))}
        <span className="kb-serif w-full text-[17px] italic text-[#D9D4CA] md:ml-auto md:w-auto">{tx("Every piece arrives in its original box.")}</span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 pt-6">
        <div className="flex items-center gap-5 text-[13px] text-[#A9A49A]">
          <a href="https://www.instagram.com/chrono.kb/">Instagram</a>
          <a href="https://www.tiktok.com/@chrono.kb">TikTok</a>
          <a href="https://www.youtube.com/@kunbrand.official">YouTube</a>
        </div>
        <div className="font-mono text-[20px] tracking-[.42em]">KBCHRONO</div>
        <div className="text-[13px] text-[#A9A49A]">
          <Link href="/en">EN</Link> · <Link href="/ar">العربية</Link>
        </div>
      </div>
      <p className="mt-6 text-center text-[12px] leading-relaxed text-[#8A857C]">
        © 2017–{new Date().getFullYear()} KBCHRONO · {locale === "ar" ? "دبي، الإمارات العربية المتحدة" : "Dubai, United Arab Emirates"}
        <br />
        {locale === "ar" ? "أسماء الماركات علامات تجارية لأصحابها. KBCHRONO متجر مستقل غير تابع لهذه الماركات." : "Brand names are trademarks of their owners. KBCHRONO is an independent retailer, not affiliated with the brands."}
      </p>
    </footer>
  );
}
