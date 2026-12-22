// Form definitions. They mirror backend/src/lib/shapes.js.
const f = (name, type, en, ar, extra) => ({ name, type, label: [en, ar], ...extra });
const under = (prefix, fields) => fields.map((x) => ({ ...x, name: `${prefix}.${x.name}` }));
const heading = f("heading", "text", "Heading", "العنوان");
const body = f("text", "textarea", "Text", "النص");
const title = f("title", "text", "Title", "العنوان");
const button = f("button", "text", "Button label", "نص الزر");
const image = f("image", "image", "Image", "الصورة");

// The small tag above a section's heading is the same text as its menu link.
const menu = (key) => f(`nav.${key}`, "text", "Menu label", "الاسم في القائمة", {
  help: ["Used in the menu, the footer links and the small tag above the heading.", "يظهر في القائمة وروابط التذييل وفوق عنوان القسم."],
});
const part = (en, ar, fields) => ({ label: [en, ar], fields });

/**
 * One entry per website section, in page order. Each is a dashboard tab of its own.
 * `resource` shows that collection under the fields; `links` points to related tabs.
 */
export const SECTIONS = {
  hero: {
    hint: ["The first screen of the website.", "أول شاشة في الموقع."],
    parts: [
      part("Text", "النصوص", under("hero", [f("title", "text", "Headline", "العنوان الرئيسي"), body, button])),
      part("Background", "الخلفية", under("hero", [f("image", "image", "Background image", "صورة الخلفية")])),
      part("Menu", "القائمة", [f("nav.home", "text", "Menu label", "الاسم في القائمة")]),
    ],
  },
  about: {
    hint: ["Introduction, vision, mission and slogan.", "المقدمة والرؤية والرسالة والشعار النصي."],
    parts: [
      part("Introduction", "المقدمة", [menu("about"), ...under("about", [heading, body, button])]),
      part("Vision", "الرؤية", under("vision", [title, body])),
      part("Mission", "الرسالة", under("mission", [title, body])),
      part("Slogan", "الشعار النصي", under("slogan", [title, f("subtitle", "text", "Subtitle", "العنوان الفرعي")])),
    ],
  },
  numbers: {
    hint: ["The figures and photo cards at the end of the About section.", "الأرقام وبطاقات الصور في نهاية قسم من نحن."],
    parts: [
      part("Numbers", "الأرقام", [
        f("numbers", "group", "Numbers", "الأرقام", { fields: [f("value", "text", "Value", "القيمة"), f("label", "text", "Label", "الوصف")] }),
      ]),
      part("Photos", "الصور", under("bento", [f("image1", "image", "First photo", "الصورة الأولى"), f("image2", "image", "Second photo", "الصورة الثانية")])),
      part("Catalog card", "بطاقة الكتالوج", under("bento.catalog", [
        { ...title, help: ["The big number is the count of published varieties.", "الرقم الكبير هو عدد الأصناف المنشورة."] }, body,
      ])),
      part("Year card", "بطاقة السنة", under("bento.since", [f("year", "num", "Year", "السنة"), title, body])),
    ],
  },
  why: {
    hint: ["The dark section with the feature cards.", "القسم الداكن مع بطاقات المميزات."],
    parts: [part("Text and photo", "النصوص والصورة", [menu("why"), ...under("why", [heading, body, image])])],
    resource: "features",
  },
  catalog: {
    hint: ["The heading above the crop tabs. Crops and varieties are edited in the Catalog.", "العنوان فوق تبويبات المحاصيل. المحاصيل والأصناف تُعدّل من الكتالوج."],
    parts: [part("Text", "النصوص", [
      menu("varieties"),
      f("varieties.headingTemplate", "text", "Heading", "العنوان", { help: ["{c} is replaced by the crop name.", "{c} يُستبدل باسم المحصول."] }),
      f("varieties.text", "textarea", "Text", "النص"),
    ])],
    links: ["crops", "varieties"],
  },
  markets: {
    hint: ["The markets heading, background and region cards.", "عنوان الأسواق وخلفيتها وبطاقات المناطق."],
    parts: [part("Text and background", "النصوص والخلفية", [menu("markets"), ...under("markets", [heading, body, image])])],
    resource: "regions",
  },
  contact: {
    hint: ["The text beside the contact form and the form's country list. The public email is in Settings.", "النص بجانب نموذج التواصل وقائمة الدول. البريد المعروض في الإعدادات."],
    parts: [
      part("Text", "النصوص", [menu("contact"), ...under("contact", [heading, body]), f("contact.hq", "textarea", "Headquarters line", "سطر المقر")]),
      part("Form", "النموذج", [f("contact.countries", "textlist", "Country choices", "خيارات الدولة")]),
    ],
    links: ["settings"],
  },
  footer: {
    hint: ["The bottom of the page. Its logo and social links are in Settings.", "أسفل الصفحة. الشعار وروابط التواصل في الإعدادات."],
    parts: [part("Text", "النصوص", under("footer", [
      f("description", "textarea", "Description", "الوصف"),
      f("siteTitle", "text", "Links column title", "عنوان عمود الروابط"),
      f("cropsTitle", "text", "Crops column title", "عنوان عمود المحاصيل"),
      f("copyright", "text", "Copyright line", "سطر الحقوق"),
    ]))],
    links: ["settings"],
  },
};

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
