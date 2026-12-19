/**
 * Patient-awareness library articles (Obstetrics & Gynecology).
 *
 * General educational content based on public guidance from WHO, ACOG and
 * NHS. It is awareness only, not diagnosis or treatment advice for a
 * specific patient; the department should review wording before launch and
 * can add the reviewing doctor's name per article.
 */

export type ArticleCategory = "pregnancy-birth" | "womens-health" | "checkups" | "awareness";

export const articleCategories: {
  value: ArticleCategory;
  label: { ar: string; en: string };
}[] = [
  { value: "pregnancy-birth", label: { ar: "الحمل والولادة", en: "Pregnancy & birth" } },
  { value: "womens-health", label: { ar: "صحة المرأة", en: "Women's health" } },
  { value: "checkups", label: { ar: "الفحوصات والمتابعة", en: "Checkups & follow-up" } },
  { value: "awareness", label: { ar: "التوعية", en: "Awareness" } },
];

export type Article = {
  slug: string;
  category: ArticleCategory;
  title: { ar: string; en: string };
  summary: { ar: string; en: string };
  body: { ar: string[]; en: string[] };
  imageUrl: string | null;
  source: { ar: string; en: string };
  reviewer: string | null;
  publishedAt: string | null;
  status: "sample" | "published";
  conditionTags: string[];
};

const img = (category: ArticleCategory) => `/images/article-${category}.svg`;

