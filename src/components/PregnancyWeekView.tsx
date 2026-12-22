import { useEffect, useState } from "react";
import { Baby, HeartPulse, ListChecks } from "lucide-react";
import { usePreferences } from "@/components/Preferences";

type WeekInfo = {
  until: number;
  size: string;
  baby: string;
  you: string;
  next: string;
};

const WEEK_INFO: WeekInfo[] = [
  {
    until: 7,
    size: "حبة توت صغيرة",
    baby: "القلب يبدأ في النبض والأعضاء الأساسية تتكوّن.",
    you: "قد تشعرين بغثيان وتعب وحساسية للروائح.",
    next: "احجزي أول زيارة متابعة وابدئي حمض الفوليك.",
  },
  {
    until: 11,
    size: "حبة ليمون صغيرة",
    baby: "الأصابع والأطراف تتشكّل ويتحرك الجنين حركات صغيرة.",
    you: "الغثيان قد يزيد، ويفضّل وجبات صغيرة متكررة.",
    next: "سونار وفحوصات الثلث الأول حسب خطة طبيبك.",
  },
  {
    until: 15,
    size: "تفاحة",
    baby: "الملامح توضح أكثر ويبدأ الجنين في البلع والحركة.",
    you: "الطاقة تتحسّن غالباً ويقل الغثيان تدريجياً.",
    next: "متابعة دورية وفحوصات الثلث الثاني.",
  },
  {
    until: 19,
    size: "ثمرة أفوكادو",
    baby: "السمع يتطوّر والعضلات والعظام تقوى.",
    you: "قد تبدئين الإحساس بحركات خفيفة تشبه الرفرفة.",
    next: "سونار تفصيلي في منتصف الحمل حسب الموعد.",
  },
  {
    until: 23,
    size: "موزة",
    baby: "الجلد يتكوّن والجنين يستجيب للأصوات حوله.",
    you: "البطن يظهر بوضوح وقد تشعرين بشدّ في الظهر.",
    next: "فحص سكّر الحمل ومتابعة ضغط الدم.",
  },
  {
    until: 27,
    size: "رأس قرنبيط",
    baby: "العينان تبدآن في التفتّح والرئتان تتطوّران.",
    you: "الحركات تصبح أوضح، وانتبهي لآلام الظهر والتورّم.",
    next: "متابعة نمو الجنين وفحوصات الدم المطلوبة.",
  },
  {
    until: 31,
    size: "باذنجانة",
    baby: "العينان تفتحان ويزداد الوزن بسرعة.",
    you: "النوم قد يصبح أصعب وقد تشعرين بضيق نفس خفيف.",
    next: "زيارات كل أسبوعين، ولاحظي حركة الجنين كل يوم.",
  },
  {
    until: 35,
    size: "جوزة هند",
    baby: "الجهاز العصبي والرئتان يواصلان النضج.",
    you: "ضغط أكبر على الحوض والمثانة مع نمو الجنين.",
    next: "ناقشي خطة الولادة وعلامات بدء المخاض.",
  },
  {
    until: 40,
    size: "بطيخة صغيرة",
    baby: "الجنين يستعد للولادة وينزل أكثر في الحوض.",
    you: "انقباضات متقطعة وتعب، وراحة قدر الإمكان.",
    next: "متابعة أسبوعية حتى الولادة، وتوجّهي للطوارئ مع أي علامة مقلقة.",
  },
];

function infoForWeek(week: number) {
  return WEEK_INFO.find((info) => week <= info.until) ?? WEEK_INFO[WEEK_INFO.length - 1]!;
}

function trimester(week: number) {
  return week <= 13 ? "الثلث الأول" : week <= 27 ? "الثلث الثاني" : "الثلث الثالث";
}

/** Fruit ("fakha") that changes and grows with the week:
 *  berry -> lemon -> apple -> avocado -> banana -> cauliflower ->
 *  aubergine -> coconut -> small watermelon. */
