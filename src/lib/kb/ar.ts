/**
 * Arabic for visitors who use the site in Arabic: product names, brands, models, colours,
 * materials and the shop's own labels. Everything is worked out from the panel names, so new
 * products are Arabic automatically. Reference numbers and sizes stay as they are.
 */

const BRANDS: Record<string, string> = {
  "hermès": "هيرميس", hermes: "هيرميس", chanel: "شانيل", "louis vuitton": "لويس فويتون", gucci: "غوتشي", dior: "ديور",
  "christian dior": "كريستيان ديور", rolex: "رولكس", "richard mille": "ريتشارد ميل", "patek philippe": "باتيك فيليب",
  "audemars piguet": "أوديمار بيغيه", cartier: "كارتييه", "van cleef & arpels": "فان كليف آند آربلز", "van cleef": "فان كليف",
  goyard: "غويار", loewe: "لويفي", "bottega veneta": "بوتيغا فينيتا", celine: "سيلين", fendi: "فندي", prada: "برادا",
  "miu miu": "ميو ميو", "saint laurent": "سان لوران", ysl: "إيف سان لوران", balenciaga: "بالنسياغا", jacquemus: "جاكموس",
  "loro piana": "لورو بيانا", zegna: "زينيا", "brunello cucinelli": "برونيلو كوتشينيلي", bvlgari: "بولغاري", bulgari: "بولغاري",
  chopard: "شوبارد", piaget: "بياجيه", omega: "أوميغا", iwc: "آي دبليو سي", tudor: "تودور", hublot: "هوبلو",
  "vacheron constantin": "فاشرون كونستانتين", "a. lange & söhne": "أ. لانغه آند زونه", breguet: "بريغيه", "f.p journe": "إف بي جورن",
  "f.p. journe": "إف بي جورن", "chrome hearts": "كروم هارتس", ferragamo: "فيراغامو", "salvatore ferragamo": "سالفاتوري فيراغامو",
  "jacques marie mage": "جاك ماري ماج", tiffany: "تيفاني", "tiffany & co.": "تيفاني آند كو", messika: "ميسيكا", valentino: "فالنتينو",
  berluti: "برلوتي", "golden goose": "غولدن غوس", "christian louboutin": "كريستيان لوبوتان", panerai: "بانيراي", breitling: "بريتلينغ",
  "jacob & co": "جاكوب آند كو", "tom ford": "توم فورد", moncler: "مونكلير", burberry: "بربري", givenchy: "جيفنشي", versace: "فيرساتشي",
  delvaux: "ديلفو", moynat: "موانا", "the row": "ذا رو", alaïa: "علية", "off-white": "أوف وايت", "jimmy choo": "جيمي تشو",
};

