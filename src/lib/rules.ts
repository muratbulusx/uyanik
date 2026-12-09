// Rule-based red flag detector. Runs without any AI, so the tool still gives
// a useful answer when the AI service is unavailable.

export type Lang = "en" | "tr";
export type Severity = "high" | "medium" | "low";
export type RiskLevel = "high" | "medium" | "low";

export interface RuleFlag {
  id: string;
  severity: Severity;
  title: string;
  explanation: string;
  matches: string[];
}

interface Rule {
  id: string;
  severity: Severity;
  title: Record<Lang, string>;
  explanation: Record<Lang, string>;
  // Patterns are written in "folded" form: lowercase, no Turkish diacritics.
  patterns: RegExp[];
}

/** Lowercases (Turkish aware) and removes Turkish diacritics, keeping length. */
export function fold(text: string): string {
  const map: Record<string, string> = {
    ı: "i", İ: "i", I: "i", ş: "s", Ş: "s", ğ: "g", Ğ: "g",
    ü: "u", Ü: "u", ö: "o", Ö: "o", ç: "c", Ç: "c", â: "a", î: "i", û: "u",
  };
  let out = "";
  for (const ch of text) {
    const mapped = map[ch];
    if (mapped !== undefined) {
      out += mapped;
      continue;
    }
    const lower = ch.toLowerCase();
    // Keep a one-to-one length so match indexes map back to the original text.
    out += lower.length === ch.length ? lower : ch;
  }
  return out;
}

