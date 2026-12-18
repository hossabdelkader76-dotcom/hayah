import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { CheckCircle2, Mail, MessageCircle, Phone, Send } from "lucide-react";
import { usePreferences } from "@/components/Preferences";
import { sendContactMessage } from "@/lib/extras";

const field =
  "w-full rounded-xl border bg-background px-4 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Public contact form on the landing page (visitors do not need an account). */
export function ContactSection() {
  const { t } = usePreferences();
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "", website: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (form.website) return; // honeypot: real users never fill this hidden field
    if (form.name.trim().length < 2) return void toast.error(t("الاسم قصير جداً"));
    if (!form.email.trim() && !form.phone.trim())
      return void toast.error(t("أدخلي البريد الإلكتروني أو رقم الهاتف ليتمكن الفريق من الرد."));
    if (form.message.trim().length < 5) return void toast.error(t("الرسالة قصيرة جداً"));
    setSending(true);
    try {
      await sendContactMessage(form);
      setSent(true);
      setForm({ name: "", email: "", phone: "", message: "", website: "" });
      toast.success(t("تم إرسال رسالتك. شكراً لتواصلك!"));
    } catch {
      toast.error(t("تعذر إرسال الرسالة. حاولي مرة أخرى."));
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="contact" className="mt-16 scroll-mt-6">
      <div className="grid gap-8 overflow-hidden rounded-3xl border bg-card p-6 shadow-soft sm:p-10 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <div className="inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-rose text-primary-foreground">
            <MessageCircle className="size-6" />
          </div>
          <h2 className="mt-5 text-2xl font-extrabold tracking-tight">{t("تواصلي معنا")}</h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            {t("لديكِ سؤال أو استفسار؟ اكتبي لنا وسيرد عليكِ فريق القسم.")}
          </p>
          <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-center gap-3"><Mail className="size-4 text-primary" /> {t("البريد الإلكتروني")}</li>
            <li className="flex items-center gap-3"><Phone className="size-4 text-primary" /> {t("رقم الهاتف")}</li>
          </ul>
        </div>

        {sent ? (
          <div role="status" className="flex flex-col items-center justify-center gap-3 rounded-2xl bg-secondary p-8 text-center">
            <CheckCircle2 className="size-12 text-primary" />
            <p className="font-semibold">{t("تم إرسال رسالتك. شكراً لتواصلك!")}</p>
            <button type="button" onClick={() => setSent(false)} className="text-sm text-primary underline">
              {t("إرسال رسالة أخرى")}
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-medium">
                {t("الاسم")}
                <input className={`${field} mt-1.5`} value={form.name} onChange={set("name")} maxLength={120} autoComplete="name" />
              </label>
              <label className="block text-sm font-medium">
                {t("رقم الهاتف")}
                <input className={`${field} mt-1.5`} dir="ltr" inputMode="tel" value={form.phone} onChange={set("phone")} maxLength={40} autoComplete="tel" />
              </label>
            </div>
            <label className="block text-sm font-medium">
              {t("البريد الإلكتروني")}
              <input className={`${field} mt-1.5`} dir="ltr" type="email" value={form.email} onChange={set("email")} maxLength={200} autoComplete="email" />
            </label>
            <label className="block text-sm font-medium">
              {t("رسالتك")}
              <textarea className={`${field} mt-1.5 min-h-32 resize-y`} value={form.message} onChange={set("message")} maxLength={2000} />
              <span className="mt-1 block text-end text-xs text-muted-foreground">{form.message.length} / 2000</span>
            </label>
            {/* Honeypot, hidden from people and screen readers */}
            <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={form.website} onChange={set("website")} />
            <button
              type="submit"
              disabled={sending}
              className="btn-grow inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-soft hover:bg-primary/90 disabled:opacity-60"
            >
              <Send className="size-4 rtl:-scale-x-100" />
              {sending ? t("جاري الإرسال...") : t("إرسال الرسالة")}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
