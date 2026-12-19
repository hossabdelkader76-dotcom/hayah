import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { usePreferences } from "@/components/Preferences";

/**
 * One-time guided tour for brand-new patient accounts.
 *
 * SignUpForm sets localStorage "hayah-onboarding" = "pending" only when an
 * account is created. A normal sign-in never sets it, so returning patients
 * never see the tour. Finishing or skipping clears the flag for good.
 * Each step scrolls to the element it describes and the popup positions
 * itself next to that element (above it when there is no room below).
 */

type Step = { target: string | null; title: string; body: string };

const steps: Step[] = [
  {
    target: null,
    title: "أهلاً بكِ في حياة",
    body: "دي جولة سريعة من دقيقة واحدة تعرّفك على أهم أقسام صفحتك. تقدري تتخطيها في أي وقت.",
  },
  {
    target: '[data-tour="booking"]',
    title: "احجزي موعدك من هنا",
    body: "اختاري الطبيب والخدمة واليوم والوقت المناسب، وهيظهر تأكيد الحجز على طول.",
  },
  {
    target: '[data-tour="appointments"]',
    title: "مواعيدك كلها هنا",
    body: "كل مواعيدك القادمة والسابقة بتظهر في الجدول ده بالتاريخ والوقت والطبيب.",
  },
  {
    target: '[data-tour="files"]',
    title: "أشعتك وتحاليلك",
    body: "ارفعي صور السونار والتحاليل والتقارير هنا، وهتفضل خاصة بيكِ وبالفريق الطبي فقط.",
  },
  {
    target: '[data-tour="prices"]',
    title: "أسعار الخدمات",
    body: "قائمة أسعار الكشف والسونار والخدمات واضحة هنا قبل ما تحجزي، من غير مفاجآت.",
  },
  {
    target: null,
    title: "كده خلصنا",
    body: "لو احتجتِ أي مساعدة، صفحة «تواصل معنا» فيها أرقام القسم ونموذج مراسلة. بالتوفيق وصحتك أهم حاجة عندنا.",
  },
];

export function OnboardingTour() {
  const { t } = usePreferences();
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    try {
      if (localStorage.getItem("hayah-onboarding") === "pending") setActive(true);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const step = steps[index];

  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // finish is stable enough for this one-time tour
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active]);

  useEffect(() => {
    if (!active || !step) return;
    if (!step.target) {
      setRect(null);
      return;
    }
    const el = document.querySelector(step.target);
    if (!el) {
      setRect(null);
      return;
    }
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    const update = () => setRect(el.getBoundingClientRect());
    const timer = setTimeout(update, 350);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [active, index, step]);

  if (!active || !step) return null;

  function finish() {
    try {
      localStorage.removeItem("hayah-onboarding");
    } catch {
      /* ignore */
    }
    setActive(false);
  }

  const last = index === steps.length - 1;
  // Popup sits under the highlighted element, or above it near page bottom.
  const popupWidth = Math.min(340, typeof window !== "undefined" ? window.innerWidth - 32 : 340);
  let style: React.CSSProperties = {
    position: "fixed",
    width: popupWidth,
    left: "50%",
    top: "50%",
    transform: "translate(-50%, -50%)",
  };
  if (rect && typeof window !== "undefined") {
    const popupHeight = 260;
    const below = rect.bottom + 12;
    const fitsBelow = below + popupHeight <= window.innerHeight - 16;
    const rawTop = fitsBelow ? below : rect.top - popupHeight - 12;
    style = {
      position: "fixed",
      width: popupWidth,
      left: Math.max(16, Math.min(rect.left, window.innerWidth - popupWidth - 16)),
      // Always keep the whole dialog inside the viewport.
      top: Math.max(16, Math.min(rawTop, window.innerHeight - popupHeight - 16)),
      maxHeight: "calc(100dvh - 32px)",
      overflowY: "auto",
    };
  }

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t(step.title)}>
      <div className="absolute inset-0 bg-foreground/30" onClick={finish} />
      {rect && (
        <div
          aria-hidden
          className="pointer-events-none fixed rounded-2xl ring-4 ring-primary/70 transition-all duration-300"
          style={{
            left: rect.left - 6,
            top: rect.top - 6,
            width: rect.width + 12,
            height: rect.height + 12,
          }}
        />
      )}
      <div
        className="rounded-2xl border bg-card p-5 shadow-soft transition-all duration-300"
        style={style}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 className="font-display text-lg font-bold">{t(step.title)}</h2>
          <button
            type="button"
            onClick={finish}
            aria-label={t("إغلاق")}
            className="text-muted-foreground hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(step.body)}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">
            {index + 1} / {steps.length}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={finish}
              className="rounded-full border px-4 py-1.5 text-sm font-medium hover:bg-accent"
            >
              {t("تخطي")}
            </button>
            {index > 0 && (
              <button
                type="button"
                onClick={() => setIndex(index - 1)}
                className="rounded-full border px-4 py-1.5 text-sm font-medium hover:bg-accent"
              >
                {t("السابق")}
              </button>
            )}
            <button
              type="button"
              onClick={() => (last ? finish() : setIndex(index + 1))}
              className="btn-grow rounded-full bg-primary px-5 py-1.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
            >
              {last ? t("ابدئي") : t("التالي")}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