const RULES: Rule[] = [
  {
    id: "credentials",
    severity: "high",
    title: { en: "Asks for a code or password", tr: "Kod veya şifre istiyor" },
    explanation: {
      en: "Banks, e-Devlet and delivery companies never ask you to share a password, SMS code or card security code by message.",
      tr: "Bankalar, e-Devlet ve kargo firmaları mesajla şifre, SMS kodu ya da kart güvenlik kodu istemez.",
    },
    patterns: [
      /\b(sifre|parola|dogrulama kod|onay kod|sms kod|gelen kod|haneli kod|tek kullanimlik|guvenlik kod|cvv|cvc|kart numara|son kullanma tarihi)\w*/g,
      /\b(password|passcode|verification code|one[- ]time (pass)?code|otp|security code|pin code|card number)\b/g,
    ],
  },
  {
    id: "threat",
    severity: "high",
    title: { en: "Threats or legal pressure", tr: "Tehdit veya hukuki baskı" },
    explanation: {
      en: "Scammers use fake legal threats (lawsuits, arrest, enforcement) to scare people into acting fast.",
      tr: "Dolandırıcılar insanları korkutup aceleye getirmek için sahte dava, icra, gözaltı tehditleri kullanır.",
    },
    patterns: [
      /\b(icra|haciz|dava acil|yasal islem|savcilik|gozalti|hapis|tutuklama|mahkeme karari|ceza(si)? uygulan)\w*/g,
      /\b(legal action|lawsuit|arrest(ed)?|warrant|court order|penalty)\b/g,
    ],
  },
  {
    id: "secrecy",
    severity: "high",
    title: { en: "Asks you to keep it secret", tr: "Gizli tutmanı istiyor" },
    explanation: {
      en: "Being told not to tell anyone is a classic sign: it stops friends or family from warning you.",
      tr: "\"Kimseye söyleme\" demek klasik bir işarettir: yakınlarının seni uyarmasını engeller.",
    },
    patterns: [
      /\b(kimseye (soyle|bahset|gosterme)\w*|kimseyle paylasma\w*|gizli tut\w*|aramizda kals\w*)/g,
      /\b(don'?t tell anyone|keep (this|it) (a )?secret|between us)\b/g,
    ],
  },
  {
    id: "investment",
    severity: "high",
    title: { en: "Unrealistic money promises", tr: "Gerçekçi olmayan kazanç vaadi" },
    explanation: {
      en: "Guaranteed or very high returns are almost always fake investment or crypto schemes.",
      tr: "Garantili ya da çok yüksek kazanç vaadi neredeyse her zaman sahte yatırım veya kripto tuzağıdır.",
    },
    patterns: [
      /\b(garantili kazanc|kazanc garantisi|yuksek getiri|gunluk %|gunde \d+ ?(tl|lira)|paran(i|izi) (ikiye|katla)\w*|kripto (yatirim|firsat)\w*)/g,
      /\b(guaranteed (return|profit)s?|double your money|risk[- ]free (profit|investment)|daily profit)\b/g,
    ],
  },
  {
    id: "shortener",
    severity: "high",
    title: { en: "Hidden link (URL shortener)", tr: "Gizlenmiş link (kısaltılmış adres)" },
    explanation: {
      en: "Short links hide where they really go. Official institutions rarely send them by SMS.",
      tr: "Kısaltılmış linkler gerçekte nereye gittiğini gizler. Resmi kurumlar SMS ile pek göndermez.",
    },
    patterns: [
      /\b(bit\.ly|tinyurl\.com|t\.co|cutt\.ly|shorturl\.at|rebrand\.ly|is\.gd|ow\.ly|t\.ly|rb\.gy|tiny\.cc|s\.id|goo\.su|shorturl\.\w+)\/\S*/g,
    ],
  },
  {
    id: "urgency",
    severity: "medium",
    title: { en: "Creates urgency", tr: "Aciliyet baskısı yapıyor" },
    explanation: {
      en: "\"Act now or lose it\" pressure is meant to stop you from thinking and checking.",
      tr: "\"Hemen yap yoksa kaybedersin\" baskısı, düşünüp kontrol etmeni engellemek içindir.",
    },
    patterns: [
      /\b(acil\w*|hemen|derhal|son gun|son \d+ saat|\d+ saat icinde|bugun icinde|askiya al\w*|kapatilacak\w*|iptal edilecek\w*|iade edilecek\w*|bloke\w*|son uyari)/g,
      /\b(urgent(ly)?|immediately|right now|within \d+ hours?|final (notice|warning)|last chance|suspended|will be (closed|blocked|cancell?ed))\b/g,
    ],
  },
  {
    id: "payment",
    severity: "medium",
    title: { en: "Asks for money or a payment", tr: "Para veya ödeme istiyor" },
    explanation: {
      en: "Unexpected fees, transfers to an IBAN, gift cards or crypto payments are common scam endings.",
      tr: "Beklenmedik ücretler, IBAN'a havale, hediye kartı veya kripto ödemesi dolandırıcılığın sık görülen sonudur.",
    },
    patterns: [
      /\b(iban|havale|eft|fast ile|odeme yap\w*|gumruk (ucreti|vergisi)|kargo ucreti|ucret(i)? (odeyin|yatirin)|para (gonder|yatir)\w*|hediye karti|bitcoin|usdt|kripto)/g,
      /\[iban\]/g,
      /\b(wire transfer|bank transfer|pay (a|the) fee|customs fee|gift ?cards?|bitcoin|crypto(currency)?|send money)\b/g,
    ],
  },
  {
    id: "impersonation",
    // Low on its own: real companies also use their own names. It raises the risk
    // only together with other signs.
    severity: "low",
    title: { en: "Claims to be an official or known company", tr: "Resmi kurum veya bilinen bir firma gibi davranıyor" },
    explanation: {
      en: "Scammers pretend to be e-Devlet, the police, tax office, banks, mobile operators or delivery companies. Check through the official app or website instead.",
      tr: "Dolandırıcılar e-Devlet, polis, vergi dairesi, banka, GSM operatörü ya da kargo firması gibi davranır. Mesajdaki link yerine resmi uygulamadan kontrol et.",
    },
    patterns: [
      /\b(e-?devlet|turkiye\.gov|ptt|yurtici kargo|aras kargo|mng kargo|surat kargo|hepsijet|gonderiniz|paketiniz|kargonuz|bankaniz|musteri hizmetleri|emniyet|polis|jandarma|vergi (borcu|dairesi)|gib|sgk|turkcell|vodafone|turk telekom)\w*/g,
      /\b(your (bank|package|parcel|delivery|account)|customs|tax office|police|apple id|paypal|netflix|amazon)\b/g,
    ],
  },
  {
    id: "prize",
    severity: "medium",
    title: { en: "Too-good-to-be-true prize", tr: "İnanılmayacak kadar iyi bir ödül" },
    explanation: {
      en: "You can't win a raffle you never entered. Prize messages usually end with a fee or a data request.",
      tr: "Katılmadığın bir çekilişi kazanamazsın. Ödül mesajları genelde bir ücret ya da bilgi talebiyle biter.",
    },
    patterns: [
      /\b(kazandiniz|kazandin|tebrikler|cekilis\w*|odul(unuz)?|hediye (kazandiniz|ceki)|bedava|ucretsiz iphone)/g,
      /\b(you('ve| have)? won|congratulations|winner|claim your (prize|reward|gift)|free iphone)\b/g,
    ],
  },
  {
    id: "new_number",
    severity: "medium",
    title: { en: "\"This is my new number\"", tr: "\"Bu benim yeni numaram\"" },
    explanation: {
      en: "A family member or friend \"with a new number\" asking for money is a common trick. Call their old number to check.",
      tr: "\"Yeni numaram\" diyen ve para isteyen bir yakın klasik bir tuzaktır. Eski numarasından arayıp doğrula.",
    },
    patterns: [
      /\b(numaram degisti|yeni numaram|bu numaradan yaziyorum|telefonum bozuldu)/g,
      /\b(my new number|new phone number|lost my phone)\b/g,
    ],
  },
];

const URL_PATTERN = /\b((https?:\/\/)?([a-z0-9-]+\.)+[a-z]{2,}(\/[^\s]*)?)/g;
const RISKY_TLDS = /\.(xyz|top|click|online|site|shop|info|live|icu|buzz|rest|cfd|sbs|monster|link|support|help)(\/|$)/;
const BRAND_WORDS = /(edevlet|e-devlet|turkiye-gov|ptt|yurtici|aras|mng|hepsijet|trendyol|ziraat|garanti|akbank|isbank|yapikredi|vakif|halkbank|paypal|apple|netflix|amazon|kargo|banka)/;
const OFFICIAL_DOMAINS = [
  "turkiye.gov.tr", "ptt.gov.tr", "gib.gov.tr", "sgk.gov.tr", "egm.gov.tr",
  "yurticikargo.com", "araskargo.com.tr", "mngkargo.com.tr", "hepsijet.com", "trendyol.com",
  "ziraatbank.com.tr", "garantibbva.com.tr", "akbank.com", "isbank.com.tr", "yapikredi.com.tr",
  "vakifbank.com.tr", "halkbank.com.tr", "paypal.com", "apple.com", "netflix.com", "amazon.com", "amazon.com.tr",
];

function linkFlags(folded: string, original: string, lang: Lang): RuleFlag | null {
  const risky: string[] = [];
  for (const m of folded.matchAll(URL_PATTERN)) {
    const url = m[0];
    // Skip things that only look like a domain because of a decimal number.
    if (/^\d+(\.\d+)+$/.test(url)) continue;
    const host = url.replace(/^https?:\/\//, "").split("/")[0];
    const isOfficial = OFFICIAL_DOMAINS.some((d) => host === d || host.endsWith("." + d));
    if (isOfficial) continue;
    const looksLikeBrand = BRAND_WORDS.test(host);
    const riskyTld = RISKY_TLDS.test(host + "/");
    const ipHost = /^\d{1,3}(\.\d{1,3}){3}$/.test(host);
    if (looksLikeBrand || riskyTld || ipHost) {
      risky.push(original.slice(m.index!, m.index! + url.length));
    }
  }
  if (risky.length === 0) return null;
  return {
    id: "lookalike_link",
    severity: "high",
    title: lang === "tr" ? "Taklit edilmiş olabilecek link" : "Link that may be a fake website",
    explanation:
      lang === "tr"
        ? "Bu adres resmi bir site değil ama bir kurumun ya da firmanın adını kullanıyor veya şüpheli bir uzantıya sahip. Linke tıklama; resmi uygulamadan kontrol et."
        : "This address is not an official website but uses a brand or institution name, or has a suspicious ending. Don't tap it; check through the official app.",
    matches: Array.from(new Set(risky)).slice(0, 3),
  };
}

export function runRules(text: string, lang: Lang): RuleFlag[] {
  const folded = fold(text);
  const flags: RuleFlag[] = [];
  for (const rule of RULES) {
    const matches = new Map<string, string>();
    for (const pattern of rule.patterns) {
      for (const m of folded.matchAll(pattern)) {
        const key = m[0].trim();
        if (!matches.has(key)) matches.set(key, text.slice(m.index!, m.index! + m[0].length).trim());
      }
    }
    if (matches.size > 0) {
      flags.push({
        id: rule.id,
        severity: rule.severity,
        title: rule.title[lang],
        explanation: rule.explanation[lang],
        matches: Array.from(matches.values()).slice(0, 3),
      });
    }
  }
  const link = linkFlags(folded, text, lang);
  if (link) flags.unshift(link);

  // A real one-time-code SMS ("Your code is 482913. Don't share it with anyone.")
  // mentions a code and secrecy too. If the message contains a code, warns not to
  // share it, asks for nothing back and has no risky link, it is a code notice.
  const hasCode = /\b\d{4,8}\b/.test(folded);
  const warnsNotToShare =
    /(kimseyle paylasma|kimseye (verme|soyleme)|paylasmayin|do not share|don'?t share|never share)/.test(folded);
  const asksForSomething =
    /\b(ilet\w*|gonder(in|iniz|)\b|yaz(in|iniz)\b|bildir(in|iniz)\b|send|forward|reply with|give (us|me)|tell us)/.test(folded);
  const isCodeNotice = hasCode && warnsNotToShare && !asksForSomething && !link &&
    !flags.some((f) => ["shortener", "payment", "threat", "investment", "prize", "new_number"].includes(f.id));
  const result = isCodeNotice ? flags.filter((f) => f.id !== "credentials" && f.id !== "secrecy") : flags;

  const order: Record<Severity, number> = { high: 0, medium: 1, low: 2 };
  return result.sort((a, b) => order[a.severity] - order[b.severity]);
}

export function riskFromFlags(flags: RuleFlag[]): RiskLevel {
  const weight: Record<Severity, number> = { high: 3, medium: 2, low: 1 };
  const score = flags.reduce((sum, f) => sum + weight[f.severity], 0);
  const hasHigh = flags.some((f) => f.severity === "high");
  if (score >= 5 || (hasHigh && flags.length >= 2)) return "high";
  if (score >= 2 || hasHigh) return "medium";
  return "low";
}
