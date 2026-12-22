import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { PreferencesProvider } from "../components/Preferences";
import { AuthProvider } from "../lib/auth";
import { Toaster } from "../components/ui/sonner";
import { GlobalExtras } from "../components/GlobalExtras";

/**
 * 404/error screens render outside PreferencesProvider, so read the saved
 * language directly. Arabic is the default, matching PreferencesProvider.
 */
function useSavedLanguage(): "ar" | "en" {
  const [language, setLanguage] = useState<"ar" | "en">("ar");
  useEffect(() => {
    try {
      if (localStorage.getItem("clinic-language") === "en") setLanguage("en");
    } catch {
      // Storage unavailable: keep the Arabic default.
    }
  }, []);
  return language;
}

function NotFoundComponent() {
  const language = useSavedLanguage();
  const ar = language === "ar";
  return (
    <div
      dir={ar ? "rtl" : "ltr"}
      className="flex min-h-screen items-center justify-center bg-background px-4"
    >
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          {ar ? "الصفحة غير موجودة" : "Page not found"}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {ar
            ? "الصفحة التي تبحث عنها غير موجودة أو تم نقلها."
            : "The page you're looking for doesn't exist or has been moved."}
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="btn-grow inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            {ar ? "العودة للرئيسية" : "Go home"}
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();
  const language = useSavedLanguage();
  const ar = language === "ar";
  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);

  return (
    <div
      dir={ar ? "rtl" : "ltr"}
      className="flex min-h-screen items-center justify-center bg-background px-4"
    >
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          {ar ? "تعذر تحميل هذه الصفحة" : "This page didn't load"}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {ar
            ? "حدث خطأ من جهتنا. جرّب التحديث أو عد إلى الصفحة الرئيسية."
            : "Something went wrong on our end. You can try refreshing or head back home."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            {ar ? "حاول مرة أخرى" : "Try again"}
          </button>
          <a
            href="/"
            className="btn-grow inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground hover:bg-accent"
          >
            {ar ? "العودة للرئيسية" : "Go home"}
          </a>
        </div>
      </div>
    </div>
  );
}

/** Subtle top progress bar while a route transition is pending. */
function RouteProgress() {
  const pending = useRouterState({
    select: (state) => state.isLoading || state.status === "pending",
  });
  if (!pending) return null;
  return (
    <div
      role="progressbar"
      aria-label="Loading"
      className="fixed inset-x-0 top-0 z-50 h-1 overflow-hidden bg-primary/20"
    >
      <div className="h-full w-1/3 animate-route-progress bg-primary" />
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    // Each content route, / included, can still set its own head() as needed.
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      // The app has its own Arabic/English switcher. Stop Chrome's
      // auto-translate from re-translating the page (it mangles proper
      // names, e.g. دعاء إبراهيم -> "Ibrahim's Prayer").
      { name: "google", content: "notranslate" },
      { title: "حياة — رعاية متكاملة لصحة المرأة" },
      {
        name: "description",
        content:
          "HAYAH Obstetrics & Gynecology — book your appointment and follow your pregnancy.",
      },
      { name: "author", content: "HAYAH" },
      { property: "og:title", content: "HAYAH — Women's Health & Gynecology" },
      {
        property: "og:description",
        content:
          "Obstetrics & gynecology care — appointments, pregnancy follow-up, scans and reports in your private page.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Readex+Pro:wght@300;400;500;600;700&family=Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700&family=Amiri:wght@400;700&display=swap",
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "shortcut icon", href: "/favicon.ico", type: "image/x-icon" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  // Arabic is the default language; PreferencesProvider updates lang/dir
  // when the user switches. Declaring "en" here made Chrome treat the
  // Arabic UI as foreign text and auto-translate it.
  return (
    <html lang="ar" dir="rtl" translate="no">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function ScrollProgress() {
  const [scale, setScale] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setScale(max > 0 ? Math.min(1, window.scrollY / max) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return <div aria-hidden="true" className="scroll-progress" style={{ transform: `scaleX(${scale})` }} />;
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <QueryClientProvider client={queryClient}>
      <PreferencesProvider>
        <AuthProvider>
          <RouteProgress />
          <ScrollProgress />
          {/* Required: nested routes render here. Removing <Outlet />
          <GlobalExtras /> breaks all child routes. */}
          <div key={pathname} className="page-enter">
            <Outlet />
          </div>
          <Toaster richColors closeButton position="top-center" />
        </AuthProvider>
      </PreferencesProvider>
    </QueryClientProvider>
  );
}
