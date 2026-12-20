// Form definitions. They mirror backend/src/lib/shapes.js.
const f = (name, type, en, ar, extra) => ({ name, type, label: [en, ar], ...extra });
const under = (prefix, fields) => fields.map((x) => ({ ...x, name: `${prefix}.${x.name}` }));
const heading = f("heading", "text", "Heading", "العنوان");
const body = f("text", "textarea", "Text", "النص");
const title = f("title", "text", "Title", "العنوان");
const button = f("button", "text", "Button label", "نص الزر");
const image = f("image", "image", "Image", "الصورة");

const NAV = [
  ["home", "Home", "الرئيسية"], ["about", "About", "من نحن"], ["why", "Why", "المميزات"],
  ["varieties", "Varieties", "الأصناف"], ["markets", "Markets", "الأسواق"], ["contact", "Contact", "التواصل"],
];

export const CONTENT_GROUPS = [
  {
    key: "hero", label: ["Hero", "الواجهة"],
    fields: under("hero", [
      f("title", "text", "Headline", "العنوان الرئيسي"), body, button,
      f("image", "image", "Background image", "صورة الخلفية"),
    ]),
  },
  {
    key: "about", label: ["About", "من نحن"],
    fields: [
      ...under("about", [heading, body, button]),
      f("vision.title", "text", "Vision title", "عنوان الرؤية"), f("vision.text", "textarea", "Vision text", "نص الرؤية"),
      f("mission.title", "text", "Mission title", "عنوان الرسالة"), f("mission.text", "textarea", "Mission text", "نص الرسالة"),
      f("slogan.title", "text", "Slogan", "الشعار النصي"), f("slogan.subtitle", "text", "Slogan subtitle", "العنوان الفرعي"),
    ],
  },
  {
    key: "numbers", label: ["Numbers", "الأرقام"],
    fields: [
      f("numbers", "group", "Numbers", "الأرقام", { fields: [f("value", "text", "Value", "القيمة"), f("label", "text", "Label", "الوصف")] }),
      f("bento.image1", "image", "First photo", "الصورة الأولى"),
      f("bento.catalog.title", "text", "Catalog card title", "عنوان بطاقة الكتالوج", { help: ["The big number is the count of published varieties.", "الرقم الكبير هو عدد الأصناف المنشورة."] }),
      f("bento.catalog.text", "textarea", "Catalog card text", "نص بطاقة الكتالوج"),
      f("bento.image2", "image", "Second photo", "الصورة الثانية"),
      f("bento.since.year", "num", "Year", "السنة"),
      f("bento.since.title", "text", "Year card title", "عنوان بطاقة السنة"),
      f("bento.since.text", "textarea", "Year card text", "نص بطاقة السنة"),
    ],
  },
  { key: "why", label: ["Why Sunrise", "المميزات"], fields: under("why", [heading, body, image]) },
  {
    key: "varieties", label: ["Varieties intro", "مقدمة الأصناف"],
    fields: [
      f("varieties.headingTemplate", "text", "Heading", "العنوان", { help: ["{c} is replaced by the crop name.", "{c} يُستبدل باسم المحصول."] }),
      f("varieties.text", "textarea", "Text", "النص"),
    ],
  },
  { key: "markets", label: ["Markets", "الأسواق"], fields: under("markets", [heading, body, image]) },
  {
    key: "contact", label: ["Contact", "التواصل"],
    fields: [
      ...under("contact", [heading, body]),
      f("contact.hq", "textarea", "Headquarters line", "سطر المقر"),
      f("contact.countries", "textlist", "Country choices", "خيارات الدولة"),
    ],
  },
  {
    key: "nav", label: ["Menu and footer", "القائمة والتذييل"],
    fields: [
      ...NAV.map(([key, en, ar]) => f(`nav.${key}`, "text", `Menu: ${en}`, `القائمة: ${ar}`)),
      f("footer.description", "textarea", "Footer description", "وصف التذييل"),
      f("footer.siteTitle", "text", "Footer links title", "عنوان روابط التذييل"),
      f("footer.cropsTitle", "text", "Footer crops title", "عنوان محاصيل التذييل"),
      f("footer.copyright", "text", "Copyright line", "سطر الحقوق"),
    ],
  },
];

const mailMode = (v) => v.mail?.mode || (v.mail?.host ? "smtp" : "app");

