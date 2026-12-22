import { useEffect, useState, type ReactNode } from "react";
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

/** Ultrasound-style fetus silhouette. Posture stages cross-fade and the
 *  whole figure grows continuously as the week slider moves (4–40):
 *  embryo → early fetus → mid-pregnancy → curled → head-down near term. */
function stageOpacity(week: number, from: number, to: number) {
  const fade = 3;
  if (week < from - fade || week > to + fade) return 0;
  if (week < from) return (week - (from - fade)) / fade;
  if (week > to) return 1 - (week - to) / fade;
  return 1;
}

const SPECKLES = Array.from({ length: 90 }, (_, i) => {
  const a = (i * 137.5 * Math.PI) / 180;
  const r = 8 + ((i * 53) % 66);
  return { x: 100 + r * Math.cos(a), y: 100 + r * Math.sin(a), o: 0.05 + ((i * 29) % 10) / 60 };
});

function FetusUltrasound({ week }: { week: number }) {
  const growth = (week - 4) / 36;
  const scale = 0.42 + growth * 0.66;
  const skin = "#ece4da";
  const shade = "#b9aa9c";
  const dark = "#241d2e";
  const limb = { fill: "none", stroke: skin, strokeLinecap: "round" as const };
  const stages: { from: number; to: number; node: ReactNode }[] = [
    {
      from: 4, to: 7,
      node: (<g>
        <circle cx="128" cy="116" r="13" fill="none" stroke={shade} strokeWidth="3" opacity="0.8" />
        <path d="M104 104 Q126 118 122 134" {...limb} strokeWidth="7" opacity="0.9" />
        <ellipse cx="90" cy="94" rx="24" ry="15" fill={skin} transform="rotate(-32 90 94)" />
        <ellipse cx="82" cy="88" rx="11" ry="8" fill={shade} opacity="0.55" transform="rotate(-32 82 88)" />
        <circle cx="76" cy="86" r="2.6" fill={dark} />
      </g>),
    },
    {
      from: 8, to: 13,
      node: (<g>
        <path d="M92 96 Q122 108 118 140 Q116 154 102 156" {...limb} strokeWidth="24" />
        <path d="M104 116 Q122 124 128 138" {...limb} strokeWidth="9" />
        <path d="M106 140 Q122 148 134 144" {...limb} strokeWidth="9" />
        <circle cx="76" cy="76" r="27" fill={skin} />
        <ellipse cx="68" cy="68" rx="13" ry="10" fill={shade} opacity="0.45" />
        <circle cx="66" cy="78" r="3" fill={dark} />
        <path d="M58 92 Q66 97 74 94" fill="none" stroke={shade} strokeWidth="2.5" strokeLinecap="round" />
      </g>),
    },
    {
      from: 14, to: 23,
      node: (<g>
        <path d="M90 92 Q126 102 124 136 Q122 158 98 160" {...limb} strokeWidth="30" />
        <ellipse cx="108" cy="128" rx="17" ry="21" fill={shade} opacity="0.35" transform="rotate(-18 108 128)" />
        <path d="M100 108 Q84 118 82 134" {...limb} strokeWidth="11" />
        <path d="M108 150 Q128 160 142 150" {...limb} strokeWidth="12" />
        <path d="M142 150 Q150 138 146 126" {...limb} strokeWidth="10" />
        <circle cx="72" cy="70" r="28" fill={skin} />
        <ellipse cx="63" cy="61" rx="14" ry="10" fill={shade} opacity="0.45" />
        <circle cx="61" cy="72" r="3.2" fill={dark} />
        <path d="M52 86 Q60 91 68 88" fill="none" stroke={shade} strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="82" cy="76" rx="5" ry="7" fill={shade} opacity="0.6" />
      </g>),
    },
    {
      from: 24, to: 33,
      node: (<g>
        <path d="M88 96 Q132 92 140 126 Q146 156 112 164 Q88 168 78 150" {...limb} strokeWidth="34" />
        <ellipse cx="112" cy="132" rx="19" ry="23" fill={shade} opacity="0.35" transform="rotate(-24 112 132)" />
        <path d="M96 112 Q80 122 80 138" {...limb} strokeWidth="12" />
        <path d="M104 154 Q124 140 142 146" {...limb} strokeWidth="14" />
        <path d="M142 146 Q154 132 148 116" {...limb} strokeWidth="11" />
        <circle cx="66" cy="82" r="30" fill={skin} />
        <ellipse cx="56" cy="72" rx="15" ry="11" fill={shade} opacity="0.45" />
        <path d="M50 84 Q56 88 62 85" fill="none" stroke={dark} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M48 98 Q56 103 64 100" fill="none" stroke={shade} strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="78" cy="88" rx="5.5" ry="7.5" fill={shade} opacity="0.6" />
      </g>),
    },
    {
      from: 34, to: 40,
      node: (<g>
        <path d="M96 116 Q138 108 140 76 Q141 48 112 42 Q88 38 78 56" {...limb} strokeWidth="34" />
        <ellipse cx="114" cy="82" rx="19" ry="23" fill={shade} opacity="0.35" transform="rotate(20 114 82)" />
        <path d="M98 102 Q82 96 76 82" {...limb} strokeWidth="12" />
        <path d="M104 52 Q124 64 142 56" {...limb} strokeWidth="14" />
        <path d="M142 56 Q154 68 150 84" {...limb} strokeWidth="11" />
        <circle cx="76" cy="132" r="31" fill={skin} />
        <ellipse cx="66" cy="122" rx="15" ry="11" fill={shade} opacity="0.45" />
        <path d="M58 134 Q64 138 70 135" fill="none" stroke={dark} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M56 148 Q64 153 72 150" fill="none" stroke={shade} strokeWidth="2.5" strokeLinecap="round" />
        <ellipse cx="88" cy="138" rx="5.5" ry="7.5" fill={shade} opacity="0.6" />
      </g>),
    },
  ];
  return (
    <svg viewBox="0 0 200 200" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <radialGradient id="us-screen" cx="0.5" cy="0.42" r="0.72">
          <stop offset="0" stopColor="#3a2f47" />
          <stop offset="0.65" stopColor="#241d31" />
          <stop offset="1" stopColor="#14101d" />
        </radialGradient>
        <clipPath id="us-clip"><circle cx="100" cy="100" r="75" /></clipPath>
      </defs>
      <circle cx="100" cy="100" r="75" fill="url(#us-screen)" />
      <g clipPath="url(#us-clip)">
        {SPECKLES.map((s, i) => (
          <circle key={i} cx={s.x} cy={s.y} r="1.1" fill="#fff" opacity={s.o} />
        ))}
        {[58, 74].map((r) => (
          <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#fff" strokeWidth="0.7" opacity="0.07" />
        ))}
        <path d="M118 138 Q150 150 168 128" fill="none" stroke={shade} strokeWidth="3.5" strokeDasharray="5 4" strokeLinecap="round" opacity="0.75" />
        <g style={{ transform: `translate(100px,100px) scale(${scale}) translate(-100px,-100px)`, transition: "transform 300ms ease" }}>
          {stages.map((st) => (
            <g key={st.from} opacity={stageOpacity(week, st.from, st.to)} style={{ transition: "opacity 300ms ease" }}>
              {st.node}
            </g>
          ))}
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
            <FetusUltrasound week={week} />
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