/** Longest phrases first; whole words only. */
const TERMS: Array<[string, string]> = [
  // models & collections
  ["birkin", "بيركين"], ["kelly", "كيلي"], ["constance", "كونستانس"], ["picotin", "بيكوتان"], ["evelyne", "إيفلين"], ["lindy", "ليندي"],
  ["herbag", "هيرباغ"], ["bolide", "بوليد"], ["garden party", "غاردن بارتي"], ["kelly pochette", "كيلي بوشيت"], ["kelly cut", "كيلي كت"],
  ["hac a dos", "آك آ دو"], ["speedy", "سبيدي"], ["neverfull", "نيفرفول"], ["keepall", "كيبول"], ["alma", "ألما"], ["capucines", "كابوسين"],
  ["onthego", "أون ذا غو"], ["side trunk", "سايد ترانك"], ["puzzle", "بازل"], ["flamenco", "فلامنكو"], ["pebble", "بيبل"],
  ["le bambino", "لو بامبينو"], ["le chiquito", "لو شيكيتو"], ["classic flap", "كلاسيك فلاب"], ["classic", "كلاسيك"], ["boy", "بوي"],
  ["daytona", "دايتونا"], ["submariner", "صبمارينر"], ["datejust", "ديت جست"], ["day-date", "داي ديت"], ["gmt-master ii", "جي إم تي ماستر 2"],
  ["oyster perpetual", "أويستر بربتشوال"], ["yacht-master", "يخت ماستر"], ["sky-dweller", "سكاي دويلر"], ["explorer", "إكسبلورر"],
  ["nautilus", "نوتيلوس"], ["aquanaut", "أكوانوت"], ["calatrava", "كالاترافا"], ["royal oak offshore", "رويال أوك أوفشور"], ["royal oak", "رويال أوك"],
  ["santos", "سانتوس"], ["love", "لوف"], ["juste un clou", "جوست أن كلو"], ["panthère", "بانتير"], ["ballon bleu", "بالون بلو"], ["tank", "تانك"],
  ["vintage alhambra", "فينتج ألهامبرا"], ["alhambra", "ألهامبرا"], ["frivole", "فريفول"], ["perlée", "بيرليه"], ["serpenti", "سربنتي"],
  ["coco crush", "كوكو كراش"], ["triple stitch", "تريبل ستيتش"], ["summer walk", "سمر ووك"], ["open walk", "أوبن ووك"], ["bouncing", "باونسينغ"],
  ["oran", "أوران"], ["chypre", "شيبر"], ["rodeo", "روديو"], ["initiales", "إنيسيال"], ["marmont", "مارمونت"], ["triomphe", "تريومف"],
  ["gancini", "غانشيني"], ["extra bag", "إكسترا باغ"], ["andiamo", "أندياموا"], ["jodie", "جودي"], ["cassette", "كاسيت"], ["happy sport", "هابي سبورت"],
  ["baignoire", "بنيوار"], ["limelight", "لايملايت"], ["possession", "بوسيشن"], ["clash", "كلاش"], ["lady dior", "ليدي ديور"], ["saddle", "سادل"],
  ["book tote", "بوك توت"], ["30 montaigne", "30 مونتين"], ["rose des vents", "روز دي فون"], ["tribales", "تريبال"], ["hourglass", "آورغلاس"],
  ["le 25", "لو 25"], ["22", "22"], ["19", "19"], ["vanity case", "حقيبة فانيتي"], ["trolley case", "حقيبة سفر بعجلات"],
  // pieces
  ["tennis bracelet", "سوار تنس"], ["bracelet", "سوار"], ["necklace", "قلادة"], ["pendant", "قلادة"], ["earrings", "أقراط"], ["earring", "قرط"],
  ["ring", "خاتم"], ["belt", "حزام"], ["sunglasses", "نظارة شمسية"], ["optical glasses", "نظارة طبية"], ["glasses", "نظارة"],
  ["shoulder bag", "حقيبة كتف"], ["crossbody bag", "حقيبة كروس"], ["tote bag", "حقيبة توت"], ["tote", "توت"], ["backpack", "حقيبة ظهر"],
  ["clutch", "كلاتش"], ["pochette", "بوشيت"], ["wallet", "محفظة"], ["card holder", "حامل بطاقات"], ["travel bag", "حقيبة سفر"],
  ["briefcase", "حقيبة أعمال"], ["bag", "حقيبة"], ["handbag", "حقيبة يد"], ["sneakers", "حذاء رياضي"], ["sneaker", "حذاء رياضي"],
  ["sandals", "صندل"], ["sandal", "صندل"], ["loafers", "حذاء لوفر"], ["loafer", "حذاء لوفر"], ["boots", "حذاء بوت"], ["pumps", "حذاء كعب"],
  ["slingback", "سلينغباك"], ["slides", "شبشب"], ["mules", "ميول"], ["sweater", "كنزة"], ["jacket", "جاكيت"], ["scarf", "وشاح"],
  ["watch", "ساعة"], ["strap", "حزام"], ["buckle", "إبزيم"], ["charm", "تعليقة"], ["key ring", "ميدالية مفاتيح"], ["phone case", "غطاء هاتف"],
  // metals, materials
  ["rose gold", "ذهب وردي"], ["yellow gold", "ذهب أصفر"], ["white gold", "ذهب أبيض"], ["18kt", "عيار 18"], ["18k", "عيار 18"],
  ["stainless steel", "ستانلس ستيل"], ["steel", "ستيل"], ["platinum", "بلاتين"], ["titanium", "تيتانيوم"], ["ceramic", "سيراميك"],
  ["carbon", "كربون"], ["diamonds", "ألماس"], ["diamond", "ألماس"], ["moissanite", "مويسانيت"], ["pearl", "لؤلؤ"], ["onyx", "أونيكس"],
  ["malachite", "ملكيت"], ["carnelian", "عقيق أحمر"], ["mother-of-pearl", "صدف"], ["sapphire", "ياقوت أزرق"], ["emerald", "زمرد"],
  ["925 silver", "فضة 925"], ["sterling silver", "فضة استرلينية"], ["leather", "جلد"], ["calfskin", "جلد عجل"], ["lambskin", "جلد خروف"],
  ["goatskin", "جلد ماعز"], ["suede", "شامواه"], ["canvas", "كانفاس"], ["goyardine canvas", "كانفاس غوياردين"], ["monogram", "مونوغرام"],
  ["togo", "توغو"], ["epsom", "إبسوم"], ["clemence", "كليمانس"], ["swift", "سويفت"], ["box", "بوكس"], ["caviar", "كافيار"],
  ["crocodile", "تمساح"], ["alligator", "أليغيتور"], ["niloticus", "نيلوتيكس"], ["porosus", "بوروسوس"], ["ostrich", "نعام"], ["lizard", "سحلية"],
  ["python", "ثعبان"], ["himalaya", "هيمالايا"], ["shiny", "لامع"], ["matte", "مطفي"], ["grained", "محبب"], ["smooth", "ناعم"], ["woven", "منسوج"],
  ["raffia", "رافيا"], ["wool", "صوف"], ["cashmere", "كشمير"], ["silk", "حرير"], ["cotton", "قطن"], ["acetate", "أسيتات"], ["metal", "معدن"],
  ["aviator", "أفياتور"], ["square", "مربعة"], ["signature", "سيغنتشر"], ["oval", "بيضاوية"], ["round", "دائرية"], ["cat-eye", "عين القطة"], ["rectangular", "مستطيلة"], ["rimless", "بدون إطار"], ["gradient", "متدرج"], ["lens", "عدسة"], ["hardware", "إكسسوارات"], ["reversible", "بوجهين"], ["dial", "مينا"],
  ["bezel", "إطار"], ["jubilee", "جوبيلي"], ["oyster", "أويستر"], ["skeleton", "هيكلي"], ["tourbillon", "توربيون"], ["chronograph", "كرونوغراف"],
  ["automatic", "أوتوماتيك"], ["quartz", "كوارتز"], ["selfwinding", "تعبئة ذاتية"], ["limited edition", "إصدار محدود"], ["custom-made", "تصميم خاص"],
  ["edition", "إصدار"], ["paved", "مرصع"], ["set", "طقم"], ["motifs", "زخارف"], ["motif", "زخرفة"], ["flowers", "زهور"], ["model", "موديل"],
  // colours
  ["noir", "أسود"], ["black", "أسود"], ["blanc", "أبيض"], ["white", "أبيض"], ["off white", "أوف وايت"], ["gold", "ذهبي"], ["silver", "فضي"],
  ["palladium", "بالاديوم"], ["red", "أحمر"], ["rouge", "أحمر"], ["blue", "أزرق"], ["bleu", "أزرق"], ["navy", "كحلي"], ["green", "أخضر"],
  ["vert", "أخضر"], ["brown", "بني"], ["beige", "بيج"], ["grey", "رمادي"], ["gray", "رمادي"], ["gris", "رمادي"], ["pink", "وردي"], ["rose", "وردي"],
  ["orange", "برتقالي"], ["yellow", "أصفر"], ["jaune poussin", "أصفر بوسان"], ["jaune", "أصفر"], ["poussin", "بوسان"], ["italy", "إيطاليا"], ["france", "فرنسا"], ["qatar", "قطر"], ["mm", "ملم"], ["purple", "بنفسجي"], ["violet", "بنفسجي"], ["burgundy", "عنابي"],
  ["bordeaux", "عنابي"], ["tan", "بني فاتح"], ["khaki", "كاكي"], ["cream", "كريمي"], ["ivory", "عاجي"], ["taupe", "رمادي بني"],
  ["etoupe", "إيتوب"], ["craie", "كريه"], ["nata", "ناتا"], ["camel", "جملي"], ["cognac", "كونياك"], ["chocolate", "شوكولا"],
  ["caramel", "كراميل"], ["olive", "زيتي"], ["mint", "نعناعي"], ["sand", "رملي"], ["lilac", "ليلكي"], ["fuchsia", "فوشيا"], ["coral", "مرجاني"],
  ["turquoise", "فيروزي"], ["light", "فاتح"], ["dark", "داكن"], ["sky", "سماوي"], ["ice", "ثلجي"], ["baby", "فاتح"], ["havana", "هافانا"],
  ["multicolor", "متعدد الألوان"], ["rainbow", "قوس قزح"], ["tricolor", "ثلاثي الألوان"], ["candy", "حلوى"],
  // sizes & words
  ["mini", "ميني"], ["micro", "مايكرو"], ["nano", "نانو"], ["small", "صغير"], ["medium", "متوسط"], ["large", "كبير"], ["with", "مع"],
  ["and", "و"], ["&", "و"], ["men", "رجالي"], ["women", "نسائي"], ["for", "لـ"],
];

