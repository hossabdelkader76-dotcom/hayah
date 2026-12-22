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

/** Cute ultrasound baby in side profile: clear head with face, bean torso,
 *  bent arm with hand near the chin, and bent legs with feet. Head proportion
 *  shrinks and cheeks fill out as the weeks pass; near term it turns head-down. */
function BabyFigure({ headScale = 1, chubby = 0 }: { headScale?: number; chubby?: number }) {
  const skin = "#f0e2d4";
  const skinLight = "#f4e7d8";
  const shade = "#cbb59f";
  const limbShade = "#e3cdb2";
  const dark = "#4a3a30";
  return (
    <g>
      {/* torso */}
      <path d="M88 88 C116 92 134 114 132 140 C130 162 112 174 94 168 C78 163 72 146 78 128 C82 114 80 96 88 88 Z" fill={skin} />
      <ellipse cx="108" cy="132" rx="15" ry="22" fill={shade} opacity="0.3" transform="rotate(-16 108 132)" />
      <circle cx="96" cy="140" r="2.2" fill={shade} opacity="0.8" />
      {/* far leg */}
      <path d="M112 156 Q136 152 142 134" fill="none" stroke={limbShade} strokeWidth="13" strokeLinecap="round" />
      <path d="M142 134 Q146 150 138 162" fill="none" stroke={limbShade} strokeWidth="11" strokeLinecap="round" />
      {/* near leg: thigh, shin, foot */}
      <path d="M104 160 Q130 164 144 148" fill="none" stroke={skin} strokeWidth="15" strokeLinecap="round" />
      <path d="M144 148 Q152 162 144 174" fill="none" stroke={skin} strokeWidth="12" strokeLinecap="round" />
      <ellipse cx="140" cy="178" rx="10" ry="6" fill={skin} transform="rotate(-24 140 178)" />
      <path d="M133 174 q3 3 7 3M135 179 q3 2 7 1" fill="none" stroke={shade} strokeWidth="1.8" strokeLinecap="round" />
      {/* bent arm, hand near chin (slightly shaded so it reads against the torso) */}
      <path d="M94 104 Q78 116 80 132" fill="none" stroke={limbShade} strokeWidth="11" strokeLinecap="round" />
      <path d="M80 132 Q72 120 74 108" fill="none" stroke="#e9d3b8" strokeWidth="10" strokeLinecap="round" />
      <circle cx="75" cy="104" r="7" fill="#e9d3b8" />
      <path d="M71 100 q4 3 8 1" fill="none" stroke={shade} strokeWidth="1.8" strokeLinecap="round" />
      {/* head in profile, facing left */}
      <g style={{ transform: `translate(82px,92px) scale(${headScale}) translate(-82px,-92px)`, transition: "transform 300ms ease" }}>
        <path d="M76 40 C58 40 46 52 45 66 C45 70 46 73 44 77 C42 81 41 84 44 86 C42 89 43 92 46 93 C45 97 48 101 53 102 C60 106 70 107 78 104 C94 99 102 84 100 68 C98 52 90 40 76 40 Z" fill={skinLight} />
        <ellipse cx="86" cy="52" rx="12" ry="8" fill={shade} opacity="0.28" transform="rotate(-18 86 52)" />
        <ellipse cx="78" cy="76" rx="6" ry="8" fill={limbShade} />
        <path d="M76 72 Q80 76 76 81" fill="none" stroke="#b39a7d" strokeWidth="2" strokeLinecap="round" />
        <path d="M52 70 Q57 74 62 71" fill="none" stroke={dark} strokeWidth="2.6" strokeLinecap="round" />
        <path d="M51 63 Q57 60 63 62" fill="none" stroke="#8a6f57" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M47 94 Q51 97 55 95" fill="none" stroke="#a97c68" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="60" cy="86" r={5 + chubby * 2.5} fill="#e8a7a0" opacity="0.55" />
        <path d="M62 46 Q74 38 86 44" fill="none" stroke="#8a6f57" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
      </g>
    </g>
  );
}

function FetusUltrasound({ week }: { week: number }) {
  const growth = (week - 4) / 36;
  const scale = 0.5 + growth * 0.58;
  const shade = "#b9aa9c";
  const stages: { from: number; to: number; node: ReactNode }[] = [
    {
      // Embryo with yolk sac and limb buds (weeks 4-7)
      from: 4, to: 7,
      node: (
        <g>
          <circle cx="132" cy="122" r="15" fill="none" stroke={shade} strokeWidth="3.5" opacity="0.85" />
          <circle cx="132" cy="122" r="6" fill={shade} opacity="0.5" />
          <path d="M102 108 Q124 118 120 140" fill="none" stroke="#e3cdb2" strokeWidth="8" strokeLinecap="round" />
          <path d="M88 92 C110 96 124 116 120 140 C117 158 100 168 86 160 C72 152 68 132 76 114 C80 102 80 94 88 92 Z" fill="#f0e2d4" />
          <circle cx="82" cy="84" r="25" fill="#f4e7d8" />
          <ellipse cx="90" cy="72" rx="11" ry="8" fill="#cbb59f" opacity="0.3" />
          <path d="M64 84 Q69 88 74 85" fill="none" stroke="#4a3a30" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="70" cy="96" r="5.5" fill="#e8a7a0" opacity="0.55" />
          <path d="M92 118 Q80 126 80 138" fill="none" stroke="#e3cdb2" strokeWidth="9" strokeLinecap="round" />
          <path d="M98 150 Q116 156 128 146" fill="none" stroke="#f0e2d4" strokeWidth="11" strokeLinecap="round" />
        </g>
      ),
    },
    { from: 8, to: 13, node: <BabyFigure headScale={1.18} /> },
    { from: 14, to: 23, node: <BabyFigure headScale={1.06} chubby={0.4} /> },
    { from: 24, to: 33, node: <BabyFigure chubby={0.8} /> },
    {
      // Head-down near term (weeks 34-40)
      from: 34, to: 40,
      node: (
        <g transform="rotate(138 100 104)">
          <BabyFigure chubby={1} />
        </g>
      ),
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