function FruitShape({ index }: { index: number }) {
  const leaf = <path d="M100 52 C112 38 130 36 140 42 C132 56 114 60 100 52 Z" fill="#7fb069" />;
  const stem = <path d="M100 62 Q102 48 112 42" fill="none" stroke="#8a5a3b" strokeWidth="6" strokeLinecap="round" />;
  switch (index) {
    case 0: // berry cluster
      return (<g>{leaf}{stem}
        <circle cx="82" cy="96" r="24" fill="#c94f7c" /><circle cx="118" cy="96" r="24" fill="#d96a92" />
        <circle cx="100" cy="122" r="27" fill="#b83a68" />
        <circle cx="74" cy="88" r="6" fill="#fff" opacity="0.55" /><circle cx="92" cy="112" r="7" fill="#fff" opacity="0.5" />
      </g>);
    case 1: // lemon
      return (<g>{leaf}
        <ellipse cx="100" cy="108" rx="52" ry="40" fill="#f6d743" transform="rotate(-18 100 108)" />
        <circle cx="52" cy="124" r="9" fill="#eec93a" /><circle cx="148" cy="92" r="9" fill="#eec93a" />
        <ellipse cx="82" cy="92" rx="20" ry="10" fill="#fff3a6" opacity="0.8" transform="rotate(-18 82 92)" />
      </g>);
    case 2: // apple
      return (<g>{leaf}{stem}
        <path d="M100 70 C84 54 52 62 48 94 C44 128 74 158 100 150 C126 158 156 128 152 94 C148 62 116 54 100 70 Z" fill="#e05252" />
        <ellipse cx="74" cy="92" rx="13" ry="22" fill="#fff" opacity="0.35" transform="rotate(-14 74 92)" />
      </g>);
    case 3: // avocado
      return (<g>
        <path d="M100 44 C122 44 138 78 142 108 C146 140 126 162 100 162 C74 162 54 140 58 108 C62 78 78 44 100 44 Z" fill="#4e7a3a" />
        <path d="M100 56 C116 56 129 84 132 108 C135 134 120 151 100 151 C80 151 65 134 68 108 C71 84 84 56 100 56 Z" fill="#cfe3a8" />
        <circle cx="100" cy="124" r="19" fill="#8a5a3b" /><circle cx="93" cy="117" r="6" fill="#a9744f" />
      </g>);
    case 4: // banana
      return (<g>
        <path d="M58 52 C58 112 96 150 152 154 C158 154 160 146 154 143 C104 132 74 100 70 54 C69 46 58 44 58 52 Z" fill="#f6d743" />
        <path d="M70 62 C76 104 102 130 140 141" fill="none" stroke="#e0b92e" strokeWidth="5" strokeLinecap="round" />
        <rect x="56" y="40" width="13" height="16" rx="4" fill="#8a5a3b" transform="rotate(-8 62 48)" />
      </g>);
    case 5: // cauliflower
      return (<g>
        <path d="M52 132 C40 104 58 84 74 92 C72 70 96 58 108 70 C124 56 148 72 142 92 C160 96 164 124 148 138 C128 152 70 152 52 132 Z" fill="#fdf6ec" stroke="#e8dcc8" strokeWidth="3" />
        <circle cx="82" cy="102" r="16" fill="#fffaf2" /><circle cx="112" cy="94" r="18" fill="#fffaf2" /><circle cx="128" cy="118" r="15" fill="#fffaf2" /><circle cx="92" cy="126" r="15" fill="#fffaf2" />
        <path d="M58 140 C74 158 126 158 144 140 L134 162 L66 162 Z" fill="#7fb069" />
      </g>);
    case 6: // aubergine
      return (<g>
        <path d="M112 58 C140 70 150 108 134 138 C118 166 78 168 62 142 C46 116 62 82 92 66 C100 61 105 55 112 58 Z" fill="#6d3b8a" />
        <ellipse cx="86" cy="104" rx="12" ry="26" fill="#fff" opacity="0.28" transform="rotate(-18 86 104)" />
        <path d="M88 70 C92 50 112 40 128 48 C124 62 112 66 118 76 C104 82 90 82 88 70 Z" fill="#5d9c59" />
        <path d="M112 48 Q120 36 132 34" fill="none" stroke="#4e7a3a" strokeWidth="7" strokeLinecap="round" />
      </g>);
    case 7: // coconut
      return (<g>
        <circle cx="100" cy="108" r="54" fill="#8a5a3b" />
        <ellipse cx="78" cy="84" rx="18" ry="12" fill="#a9744f" opacity="0.8" transform="rotate(-24 78 84)" />
        <circle cx="88" cy="72" r="6" fill="#5d3a22" /><circle cx="108" cy="68" r="6" fill="#5d3a22" /><circle cx="100" cy="84" r="6" fill="#5d3a22" />
      </g>);
    default: // small watermelon
      return (<g>{stem}
        <ellipse cx="100" cy="110" rx="58" ry="50" fill="#4e9a51" />
        <path d="M72 66 C60 96 60 126 74 154M100 60 C92 94 92 128 100 160M128 66 C140 96 140 126 126 154" fill="none" stroke="#2f6b35" strokeWidth="9" strokeLinecap="round" opacity="0.75" />
        <ellipse cx="76" cy="86" rx="14" ry="8" fill="#fff" opacity="0.35" transform="rotate(-20 76 86)" />
      </g>);
  }
}

