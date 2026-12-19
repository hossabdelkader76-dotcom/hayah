import { createFileRoute, Link } from "@tanstack/react-router";
import { Brand, BrandFooter } from "@/components/Brand";
import { PreferencesBar, usePreferences } from "@/components/Preferences";
import { SignUpForm } from "@/components/SignUpForm";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "إنشاء حساب مريضة — حياة" },
      {
        name: "description",
        content: "أنشئي حساب مريضة في قسم النساء والتوليد — حياة، لحجز المواعيد ومتابعة ملفك.",
      },
    ],
  }),
  component: SignUpPage,
});

/** Patient self sign-up only, on its own page separate from sign-in. */
function SignUpPage() {
  const { t } = usePreferences();
  return (
    <div className="flex min-h-screen flex-col bg-hero">
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Brand />
          <PreferencesBar />
        </div>
        <div className="mx-auto mt-14 max-w-2xl">
          <SignUpForm />
          <p className="mt-5 text-center text-sm text-muted-foreground">
            {t("لديكِ حساب بالفعل؟")}{" "}
            <Link to="/login" className="font-semibold text-primary hover:underline">
              {t("تسجيل الدخول")}
            </Link>
          </p>
        </div>
      </div>
      <BrandFooter />
    </div>
  );
}
