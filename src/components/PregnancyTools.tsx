import { useEffect, useRef, useState } from "react";
import { Baby, CalendarHeart, Timer } from "lucide-react";
import { usePreferences } from "@/components/Preferences";

/**
 * Patient-only pregnancy tools: due-date calculator, kick counter and
 * contraction timer. Everything stays on the device (localStorage).
 */
export function PregnancyTools() {
  const { language } = usePreferences();
  const ar = language === "ar";
  const [lmp, setLmp] = useState("");
  const [cycle, setCycle] = useState(28);
  const due = (() => {
    if (!lmp) return null;
    const d = new Date(`${lmp}T00:00:00`);
    if (Number.isNaN(d.getTime())) return null;
    d.setDate(d.getDate() + 280 + (cycle - 28));
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const lmpDate = new Date(`${lmp}T00:00:00`);
    const gestDays = Math.floor((today.getTime() - lmpDate.getTime()) / 86400000) - (cycle - 28);
    return { date: d, weeks: Math.floor(gestDays / 7), days: gestDays % 7, left: Math.ceil((d.getTime() - today.getTime()) / 86400000) };
  })();

  const [kicks, setKicks] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem("hayah-kicks") ?? "[]") as number[]; } catch { return []; }
  });
  useEffect(() => { try { localStorage.setItem("hayah-kicks", JSON.stringify(kicks.slice(-50))); } catch { /* ignore */ } }, [kicks]);
  const kickStart = kicks[0];
  const kickMins = kickStart && kicks.length > 1 ? Math.max(1, Math.round((kicks[kicks.length - 1]! - kickStart) / 60000)) : null;

  const [contractions, setContractions] = useState<{ start: number; end: number }[]>(() => {
    try { return JSON.parse(localStorage.getItem("hayah-contractions") ?? "[]") as { start: number; end: number }[]; } catch { return []; }
  });
  const [running, setRunning] = useState<number | null>(null);
  const [, setTick] = useState(0);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  useEffect(() => {
    if (running) timer.current = setInterval(() => setTick((v) => v + 1), 1000);
    return () => { if (timer.current) clearInterval(timer.current); };
  }, [running]);
  useEffect(() => { try { localStorage.setItem("hayah-contractions", JSON.stringify(contractions.slice(-30))); } catch { /* ignore */ } }, [contractions]);

  const card = "rounded-3xl border bg-card p-5 shadow-soft";
  const btn = "rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90";
  const fmtTime = (ts: number) => new Date(ts).toLocaleTimeString(ar ? "ar-EG" : "en-US", { hour: "numeric", minute: "2-digit" });

  return (
    <section aria-label={ar ? "أدوات الحمل" : "Pregnancy tools"} className="grid gap-4 lg:grid-cols-3">
      <div className={card}>
        <h3 className="flex items-center gap-2 font-display text-xl font-bold"><CalendarHeart className="text-primary" />{ar ? "حاسبة موعد الولادة" : "Due-date calculator"}</h3>
        <label className="mt-4 block text-sm font-medium">{ar ? "أول يوم في آخر دورة" : "First day of last period"}
          <input type="date" value={lmp} onChange={(e) => setLmp(e.target.value)} className="mt-1.5 w-full rounded-xl border bg-background px-3 py-2.5" />
        </label>
        <label className="mt-3 block text-sm font-medium">{ar ? "طول الدورة (يوم)" : "Cycle length (days)"}
          <input type="number" min={21} max={40} value={cycle} onChange={(e) => setCycle(Number(e.target.value) || 28)} className="mt-1.5 w-full rounded-xl border bg-background px-3 py-2.5" />
        </label>
        {due && due.weeks >= 0 && due.weeks <= 45 ? (
          <p className="mt-4 rounded-2xl bg-secondary/70 p-3 text-sm leading-relaxed">
            {ar ? <>موعد ولادتك المتوقع: <b>{due.date.toLocaleDateString("ar-EG", { dateStyle: "long" })}</b><br />إنتِ دلوقتي في الأسبوع <b>{due.weeks}</b> و{due.days} يوم، وفاضل حوالي <b>{Math.max(0, due.left)}</b> يوم.</>
              : <>Your due date: <b>{due.date.toLocaleDateString("en-US", { dateStyle: "long" })}</b><br />You are at week <b>{due.weeks}</b> + {due.days} days, about <b>{Math.max(0, due.left)}</b> days to go.</>}
          </p>
        ) : <p className="mt-4 text-sm text-muted-foreground">{ar ? "بياناتك بتفضل على جهازك، مش بتتبعت لأي مكان." : "Your data stays on your device."}</p>}
      </div>

      <div className={card}>
        <h3 className="flex items-center gap-2 font-display text-xl font-bold"><Baby className="text-primary" />{ar ? "عدّاد حركة الجنين" : "Kick counter"}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{ar ? "دوسي على الدايرة كل ما تحسي بحركة. الطبيعي 10 حركات في ساعتين أو أقل." : "Tap the circle for each movement. 10 movements within 2 hours is reassuring."}</p>
        <div className="mt-5 flex min-h-56 flex-col items-center justify-center">
          <div className="relative flex items-center justify-center">
            {kicks.length > 0 && (
              <span key={kicks.length} aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-primary/25" style={{ animationIterationCount: 1 }} />
            )}
            <button
              type="button"
              aria-label={ar ? "حسيت بحركة" : "I felt a kick"}
              onClick={() => setKicks((k) => [...k, Date.now()])}
              className="relative flex flex-col items-center justify-center rounded-full bg-primary text-primary-foreground shadow-soft transition-all duration-500 ease-out hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-primary/40 active:scale-95"
              style={{ width: 132 + Math.min(kicks.length, 10) * 7, height: 132 + Math.min(kicks.length, 10) * 7 }}
            >
              <span className="font-display text-5xl font-bold leading-none">{kicks.length}</span>
              <span className="mt-2 px-4 text-center text-sm font-semibold">{ar ? "حسيت بحركة" : "I felt a kick"}</span>
              <span className="mt-1 text-xs opacity-80">{Math.min(kicks.length, 10)} / 10</span>
            </button>
          </div>
          <div className="mt-4 text-center text-sm text-muted-foreground">
            {kickStart ? <>{ar ? "بدأتِ" : "Started"} {fmtTime(kickStart)}{kickMins ? <> · {kickMins} {ar ? "دقيقة" : "min"}</> : null}</> : (ar ? "لسه ما بدأتيش" : "Not started yet")}
            {kicks.length >= 10 && <span className="block font-semibold text-foreground">{ar ? "تمام، 10 حركات ✓" : "10 movements reached ✓"}</span>}
          </div>
        </div>
        <div className="mt-3 flex justify-center">
          <button type="button" className="rounded-full border px-5 py-2.5 text-sm font-semibold hover:bg-accent" onClick={() => setKicks([])}>{ar ? "من الأول" : "Reset"}</button>
        </div>
      </div>

      <div className={card}>
        <h3 className="flex items-center gap-2 font-display text-xl font-bold"><Timer className="text-primary" />{ar ? "مؤقّت الطلق" : "Contraction timer"}</h3>
        <p className="mt-2 text-sm text-muted-foreground">{ar ? "دوسي «بدأت» مع أول الطلقة و«خلصت» لما تروح." : "Tap start when a contraction begins and stop when it ends."}</p>
        <div className="mt-4 flex gap-2">
          {running ? (
            <button type="button" className="rounded-full bg-destructive px-5 py-2.5 text-sm font-bold text-white hover:opacity-90"
              onClick={() => { setContractions((c) => [...c, { start: running, end: Date.now() }]); setRunning(null); }}>
              {ar ? "خلصت" : "Stop"} · {Math.floor((Date.now() - running) / 1000)}s
            </button>
          ) : (
            <button type="button" className={btn} onClick={() => setRunning(Date.now())}>{ar ? "بدأت طلقة" : "Contraction started"}</button>
          )}
          <button type="button" className="rounded-full border px-5 py-2.5 text-sm font-semibold hover:bg-accent" onClick={() => { setContractions([]); setRunning(null); }}>{ar ? "مسح" : "Clear"}</button>
        </div>
        <ul className="mt-4 space-y-1.5 text-sm">
          {[...contractions].slice(-5).reverse().map((c, i, arr) => {
            const prev = arr[i + 1];
            return (
              <li key={c.start} className="flex justify-between rounded-xl bg-muted px-3 py-2">
                <span>{fmtTime(c.start)}</span>
                <span>{Math.round((c.end - c.start) / 1000)}s{prev ? ` · ${ar ? "كل" : "every"} ${Math.max(1, Math.round((c.start - prev.start) / 60000))} ${ar ? "دقائق" : "min"}` : ""}</span>
              </li>
            );
          })}
        </ul>
        {contractions.length >= 3 && (
          <p className="mt-3 text-xs text-muted-foreground">{ar ? "لو الطلق كل 5 دقائق وبيستمر دقيقة لمدة ساعة، كلمينا أو روحي المستشفى." : "Contractions every 5 minutes, lasting 1 minute, for 1 hour: call us or come in."}</p>
        )}
      </div>
    </section>
  );
}