export const articles: Article[] = [
  {
    slug: "pregnancy-follow-up-visits",
    category: "pregnancy-birth",
    title: { ar: "متابعة الحمل: إمتى تزوري الطبيب؟", en: "Pregnancy follow-up: when to see your doctor" },
    summary: { ar: "جدول الزيارات والفحوصات الأساسية في كل ثلث من الحمل، وعلامات تستدعي التواصل فوراً.", en: "Visit schedule and key checks in each trimester, plus warning signs to report at once." },
    body: {
      ar: ["في الحمل الطبيعي تكون الزيارات عادة كل 4 أسابيع حتى الأسبوع 28، ثم كل أسبوعين حتى الأسبوع 36، ثم أسبوعياً حتى الولادة. في كل زيارة يُقاس الضغط والوزن ويُتابع نمو الجنين ونبضه.", "الفحوصات الأساسية تشمل تحاليل الدم وفصيلة الدم في البداية، سونار تحديد عمر الحمل، سونار تشوهات الجنين حول الأسبوع 20، وفحص سكر الحمل بين الأسبوعين 24 و28.", "تواصلي مع القسم فوراً عند نزيف، نزول ماء، قلة حركة الجنين، صداع شديد أو زغللة، أو ألم شديد بالبطن."],
      en: ["In an uncomplicated pregnancy visits are usually every 4 weeks until week 28, every 2 weeks until week 36, then weekly until birth. Blood pressure, weight, growth and fetal heartbeat are checked each time.", "Key tests include early blood work and blood group, a dating ultrasound, the anomaly scan around week 20, and gestational diabetes screening at weeks 24-28.", "Contact the department at once for bleeding, leaking fluid, reduced baby movements, severe headache or blurred vision, or severe abdominal pain."],
    },
    imageUrl: img("pregnancy-birth"),
    source: { ar: "إرشادات منظمة الصحة العالمية والكلية الأمريكية لأطباء النساء والتوليد (ACOG) لمتابعة الحمل", en: "WHO and ACOG antenatal care guidance" },
    reviewer: null,
    publishedAt: "2026-12-19",
    status: "published",
    conditionTags: ["متابعة حمل", "ولادة"],
  },
  {
    slug: "folic-acid-before-pregnancy",
    category: "pregnancy-birth",
    title: { ar: "حمض الفوليك قبل الحمل وأثناءه", en: "Folic acid before and during pregnancy" },
    summary: { ar: "ليه حمض الفوليك مهم قبل الحمل، والجرعة المعتادة، وإمتى تحتاجي جرعة أكبر بوصفة الطبيب.", en: "Why folic acid matters before pregnancy, the usual dose, and when a higher prescribed dose is needed." },
    body: {
      ar: ["حمض الفوليك يقلل خطر عيوب الأنبوب العصبي عند الجنين، وهي عيوب تتكون في أول أسابيع الحمل قبل ما تعرفي إنك حامل أصلاً، عشان كده البدء قبل الحمل مهم.", "الجرعة المعتادة 400 ميكروجرام يومياً من قبل الحمل حتى نهاية الأسبوع 12، مع أكل غني بالخضروات الورقية والبقوليات.", "بعض الحالات تحتاج جرعة أكبر بوصفة الطبيب فقط، مثل حمل سابق بعيب أنبوب عصبي أو أدوية معينة للصرع أو سكري قبل الحمل."],
      en: ["Folic acid reduces the risk of neural tube defects, which form in the first weeks of pregnancy before you may know you are pregnant, so starting before conception matters.", "The usual dose is 400 micrograms daily from before pregnancy until the end of week 12, alongside folate-rich foods such as leafy greens and legumes.", "Some women need a higher prescribed dose, for example after a previous neural tube defect pregnancy, with certain epilepsy medicines, or with pre-existing diabetes."],
    },
    imageUrl: img("pregnancy-birth"),
    source: { ar: "إرشادات منظمة الصحة العالمية وهيئة الخدمات الصحية البريطانية (NHS)", en: "WHO and NHS folic acid guidance" },
    reviewer: null,
    publishedAt: "2026-12-19",
    status: "published",
    conditionTags: ["متابعة حمل"],
  },
  {
    slug: "after-birth-recovery",
    category: "pregnancy-birth",
    title: { ar: "التعافي بعد الولادة: أول 6 أسابيع", en: "Recovery after birth: the first 6 weeks" },
    summary: { ar: "إيه الطبيعي بعد الولادة الطبيعية والقيصرية، وموعد زيارة ما بعد الولادة، وعلامات الخطر.", en: "What is normal after vaginal and caesarean birth, the postnatal visit, and danger signs." },
    body: {
      ar: ["النزيف بعد الولادة (النفاس) يقل تدريجياً خلال 4 إلى 6 أسابيع. الراحة والتغذية الجيدة وشرب الماء بيساعدوا على التعافي والرضاعة.", "زيارة ما بعد الولادة عادة بعد 6 أسابيع لمراجعة الجرح أو الغرز، الضغط، الحالة النفسية، ووسيلة تنظيم الأسرة المناسبة.", "راجعي القسم فوراً عند نزيف غزير، حرارة، ألم أو احمرار بالجرح، ألم بالساق، أو حزن شديد مستمر."],
      en: ["Postpartum bleeding (lochia) gradually decreases over 4 to 6 weeks. Rest, good nutrition and fluids support recovery and breastfeeding.", "The postnatal visit is usually at 6 weeks to review the wound or stitches, blood pressure, mood, and suitable contraception.", "Seek care at once for heavy bleeding, fever, wound pain or redness, leg pain, or persistent severe low mood."],
    },
    imageUrl: img("pregnancy-birth"),
    source: { ar: "إرشادات منظمة الصحة العالمية للرعاية بعد الولادة", en: "WHO postnatal care guidance" },
    reviewer: null,
    publishedAt: "2026-12-19",
    status: "published",
    conditionTags: ["بعد الولادة", "ولادة"],
  },
  {
    slug: "irregular-periods",
    category: "womens-health",
    title: { ar: "اضطراب الدورة الشهرية: أسباب ومتى تقلقي", en: "Irregular periods: causes and when to worry" },
    summary: { ar: "أشهر أسباب عدم انتظام الدورة، والفحوصات اللي بيطلبها الطبيب، وعلامات تستدعي الكشف.", en: "Common causes of irregular periods, tests your doctor may order, and signs that need a visit." },
    body: {
      ar: ["الدورة الطبيعية تأتي كل 21 إلى 35 يوماً. الاضطراب قد يرتبط بالتوتر وتغير الوزن وتكيس المبايض واضطراب الغدة الدرقية أو ارتفاع هرمون اللبن.", "الكشف عادة يشمل سونار على المبايض والرحم وتحاليل هرمونات حسب الحالة، والعلاج بيكون حسب السبب مش مجرد تنظيم للدورة.", "احجزي كشفاً عند غياب الدورة أكثر من 3 شهور، نزيف غزير أو بين الدورات، أو ألم شديد يعطلك عن حياتك اليومية."],
      en: ["A normal cycle comes every 21 to 35 days. Irregularity can relate to stress, weight change, polycystic ovaries, thyroid problems, or high prolactin.", "Assessment usually includes pelvic ultrasound and hormone tests as needed; treatment targets the cause, not just cycle regulation.", "Book a visit if periods stop for over 3 months, bleeding is heavy or between periods, or pain disrupts daily life."],
    },
    imageUrl: img("womens-health"),
    source: { ar: "إرشادات الكلية الأمريكية لأطباء النساء والتوليد (ACOG)", en: "ACOG guidance on abnormal uterine bleeding" },
    reviewer: null,
    publishedAt: "2026-12-19",
    status: "published",
    conditionTags: ["أمراض نساء"],
  },
  {
    slug: "cervical-screening",
    category: "checkups",
    title: { ar: "مسحة عنق الرحم: فحص بسيط بيحميكي", en: "Cervical screening: a simple test that protects you" },
    summary: { ar: "إيه هي المسحة، بتتعمل إمتى، وبتكشف إيه، وازاي تستعدي لها.", en: "What the smear test is, when to have it, what it detects, and how to prepare." },
    body: {
      ar: ["مسحة عنق الرحم فحص دوري بيكشف تغيرات مبكرة في خلايا عنق الرحم قبل ما تتحول لمشكلة خطيرة، وعلاجها في المرحلة دي بسيط وفعال جداً.", "الفحص يُنصح به عادة من سن 21 إلى 65 سنة بفواصل يحددها الطبيب حسب النتائج السابقة، وهو غير مؤلم غالباً وبياخد دقائق.", "تجنبي الفحص أثناء الدورة، وأبلغي الطبيب بأي نزيف بعد العلاقة الزوجية أو إفرازات غير معتادة مهما كانت نتيجة آخر مسحة."],
      en: ["Cervical screening detects early cell changes on the cervix before they become serious; treatment at that stage is simple and very effective.", "It is usually recommended from age 21 to 65 at intervals your doctor sets based on previous results. It takes minutes and is usually painless.", "Avoid screening during your period, and report bleeding after intercourse or unusual discharge whatever your last result was."],
    },
    imageUrl: img("checkups"),
    source: { ar: "إرشادات منظمة الصحة العالمية وهيئة الخدمات الصحية البريطانية (NHS) للفحص الدوري", en: "WHO and NHS cervical screening guidance" },
    reviewer: null,
    publishedAt: "2026-12-19",
    status: "published",
    conditionTags: ["أمراض نساء", "فحص دوري"],
  },
  {
    slug: "breast-awareness",
    category: "awareness",
    title: { ar: "الوعي بصحة الثدي والفحص الذاتي", en: "Breast awareness and self-checks" },
    summary: { ar: "ازاي تعرفي الطبيعي لجسمك، والتغيرات اللي تستدعي الكشف، ودور الماموجرام.", en: "Know what is normal for you, changes that need a visit, and the role of mammography." },
    body: {
      ar: ["المهم تعرفي شكل وملمس ثديك الطبيعي عشان تلاحظي أي تغيير جديد: كتلة، تغير في الجلد أو الحلمة، إفراز، أو ألم مستمر في مكان واحد.", "أغلب الكتل حميدة، لكن أي كتلة جديدة تستحق الكشف والسونار أو الماموجرام حسب السن، والاكتشاف المبكر بيفرق جداً في النتائج.", "الماموجرام الدوري يُنصح به عادة من سن الأربعين أو قبلها لو فيه تاريخ عائلي قوي، والطبيب يحدد الموعد المناسب لكِ."],
      en: ["Know how your breasts normally look and feel so you notice new changes: a lump, skin or nipple change, discharge, or persistent one-spot pain.", "Most lumps are benign, but any new lump deserves examination and ultrasound or mammography by age; early detection greatly improves outcomes.", "Routine mammography is usually advised from age 40, or earlier with a strong family history; your doctor will set your schedule."],
    },
    imageUrl: img("awareness"),
    source: { ar: "إرشادات منظمة الصحة العالمية للتوعية بسرطان الثدي", en: "WHO breast cancer awareness guidance" },
    reviewer: null,
    publishedAt: "2026-12-19",
    status: "published",
    conditionTags: ["أمراض نساء", "فحص دوري"],
  },
];

export function categoryLabel(category: ArticleCategory, language: "ar" | "en"): string {
  return articleCategories.find((c) => c.value === category)?.label[language] ?? category;
}

export function articleBySlug(slug: string): Article | undefined {
  return articles.find((a) => a.slug === slug);
}

export function relatedArticles(article: Article, limit = 3): Article[] {
  const sameCategory = articles.filter(
    (a) => a.slug !== article.slug && a.category === article.category,
  );
  const rest = articles.filter((a) => a.slug !== article.slug && a.category !== article.category);
  return [...sameCategory, ...rest].slice(0, limit);
}

/** First article relevant to a patient's condition/status, if any. */
export function articleForCondition(status: string): Article | undefined {
  return articles.find((a) => a.conditionTags.includes(status));
}