const sorted = [...TERMS].sort((a, b) => b[0].length - a[0].length);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const termRe = new RegExp(`(?<![\\p{L}\\d])(${sorted.map(([k]) => esc(k)).join("|")})(?![\\p{L}\\d])`, "giu");
const termMap = new Map(sorted.map(([k, v]) => [k.toLowerCase(), v]));
const brandKeys = Object.keys(BRANDS).sort((a, b) => b.length - a.length);

export const isAr = (locale?: string) => locale === "ar";

export function arBrand(brand: string, locale?: string): string {
  if (!isAr(locale) || !brand) return brand;
  return BRANDS[brand.toLowerCase().trim()] || UI[brand] || brand;
}

/** A product name, model or colour in Arabic (unknown words are kept as written). */
export function arText(text: string, locale?: string): string {
  if (!isAr(locale) || !text) return text;
  let s = text;
  for (const b of brandKeys) {
    const re = new RegExp(`(?<![\\p{L}])${esc(b)}(?![\\p{L}])`, "giu");
    s = s.replace(re, BRANDS[b]);
  }
  s = s.replace(termRe, (m) => termMap.get(m.toLowerCase()) || m);
  // "X Leather" reads "جلد X", "Gold Hardware" reads "إكسسوارات ذهبي"
  s = s.replace(/(\S+) جلد/g, "جلد $1").replace(/(\S+) إكسسوارات/g, "إكسسوارات $1");
  return s.replace(/\s{2,}/g, " ").trim();
}

