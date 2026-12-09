import type { Lang } from "./rules";

export const STRINGS = {
  en: {
    tagline: "Got a strange message? Paste it here.",
    intro:
      "Uyanık checks SMS, e-mail and WhatsApp messages for scam signs and explains them in plain words, with clear next steps.",
    placeholder: "Paste the message you received here...",
    check: "Check this message",
    checking: "Checking...",
    clear: "Clear",
    tryExample: "Try an example:",
    examples: ["Fake delivery SMS", "Bank code request", "\"New number\" family scam", "Prize link", "Normal message"],
    privacyTitle: "Your privacy",
    privacy: [
      "Nothing you paste is stored.",
      "Phone numbers, IBANs, card numbers, e-mails and ID numbers are masked before the AI sees the message.",
      "Links are never opened or visited.",
    ],
    risk: { high: "High risk", medium: "Be careful", low: "Low risk" },
    riskHint: {
      high: "This looks like a scam. Don't tap links, don't pay and don't share codes.",
      medium: "Some warning signs. Check through an official channel before doing anything.",
      low: "No common scam signs found. Still, trust your instincts.",
    },
    aiSummary: "What the AI thinks",
    flagsTitle: "Warning signs",
    ruleFound: "Found:",
    stepsTitle: "What to do now",
    defaultSteps: {
      high: [
        "Don't tap any link and don't reply.",
        "Never share passwords, SMS codes or card details.",
        "Check through the official app or website, or call the official number yourself.",
        "If you already shared information or paid, call your bank right away.",
      ],
      medium: [
        "Don't act in a hurry.",
        "Open the official app or website yourself instead of using the link.",
        "Ask someone you trust before sending money or information.",
      ],
      low: ["No action needed. If something still feels wrong, ask someone you trust."],
    },
    maskedNote: "Masked before AI:",
    maskLabels: {
      EMAIL: "e-mail", IBAN: "IBAN", CARD: "card no.", ID: "ID no.", PHONE: "phone", LINK_PARAMS: "link details",
    } as Record<string, string>,
    aiOff: "AI explanation is not available right now, so this result comes from Uyanık's built-in rule checker.",
    ruleOnly: "Checked by Uyanık's built-in rule engine: transparent, offline-style checks with no data sent to any AI service.",
    limitTitle: "What Uyanık can't do",
    limits:
      "Uyanık is a helper, not a guarantee. New scams can look clean, and real messages can look suspicious. It does not visit links or verify senders. When money or accounts are involved, always confirm through an official channel. In an emergency, call 112.",
    errors: {
      empty: "Paste a message first.",
      too_long: "That message is too long (max 3000 characters).",
      rate_limited: "Too many checks in a short time. Please wait a minute.",
      generic: "Something went wrong. Please try again.",
    } as Record<string, string>,
    footer: "Built for SafeSpace Hacks 2026. Open source.",
  },
  tr: {
    tagline: "Garip bir mesaj mı geldi? Buraya yapıştır.",
    intro:
      "Uyanık; SMS, e-posta ve WhatsApp mesajlarındaki dolandırıcılık işaretlerini bulur, sade bir dille anlatır ve ne yapman gerektiğini söyler.",
    placeholder: "Gelen mesajı buraya yapıştır...",
    check: "Mesajı kontrol et",
    checking: "Kontrol ediliyor...",
    clear: "Temizle",
    tryExample: "Bir örnek dene:",
    examples: ["Sahte kargo SMS'i", "Banka kodu isteği", "\"Yeni numaram\" tuzağı", "Ödül linki", "Normal mesaj"],
    privacyTitle: "Gizliliğin",
    privacy: [
      "Yapıştırdığın hiçbir şey kaydedilmez.",
      "Telefon, IBAN, kart numarası, e-posta ve kimlik numarası, mesaj yapay zekaya gitmeden önce gizlenir.",
      "Linkler asla açılmaz, ziyaret edilmez.",
    ],
    risk: { high: "Yüksek risk", medium: "Dikkatli ol", low: "Düşük risk" },
    riskHint: {
      high: "Bu bir dolandırıcılık gibi görünüyor. Linke tıklama, ödeme yapma, kod paylaşma.",
      medium: "Bazı uyarı işaretleri var. Bir şey yapmadan önce resmi kanaldan kontrol et.",
      low: "Bilinen dolandırıcılık işaretleri bulunmadı. Yine de içgüdülerine güven.",
    },
    aiSummary: "Yapay zekanın yorumu",
    flagsTitle: "Uyarı işaretleri",
    ruleFound: "Bulunan:",
    stepsTitle: "Şimdi ne yapmalısın?",
    defaultSteps: {
      high: [
        "Hiçbir linke tıklama, cevap verme.",
        "Şifre, SMS kodu ya da kart bilgisini asla paylaşma.",
        "Resmi uygulama veya siteden kontrol et ya da resmi numarayı kendin ara.",
        "Bilgi verdiysen ya da ödeme yaptıysan hemen bankanı ara.",
      ],
      medium: [
        "Aceleyle hareket etme.",
        "Linki kullanmak yerine resmi uygulamayı ya da siteyi kendin aç.",
        "Para ya da bilgi göndermeden önce güvendiğin birine danış.",
      ],
      low: ["Bir şey yapmana gerek yok. İçine yine de sinmiyorsa güvendiğin birine sor."],
    },
    maskedNote: "Yapay zekadan önce gizlenenler:",
    maskLabels: {
      EMAIL: "e-posta", IBAN: "IBAN", CARD: "kart no", ID: "kimlik no", PHONE: "telefon", LINK_PARAMS: "link ayrıntısı",
    } as Record<string, string>,
    aiOff: "Yapay zeka açıklaması şu an kullanılamıyor; bu sonuç Uyanık'ın yerleşik kural denetiminden geliyor.",
    ruleOnly: "Uyanık'ın yerleşik kural motoruyla kontrol edildi: şeffaf kurallar, hiçbir veri bir yapay zeka servisine gönderilmedi.",
    limitTitle: "Uyanık neyi yapamaz?",
    limits:
      "Uyanık bir yardımcıdır, garanti vermez. Yeni dolandırıcılıklar temiz görünebilir, gerçek mesajlar da şüpheli görünebilir. Linkleri ziyaret etmez, göndereni doğrulamaz. İşin içinde para ya da hesap varsa her zaman resmi kanaldan doğrula. Acil durumda 112'yi ara.",
    errors: {
      empty: "Önce bir mesaj yapıştır.",
      too_long: "Mesaj çok uzun (en fazla 3000 karakter).",
      rate_limited: "Kısa sürede çok fazla kontrol yapıldı. Bir dakika bekle.",
      generic: "Bir şeyler ters gitti. Tekrar dene.",
    } as Record<string, string>,
    footer: "SafeSpace Hacks 2026 için yapıldı. Açık kaynak.",
  },
} satisfies Record<Lang, unknown>;

// All examples are synthetic. Names, numbers and links are made up.
export const EXAMPLES: string[] = [
  "PTT: Gonderiniz adres bilgisi eksik oldugu icin depoda bekletilmektedir. 24 saat icinde guncellemezseniz iade edilecektir. Guncellemek icin: https://ptt-kargo-takip.xyz/tr",
  "Sayın müşterimiz, hesabınız güvenlik nedeniyle askıya alınmıştır. Hesabınızı açmak için size gelen SMS doğrulama kodunu bu numaraya iletin. Bu işlemi kimseyle paylaşmayın.",
  "Anne numaram değişti bu yeni numaram. Acil 2.500 TL lazım akşama veririm, IBAN atıyorum: TR12 0006 1000 0000 1234 5678 90",
  "Congratulations! You've won a $1,000 gift card in our monthly draw. Claim it within 24 hours: bit.ly/claim-prize-now",
  "Merhaba, yarınki proje toplantısı 14:00'te kütüphanede. Notları getirmeyi unutma, görüşürüz!",
];