function FruitView({ week }: { week: number }) {
  const growth = (week - 4) / 36;
  const scale = 0.55 + growth * 0.5;
  const index = Math.max(0, WEEK_INFO.findIndex((info) => week <= info.until));
  return (
    <svg viewBox="0 0 200 200" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <radialGradient id="fruit-disc" cx="0.5" cy="0.42" r="0.72">
          <stop offset="0" stopColor="#fffaf3" />
          <stop offset="0.65" stopColor="#ffeee6" />
          <stop offset="1" stopColor="#ffe0d6" />
        </radialGradient>
        <clipPath id="fruit-clip"><circle cx="100" cy="100" r="75" /></clipPath>
      </defs>
      <circle cx="100" cy="100" r="75" fill="url(#fruit-disc)" />
      <g clipPath="url(#fruit-clip)">
        {[58, 74].map((r) => (
          <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#c97a6d" strokeWidth="0.7" opacity="0.14" />
        ))}
        <g key={index} style={{ transform: `translate(100px,102px) scale(${scale}) translate(-100px,-102px)`, transition: "transform 300ms ease" }}>
          <FruitShape index={index} />
        </g>
      </g>
    </svg>
  );
}

/**
 * Pregnancy week view (week circle, baby size, slider, Baby/You/Next step),
 * shown on the patient dashboard in addition to her file and appointments.
 * Starts on her recorded pregnancy week; the slider only previews other weeks.
 */
export function PregnancyWeekView({ initialWeek }: { initialWeek?: number | null }) {
  const { t } = usePreferences();
  const start =
    initialWeek && initialWeek > 0 ? Math.min(Math.max(initialWeek, 4), 40) : 30;
  const [week, setWeek] = useState(start);

  useEffect(() => {
    setWeek(start);
  }, [start]);

  const info = infoForWeek(week);
  const R = 84;
  const C = 2 * Math.PI * R;

  const cards = [
    { icon: Baby, title: "طفلك", body: info.baby },
    { icon: HeartPulse, title: "أنتِ", body: info.you },
    { icon: ListChecks, title: "خطوتك التالية", body: info.next },
  ] as const;

  return (
    <section
      aria-label={t("رحلة الحمل أسبوعاً بأسبوع")}
      className="rounded-[2rem] border bg-card p-6 shadow-soft sm:p-8"
    >
      <div className="grid items-center gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="mx-auto w-full max-w-xs text-center">
          <div className="relative mx-auto size-56">
            <svg viewBox="0 0 200 200" className="size-full -rotate-90 rtl:rotate-90 rtl:-scale-x-100" aria-hidden>
              <defs>
                <linearGradient id="pregnancy-week-ring" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0" stopColor="var(--primary)" />
                  <stop offset="1" stopColor="var(--rose)" />
                </linearGradient>
              </defs>
              <circle cx="100" cy="100" r={R} fill="none" stroke="var(--muted)" strokeWidth="7" />
              <circle
                cx="100"
                cy="100"
                r={R}
                fill="none"
                stroke="url(#pregnancy-week-ring)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={C * (1 - week / 40)}
              />
            </svg>
            <FruitView week={week} />
            <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-2xl bg-card px-5 py-2 shadow-soft">
              <div className="text-[11px] font-medium text-muted-foreground">{t("الأسبوع")}</div>
              <div className="font-display text-4xl font-bold leading-none text-foreground">{week}</div>
            </div>
          </div>

          <p className="mt-5 text-base">
            {t("طفلك الآن بحجم")}{" "}
            <b className="text-primary">{t(info.size)}</b>
          </p>
          <p className="mt-1 text-sm text-muted-foreground">{t(trimester(week))}</p>

          <label className="mt-6 block text-start">
            <span className="text-xs font-medium text-muted-foreground">
              {t("حرّكي المؤشر لاستعراض الأسابيع")}
            </span>
            <input
              type="range"
              min={4}
              max={40}
              step={1}
              value={week}
              onChange={(e) => setWeek(Number(e.target.value))}
              aria-label={t("أسبوع الحمل")}
              className="mt-2 w-full accent-[var(--primary)]"
            />
          </label>
          <div className="flex justify-between text-[11px] text-muted-foreground" aria-hidden>
            <span>4</span>
            <span>40</span>
          </div>
        </div>

        <div>
          <h2 className="font-display text-2xl font-bold sm:text-3xl">
            {t("رحلة الحمل أسبوعاً بأسبوع")}
          </h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            {t("تابعي تطوّر طفلك وما يحدث لكِ في كل مرحلة، وخطوتك التالية في المتابعة.")}
          </p>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {cards.map(({ icon: Icon, title, body }) => (
              <article key={title} className="border-s-2 border-primary/50 ps-4">
                <Icon className="size-6 text-primary" aria-hidden />
                <h3 className="mt-2 font-bold">{t(title)}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{t(body)}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
