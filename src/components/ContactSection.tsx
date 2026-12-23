import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { CheckCircle2, Clock, Mail, MapPin, MessageCircle, Phone, Send, Siren } from "lucide-react";
import { usePreferences } from "@/components/Preferences";
import { sendContactMessage } from "@/lib/extras";
import { isSupabaseConfigured } from "@/integrations/supabase/client";
import { clinicContact } from "@/data/clinic";
import { validatePhone } from "@/lib/validation";

const field =
  "w-full rounded-2xl border bg-background px-4 py-2.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring";

/** Public contact form on the landing page (visitors do not need an account). */
export function ContactSection() {
  const { t } = usePreferences();
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "", website: "" });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (form.website) return; // honeypot: real users never fill this hidden field
    const validationError =
      form.name.trim().length < 2
        ? "الاسم قصير جداً"
        : validatePhone(form.phone)
          ? validatePhone(form.phone)
          : !form.email.trim() && !form.phone.trim()
          ? "أدخلي البريد الإلكتروني أو رقم الهاتف ليتمكن الفريق من الرد."
          : form.message.trim().length < 5
            ? "الرسالة قصيرة جداً"
            : null;
    if (validationError) {
      setErrorMessage(validationError);
      toast.error(t(validationError));
      return;
    }
    setErrorMessage(null);
    setSending(true);
    try {
      await sendContactMessage(form);
      setSent(true);
      setForm({ name: "", email: "", phone: "", message: "", website: "" });
      toast.success(t("تم إرسال رسالتك. شكراً لتواصلك!"));
    } catch {
      const message = isSupabaseConfigured
        ? "تعذر إرسال الرسالة. حاولي مرة أخرى."
        : "الخدمة غير متاحة حالياً. حاول مرة أخرى بعد قليل أو تواصل مع إدارة القسم.";
      setErrorMessage(message);
      toast.error(t(message));
    } finally {
      setSending(false);
    }
  }

  return (
    <section id="contact" className="mt-16 scroll-mt-6">
      <div className="grid gap-10 rounded-[2rem] bg-secondary/70 p-6 sm:p-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div>
          <div className="inline-flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <MessageCircle className="size-6" />
          </div>
          <h2 className="mt-5 font-display text-3xl font-bold">{t("تواصلي معنا")}</h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">
            {t("لديكِ سؤال أو استفسار؟ اكتبي لنا وسيرد عليكِ فريق القسم.")}
          </p>
          <ul className="mt-6 space-y-3 text-sm text-muted-foreground">
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
              <span>
                {t(clinicContact.address)}{" "}
                <a href={clinicContact.mapsUrl} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
                  {t("الاتجاهات")}
                </a>
              </span>
            </li>
            {clinicContact.phones.map((phone) => (
              <li key={phone} className="flex items-center gap-3">
                <Phone className="size-4 shrink-0 text-primary" />
                <a href={`tel:${phone.replaceAll(" ", "")}`} dir="ltr" className="hover:text-primary">{phone}</a>
              </li>
            ))}
            <li className="flex items-center gap-3">
              <Mail className="size-4 shrink-0 text-primary" />
              <a href={`mailto:${clinicContact.email}`} dir="ltr" className="hover:text-primary">{clinicContact.email}</a>
            </li>
            <li className="flex items-center gap-3">
              <Clock className="size-4 shrink-0 text-primary" /> {t(clinicContact.hours)}
            </li>
            <li className="flex items-center gap-3">
              <MessageCircle className="size-4 shrink-0 text-primary" />
              <a href={`https://wa.me/2${clinicContact.phones[0]!.replaceAll(" ", "")}`} target="_blank" rel="noreferrer" className="font-medium text-primary hover:underline">
                {t("راسلينا على واتساب")}
              </a>
            </li>
            <li className="flex items-center gap-3 font-medium text-foreground">
              <Siren className="size-4 shrink-0 text-primary" /> <span>{t(clinicContact.emergency)} — <a href={`tel:${clinicContact.emergencyPhone}`} dir="ltr" className="font-medium text-primary hover:underline">{clinicContact.emergencyPhone}</a> · {t("الإسعاف")} <a href={`tel:${clinicContact.ambulancePhone}`} dir="ltr" className="font-bold text-destructive hover:underline">{clinicContact.ambulancePhone}</a></span>
            </li>
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">
            {t("رسالتك من النموذج تصل إلى إدارة القسم، ونرد خلال يوم عمل واحد.")}
          </p>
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
                <input className={`${field} mt-1.5`} dir="ltr" inputMode="tel" value={form.phone} onChange={set("phone")} maxLength={11} autoComplete="tel" placeholder="01012345678" />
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
            {errorMessage && (
              <p role="alert" className="rounded-2xl border border-destructive/40 bg-destructive/5 p-3 text-sm font-medium text-destructive">
                {t(errorMessage)}
              </p>
            )}
            <button
              type="submit"
              disabled={sending}
              className="btn-grow inline-flex items-center gap-2 rounded-full bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground shadow-soft hover:bg-primary/90 disabled:opacity-60"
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