export const SETTINGS_GROUPS = [
  {
    key: "general", label: ["General", "عام"],
    fields: [
      f("siteName", "text", "Site name", "اسم الموقع"), f("logo", "image", "Logo", "الشعار"),
      f("email", "str", "Public email", "البريد المعروض"),
      ...["facebook", "linkedin", "instagram", "youtube", "x", "whatsapp"].map((s) => f(`social.${s}`, "url", `${s} link`, `رابط ${s}`)),
    ],
  },
  {
    key: "seo", label: ["SEO", "محركات البحث"],
    fields: under("seo", [
      f("title", "text", "Page title", "عنوان الصفحة"), f("description", "textarea", "Description", "الوصف"),
      f("ogImage", "image", "Share image", "صورة المشاركة"), f("noindex", "bool", "Hide from search engines", "إخفاء من محركات البحث"),
    ]),
  },
  {
    key: "pixels", label: ["Tracking", "التتبع"],
    fields: under("pixels", [
      f("enabled", "bool", "Enable tracking", "تفعيل التتبع"), f("metaPixelId", "str", "Meta Pixel ID", "معرف Meta Pixel"),
      f("ga4Id", "str", "GA4 ID (G-…)", "معرف GA4"), f("gtmId", "str", "Tag Manager ID (GTM-…)", "معرف Tag Manager"),
    ]),
  },
  {
    key: "mail", label: ["Email", "البريد"], test: "email",
    fields: [
      f("mail.enabled", "bool", "Email me new messages", "أرسل الرسائل الجديدة بالبريد"),
      f("mail.to", "str", "Send messages to", "أرسل الرسائل إلى", { help: ["Empty: the public email is used.", "فارغ: يُستخدم البريد المعروض."] }),
      f("mail.mode", "choice", "Send with", "الإرسال عبر", {
        options: [{ value: "app", label: ["Gmail app password", "كلمة مرور تطبيق Gmail"] }, { value: "smtp", label: ["SMTP server", "خادم SMTP"] }],
        fallback: (v) => (v.mail?.host ? "smtp" : "app"),
      }),
      f("mail.user", "str", "Gmail address", "عنوان Gmail", { when: (v) => mailMode(v) === "app" }),
      f("secrets.smtpPassword", "secret", "App password", "كلمة مرور التطبيق", {
        when: (v) => mailMode(v) === "app",
        help: ["Google Account → Security → 2-Step Verification → App passwords. Your normal password will not work.", "حساب Google ← الأمان ← التحقق بخطوتين ← كلمات مرور التطبيقات. كلمة المرور العادية لا تعمل."],
      }),
      f("mail.host", "str", "SMTP host", "خادم SMTP", { when: (v) => mailMode(v) === "smtp" }),
      f("mail.port", "num", "Port", "المنفذ", { when: (v) => mailMode(v) === "smtp" }),
      f("mail.secure", "bool", "Use SSL (port 465)", "استخدم SSL (منفذ 465)", { when: (v) => mailMode(v) === "smtp" }),
      f("mail.user", "str", "SMTP user", "مستخدم SMTP", { when: (v) => mailMode(v) === "smtp" }),
      f("secrets.smtpPassword", "secret", "SMTP password", "كلمة مرور SMTP", { when: (v) => mailMode(v) === "smtp" }),
      f("mail.fromName", "str", "Sender name", "اسم المرسل"),
    ],
  },
  {
    key: "telegram", label: ["Telegram", "تيليجرام"], test: "telegram",
    fields: [
      f("telegram.enabled", "bool", "Send new messages to Telegram", "أرسل الرسائل الجديدة إلى تيليجرام"),
      f("secrets.telegramToken", "secret", "Bot token", "رمز البوت", { help: ["Create a bot with @BotFather, then send it a message.", "أنشئ بوتًا عبر @BotFather ثم أرسل له رسالة."] }),
      f("telegram.chatIds", "str", "Chat IDs (comma separated)", "معرفات المحادثة (مفصولة بفواصل)", { help: ["Open api.telegram.org/bot<token>/getUpdates to find chat.id.", "افتح api.telegram.org/bot<token>/getUpdates لمعرفة chat.id."] }),
    ],
  },
];

const published = f("published", "bool", "Published", "منشور");
const highlight = f("highlight", "bool", "Highlight (green card)", "تمييز (بطاقة خضراء)");

export const RESOURCES = {
  features: { title: "title", fields: [title, body, f("icon", "icon", "Icon", "الأيقونة"), highlight, published] },
  crops: {
    title: "name", image: (d) => d.photos?.[0],
    fields: [
      f("name", "text", "Name", "الاسم"),
      f("photos", "images", "Photos", "الصور", { help: ["Varieties without their own photo rotate through these.", "الأصناف بدون صورة خاصة تتناوب على هذه الصور."] }),
      published,
    ],
  },
  varieties: {
    title: "name",
    // Same fallback as the site: own photo, else the crop's photos in turn.
    image: (d, crop, index) => d.image || crop?.photos?.[index % (crop.photos.length || 1)],
    fields: [
      f("crop", "select", "Crop", "المحصول"), f("name", "text", "Name", "الاسم"),
      f("sub", "text", "Subtitle", "عنوان فرعي"), f("desc", "textarea", "Description", "الوصف"),
      f("seasons", "seasons", "Growing seasons", "العروات"), f("traits", "textlist", "Traits", "الصفات"),
      f("type", "text", "Type", "النوع"), f("note", "text", "Note", "ملاحظة"), f("badge", "text", "Badge", "الشارة"),
      f("iraq", "bool", "Available in Iraq", "متوفر في العراق"),
      f("image", "image", "Own photo (optional)", "صورة خاصة (اختياري)"), published,
    ],
  },
  regions: { title: "name", fields: [f("name", "text", "Region", "المنطقة"), f("countries", "textarea", "Countries", "الدول"), highlight, published] },
};
