import { createFileRoute, Link } from "@tanstack/react-router";
import { Brand, BrandFooter } from "@/components/Brand";
import { PreferencesBar, usePreferences } from "@/components/Preferences";
import { SignInForm } from "@/components/SignInForm";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "تسجيل الدخول — حياة" },
      {
        name: "description",
        content: "تسجيل الدخول إلى حسابك في قسم النساء والتوليد — حياة.",
      },
    ],
  }),
  component: LoginPage,
});

/** Sign-in only. Patients, doctors, nurses and admin all log in here;
 *  new patient accounts are created on the separate /signup page. */
function LoginPage() {
  const { t } = usePreferences();
  return (
    <div className="flex min-h-screen flex-col bg-hero">
      <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Brand />
          <PreferencesBar />
        </div>
        <div className="mx-auto mt-14 max-w-lg">
          <SignInForm />
          <p className="mt-5 text-center text-sm text-muted-foreground">
            {t("ليس لديكِ حساب بعد؟")}{" "}
            <Link to="/signup" className="font-semibold text-primary hover:underline">
              {t("أنشئي حساب مريضة")}
            </Link>
          </p>
          <p className="mt-2 text-center text-xs text-muted-foreground">
            {t("حسابات الأطباء والتمريض ينشئها الأدمن مباشرة، ويقومون بتسجيل الدخول فقط.")}
          </p>
        </div>
      </div>
      <BrandFooter />
    </div>
  );
}
