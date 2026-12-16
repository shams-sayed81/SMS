import type { Locale } from "@/i18n/dictionaries";
import { ToastProvider } from "@/components/ui/Toast";

export function generateStaticParams() {
  return [{ locale: "ar" }, { locale: "en" }];
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const resolvedLocale: Locale = locale === "en" ? "en" : "ar";

  return (
    <div dir={resolvedLocale === "ar" ? "rtl" : "ltr"} lang={resolvedLocale}>
      <ToastProvider>{children}</ToastProvider>
    </div>
  );
}
