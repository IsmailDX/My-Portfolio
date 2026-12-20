// Built-in "item" text for the skills inventory, keyed by normalised skill
// name. A skill card's own Description fields in Sanity take priority, so
// these only fill in what the Studio leaves empty.

type Bilingual = { en: string; ar: string };
export type SkillLore = { kind: Bilingual; effect: Bilingual };

const KIND = {
  framework: { en: "Framework", ar: "إطار عمل" },
  library: { en: "Library", ar: "مكتبة" },
  components: { en: "Component library", ar: "مكتبة مكونات" },
  language: { en: "Programming language", ar: "لغة برمجة" },
  styling: { en: "Styling", ar: "تنسيق" },
  markup: { en: "Markup language", ar: "لغة ترميز" },
  analytics: { en: "Analytics tool", ar: "أداة تحليل" },
  discipline: { en: "Discipline", ar: "مجال" },
  tool: { en: "Tool", ar: "أداة" },
  cloud: { en: "Cloud platform", ar: "منصة سحابية" },
  database: { en: "Database", ar: "قاعدة بيانات" },
} satisfies Record<string, Bilingual>;

/** Lower-case, letters/digits/+ only: "Next.js", "NextJS" -> "nextjs". */
export const normaliseSkill = (value: string) =>
  value.toLowerCase().replace(/[^a-z0-9+]/g, "");

const LORE: Record<string, SkillLore> = {
  nextjs: {
    kind: KIND.framework,
    effect: {
      en: "React framework for production: server rendering, static pages and API routes in one. This very site is forged with it.",
      ar: "إطار عمل React للمواقع الإنتاجية: عرض من الخادم وصفحات ثابتة وواجهات API في مكان واحد. هذا الموقع نفسه مبني به.",
    },
  },
  react: {
    kind: KIND.library,
    effect: {
      en: "Component-based library for building user interfaces. Breaks any screen into small, reusable pieces.",
      ar: "مكتبة لبناء واجهات المستخدم بالمكونات. تقسّم أي شاشة إلى أجزاء صغيرة قابلة لإعادة الاستخدام.",
    },
  },
  typescript: {
    kind: KIND.language,
    effect: {
      en: "JavaScript with static types. Catches errors before they reach users and keeps large codebases steady.",
      ar: "جافاسكربت مع أنواع ثابتة. تكشف الأخطاء قبل أن تصل إلى المستخدمين وتحافظ على تماسك المشاريع الكبيرة.",
    },
  },
  javascript: {
    kind: KIND.language,
    effect: {
      en: "The language of the browser. Brings every page to life, and with Node.js, runs on servers too.",
      ar: "لغة المتصفح. تبث الحياة في كل صفحة، وتعمل على الخوادم أيضاً مع Node.js.",
    },
  },
  tailwindcss: {
    kind: KIND.styling,
    effect: {
      en: "Utility classes applied straight in the markup. Grants swift, consistent and responsive styling.",
      ar: "فئات تنسيق تُكتب مباشرة في الشيفرة. تمنح تصميماً سريعاً ومتناسقاً ومتجاوباً.",
    },
  },
  chakraui: {
    kind: KIND.components,
    effect: {
      en: "Accessible React components with a theme system. Speeds up building consistent interfaces.",
      ar: "مكونات React سهلة الوصول مع نظام سمات. تسرّع بناء واجهات متناسقة.",
    },
  },
  css: {
    kind: KIND.styling,
    effect: {
      en: "Shapes the look of the web: layout, colour and motion. Mastery shows in responsive layouts and smooth animation.",
      ar: "يشكّل مظهر الويب: التخطيط والألوان والحركة. يظهر إتقانه في التصاميم المتجاوبة والحركات السلسة.",
    },
  },
  html: {
    kind: KIND.markup,
    effect: {
      en: "The structure beneath every page. Semantic markup keeps sites accessible and easy for search engines to read.",
      ar: "البنية التي تقوم عليها كل صفحة. الترميز الدلالي يجعل المواقع سهلة الوصول ومفهومة لمحركات البحث.",
    },
  },
  bootstrap: {
    kind: KIND.styling,
    effect: {
      en: "Classic CSS framework of ready-made components and a responsive grid.",
      ar: "إطار CSS كلاسيكي بمكونات جاهزة وشبكة متجاوبة.",
    },
  },
  tableau: {
    kind: KIND.analytics,
    effect: {
      en: "Turns raw data into interactive dashboards and charts that tell a clear story.",
      ar: "يحوّل البيانات الخام إلى لوحات ورسوم تفاعلية تروي قصة واضحة.",
    },
  },
  machinelearning: {
    kind: KIND.discipline,
    effect: {
      en: "Training models that learn patterns from data to classify, predict and recognise.",
      ar: "تدريب نماذج تتعلم الأنماط من البيانات لتصنّف وتتنبأ وتتعرّف.",
    },
  },
  excel: {
    kind: KIND.tool,
    effect: {
      en: "Spreadsheets for quick analysis, data cleaning and reporting.",
      ar: "جداول بيانات للتحليل السريع وتنظيف البيانات وإعداد التقارير.",
    },
  },
  python: {
    kind: KIND.language,
    effect: {
      en: "Versatile language for data analysis, machine learning, scripting and backends.",
      ar: "لغة متعددة الاستخدامات لتحليل البيانات وتعلم الآلة والبرمجة النصية والخوادم.",
    },
  },
  scikitlearn: {
    kind: KIND.library,
    effect: {
      en: "Python library of classic machine learning: classification, regression and clustering.",
      ar: "مكتبة بايثون لخوارزميات تعلم الآلة الكلاسيكية: التصنيف والانحدار والتجميع.",
    },
  },
  pandas: {
    kind: KIND.library,
    effect: {
      en: "Python library for loading, cleaning and analysing tables of data.",
      ar: "مكتبة بايثون لتحميل جداول البيانات وتنظيفها وتحليلها.",
    },
  },
  flutter: {
    kind: KIND.framework,
    effect: {
      en: "Google's toolkit for building mobile apps for iOS and Android from one codebase.",
      ar: "أداة Google لبناء تطبيقات iOS وAndroid من شيفرة واحدة.",
    },
  },
  reactnative: {
    kind: KIND.framework,
    effect: {
      en: "Builds native iOS and Android apps with React.",
      ar: "يبني تطبيقات iOS وAndroid أصلية باستخدام React.",
    },
  },
  aws: {
    kind: KIND.cloud,
    effect: {
      en: "Amazon's cloud. Hosting, servers and file storage with S3, summoned on demand.",
      ar: "سحابة أمازون. استضافة وخوادم وتخزين ملفات عبر S3 عند الطلب.",
    },
  },
  mongodb: {
    kind: KIND.database,
    effect: {
      en: "Document database that stores flexible, JSON-like records.",
      ar: "قاعدة بيانات مستندات تخزّن سجلات مرنة بصيغة شبيهة بـ JSON.",
    },
  },
  mysql: {
    kind: KIND.database,
    effect: {
      en: "Relational database for structured data, queried with SQL.",
      ar: "قاعدة بيانات علائقية للبيانات المنظمة، تُستعلم بلغة SQL.",
    },
  },
  "c++": {
    kind: KIND.language,
    effect: {
      en: "Compiled language built for raw performance, close to the hardware.",
      ar: "لغة مُترجمة صُممت للأداء العالي وقريبة من العتاد.",
    },
  },
  java: {
    kind: KIND.language,
    effect: {
      en: "Object-oriented language behind enterprise systems and Android apps.",
      ar: "لغة كائنية التوجه تقوم عليها أنظمة المؤسسات وتطبيقات Android.",
    },
  },
};