/** The shop's own words. */
const UI: Record<string, string> = {
  PIECES: "قطعة", BAGS: "حقيبة", WATCHES: "ساعة", Filter: "تصفية", Featured: "مميز", Newest: "الأحدث", "Price: low to high": "السعر: من الأقل",
  "Price: high to low": "السعر: من الأعلى", Mixed: "مختلط", Models: "الموديلات", "All models": "كل الموديلات", "Show more": "عرض المزيد",
  "Coming soon": "قريباً", Home: "الرئيسية", "Price on request": "السعر عند الطلب", WhatsApp: "واتساب", "Add to bag": "أضف إلى الحقيبة",
  "Ask on WhatsApp": "اسأل عبر واتساب", Size: "المقاس", "The piece": "القطعة", Reference: "المرجع", Model: "الموديل", Case: "الهيكل",
  Movement: "الحركة", Material: "الخامة", Colour: "اللون", "Comes with": "يأتي مع", "Original box & papers": "العلبة والأوراق الأصلية",
  "Delivery & payment": "التوصيل والدفع", "Same-day hand delivery in Dubai, Abu Dhabi & Istanbul": "توصيل باليد في نفس اليوم في دبي وأبوظبي وإسطنبول",
  "Free worldwide express shipping": "شحن سريع مجاني لجميع أنحاء العالم", "Pay with cash, credit card, payment link, crypto or PayPal": "الدفع نقداً أو بالبطاقة أو برابط دفع أو بالعملات الرقمية أو PayPal",
  "You may also like": "قد يعجبك أيضاً", "More from": "المزيد من", "Same-day delivery<br/>Dubai": "توصيل نفس اليوم<br/>دبي",
  "Pay on<br/>delivery": "الدفع عند<br/>الاستلام", "Worldwide<br/>shipping": "شحن<br/>عالمي", "Same-day delivery · Pay on delivery": "توصيل نفس اليوم · الدفع عند الاستلام",
  "View piece": "عرض القطعة", "Private delivery": "توصيل خاص", Watch: "ساعات", Bag: "حقائب", Jewellery: "مجوهرات", Accessories: "إكسسوارات",
  Shoes: "أحذية", Clothing: "ملابس", "For him": "له", "For her": "لها", Men: "رجال", Women: "نساء", "Fine jewellery": "مجوهرات فاخرة",
  "18K Gold & Diamond": "ذهب عيار 18 وألماس", Everyday: "يومي", "925 Silver": "فضة 925", "Grey sizes: tap to ask us on WhatsApp.": "المقاسات الرمادية: اضغط لسؤالنا عبر واتساب.",
  "pieces · same-day delivery in Dubai": "قطعة · توصيل نفس اليوم في دبي", pieces: "قطعة", "All Accessories": "كل الإكسسوارات",
  Belts: "أحزمة", Sunglasses: "نظارات شمسية", "Same-day delivery in Dubai, Abu Dhabi & Istanbul": "توصيل نفس اليوم في دبي وأبوظبي وإسطنبول",
  Discover: "اكتشف", "Same-day delivery in Dubai": "توصيل نفس اليوم في دبي", "18K gold · same-day delivery in Dubai": "ذهب عيار 18 · توصيل نفس اليوم في دبي",
  "Belts · sunglasses · charms · key rings · phone cases": "أحزمة · نظارات شمسية · تعليقات · ميداليات · أغطية هواتف",
  "Straps and rings that fit your exact model": "أحزمة وحلقات تناسب ساعتك تماماً", "Same-day delivery in Dubai, Abu Dhabi & Istanbul ": "توصيل نفس اليوم في دبي وأبوظبي وإسطنبول",
  Timepieces: "الساعات", "Rare Bags": "حقائب نادرة", "Clothing & Shoes": "ملابس وأحذية", Personalization: "التخصيص",
  "Bag Charms": "تعليقات الحقائب", "Key Rings": "ميداليات المفاتيح", "Phone Cases & MagSafe": "أغطية الهواتف", "Wallets & Card Holders": "محافظ وحاملات بطاقات",
  Scarves: "أوشحة", "Home Accessories": "إكسسوارات المنزل", Brand: "الماركة", For: "لـ", Category: "الفئة", Search: "بحث",
  "Your bag": "حقيبتك", "Your bag is empty.": "حقيبتك فارغة.", Subtotal: "المجموع الفرعي", Total: "المجموع", "Just arrived": "وصل حديثاً",
  Show: "عرض", Gold: "ذهب", Silver: "فضة", "Price ↑": "السعر ↑", "Price ↓": "السعر ↓",
  "Shop by category": "تسوّق حسب الفئة", "Shop →": "تسوّق ←", "In stock · Dubai": "متوفر · دبي", Shop: "تسوّق", Brands: "الماركات",
  Travel: "السفر", TRAVEL: "السفر",
  Personalize: "خصّصها", "Make it yours": "اجعلها لك", Video: "فيديو", "Also in 18K gold": "متوفر أيضاً بذهب عيار 18",
  "Limited Edition": "إصدار محدود", Days: "يوم", Hours: "ساعة", Min: "دقيقة", Sec: "ثانية", "Next drop": "الإصدار القادم",
  "Notify me on WhatsApp": "أبلغني عبر واتساب", "Notify me when available": "أبلغني عند توفره", "Rare pieces, one of each. Viewing by private appointment in Dubai.": "قطع نادرة، قطعة واحدة من كل منها. المعاينة بموعد خاص في دبي.",
  "One of each": "قطعة واحدة من كل منها", "Private Viewing": "معاينة خاصة", "See it before you decide": "شاهدها قبل أن تقرر",
  "In our Business Bay boutique or on a live video call. We reply in minutes.": "في متجرنا في الخليج التجاري أو عبر مكالمة فيديو مباشرة. نرد خلال دقائق.",
  "Book a private viewing": "احجز معاينة خاصة", "The first pieces are being prepared.": "يتم تجهيز القطع الأولى.", NEW: "جديد",
};
export function t(locale: string | undefined, en: string): string {
  return isAr(locale) ? UI[en] || en : en;
}
