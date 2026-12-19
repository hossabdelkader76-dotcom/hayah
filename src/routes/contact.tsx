import { createFileRoute } from "@tanstack/react-router";
import { PublicShell } from "@/components/PublicShell";
import { ContactSection } from "@/components/ContactSection";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "تواصل معنا — حياة" },
      {
        name: "description",
        content:
          "تواصل مع قسم النساء والتوليد في حياة: العنوان، أرقام الهاتف، مواعيد العمل، ونموذج مراسلة.",
      },
    ],
  }),
  component: ContactPage,
});

/** "Contact us" leads here: department details, hours, map link and the
 *  message form (messages land in the admin inbox). */
function ContactPage() {
  return (
    <PublicShell
      title="تواصل معنا"
      subtitle="قسم النساء والتوليد — يسعدنا الرد على استفساراتك في مواعيد العمل"
    >
      <ContactSection />
    </PublicShell>
  );
}
