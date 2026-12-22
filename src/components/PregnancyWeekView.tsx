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

/** Original realistic fetus stages inspired by developmental charts:
 *  embryo -> curved embryo -> early fetus -> curled baby -> head-down.
 *  Posture, head proportion and chubbiness change with the week. */
function FetusShape({ week }: { week: number }) {
  const skin = "#f4a48f", light = "#ffc9b8", shade = "#d97b68", deep = "#b9554a";
  if (week <= 5) return (<g>
    <circle cx="100" cy="102" r="46" fill="#f9d7cf" opacity="0.75"/>
    <circle cx="100" cy="102" r="46" fill="none" stroke="#e8a99d" strokeWidth="3" opacity="0.7"/>
    <path d="M82 88 C104 76 124 94 116 116 C108 138 80 138 72 116 C66 100 70 94 82 88Z" fill={skin}/>
    <path d="M86 92 C100 86 112 96 108 110" fill="none" stroke={light} strokeWidth="7" strokeLinecap="round"/>
    <circle cx="88" cy="122" r="13" fill="#f7c873"/>
  </g>);
  if (week <= 7) return (<g>
    <path d="M126 58 C92 44 58 70 60 108 C62 144 96 164 128 148 C104 142 86 128 84 104 C82 80 98 64 126 58Z" fill={skin}/>
    <path d="M118 66 C94 60 74 78 74 104" fill="none" stroke={light} strokeWidth="8" strokeLinecap="round"/>
    <circle cx="122" cy="66" r="17" fill={light}/>
    <path d="M92 132 Q112 150 132 142" fill="none" stroke={shade} strokeWidth="6" strokeLinecap="round"/>
  </g>);
  const t = Math.min(1, Math.max(0,(week-8)/32));
  const headR = 34 - t*7, chub = t;
  const headDown = week >= 36;
  return (<g transform={headDown ? "rotate(155 100 102)" : undefined}>
    <path d="M104 118 C86 138 92 158 116 160 C140 162 152 146 144 128 C136 110 116 104 104 118Z" fill={skin}/>
    <path d={`M78 82 C66 108 76 ${132+chub*8} 102 ${140+chub*6} C128 148 146 132 140 106 C134 82 112 68 92 72 C84 74 80 76 78 82Z`} fill={skin}/>
    <ellipse cx="104" cy="112" rx={25+chub*7} ry={30+chub*5} fill={light} opacity="0.55"/>
    <circle cx="82" cy="66" r={headR} fill={light}/>
    <path d={`M${82-headR} 66 C${82-headR} ${66-headR} ${82+headR} ${66-headR} ${82+headR} 66 C${82+headR-4} ${66+headR*0.55} ${82-headR+8} ${66+headR*0.7} ${82-headR} 66Z`} fill={skin} opacity="0.35"/>
    <path d="M96 66 Q104 70 112 66" fill="none" stroke={deep} strokeWidth="3" strokeLinecap="round"/>
    <circle cx="76" cy="72" r="7" fill={skin}/><circle cx="76" cy="72" r="3.5" fill={shade}/>
    <ellipse cx="98" cy="82" rx="9" ry="6" fill="#ef8f7d" opacity="0.65"/>
    <path d="M112 78 Q118 82 112 86" fill="none" stroke={shade} strokeWidth="3" strokeLinecap="round"/>
    <path d="M92 96 C104 104 112 116 108 130" fill="none" stroke={skin} strokeWidth={11+chub*4} strokeLinecap="round"/>
    <circle cx="108" cy="132" r={7+chub*2} fill={light}/>
    <path d="M104 140 C122 146 136 140 142 126" fill="none" stroke={skin} strokeWidth={13+chub*5} strokeLinecap="round"/>
    <ellipse cx="145" cy="124" rx="11" ry="7" fill={light} transform="rotate(-28 145 124)"/>
    <path d="M88 146 C104 156 122 156 134 146" fill="none" stroke={shade} strokeWidth="5" strokeLinecap="round" opacity="0.55"/>
    <path d="M118 118 C136 112 148 96 146 78" fill="none" stroke="#c96a5e" strokeWidth="5" strokeLinecap="round" strokeDasharray="7 5" opacity="0.8"/>
  </g>);
}

function FetusView({ week }: { week: number }) {
  const growth = (week - 4) / 36;
  const scale = 0.58 + growth * 0.48;
  return (
    <svg viewBox="0 0 200 200" className="absolute inset-0 size-full" aria-hidden>
      <defs>
        <radialGradient id="fetus-disc" cx="0.5" cy="0.42" r="0.72">
          <stop offset="0" stopColor="#fffaf7" />
          <stop offset="0.65" stopColor="#ffe9e2" />
          <stop offset="1" stopColor="#ffd9cf" />
        </radialGradient>
        <clipPath id="fetus-clip"><circle cx="100" cy="100" r="75" /></clipPath>
      </defs>
      <circle cx="100" cy="100" r="75" fill="url(#fetus-disc)" />
      <g clipPath="url(#fetus-clip)">
        {[58, 74].map((r) => (
          <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#c97a6d" strokeWidth="0.7" opacity="0.14" />
        ))}
        <g style={{ transform: `translate(100px,102px) scale(${scale}) translate(-100px,-102px)`, transition: "transform 300ms ease" }}>
          <FetusShape week={week} />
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
            <FetusView week={week} />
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