export const skillLore = (name: string): SkillLore | undefined =>
  LORE[normaliseSkill(name)];

/** Words to look for in job descriptions and project text, per skill.
 * `exclude` is removed from the text first (so "React Native" doesn't count
 * as React, or "Tailwind CSS" as CSS). */
const MATCHERS: Record<string, { terms: string[]; exclude?: string[] }> = {
  nextjs: { terms: ["next.js", "nextjs", "next js"] },
  react: { terms: ["react"], exclude: ["react native"] },
  tailwindcss: { terms: ["tailwind"] },
  chakraui: { terms: ["chakra"] },
  css: { terms: ["css"], exclude: ["tailwind css", "tailwindcss"] },
  machinelearning: { terms: ["machine learning", "tensorflow", "opencv"] },
  scikitlearn: { terms: ["scikit-learn", "scikit learn", "sklearn"] },
  mongodb: { terms: ["mongodb", "mongo db"] },
  aws: { terms: ["aws", "s3"] },
  "c++": { terms: ["c++"] },
};

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Does this text mention the skill? Whole-word, case-insensitive. */
export function mentionsSkill(name: string, text: string) {
  const key = normaliseSkill(name);
  const matcher = MATCHERS[key] ?? { terms: [name.toLowerCase()] };
  let haystack = ` ${text.toLowerCase()} `;
  for (const phrase of matcher.exclude ?? []) haystack = haystack.split(phrase).join(" ");
  return matcher.terms.some((term) =>
    new RegExp(`(^|[^a-z0-9+])${escapeRegExp(term)}(?=$|[^a-z0-9+])`).test(haystack)
  );
}
