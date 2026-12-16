import Link from "next/link";
import { ArrowLeft, ArrowRight, GraduationCap, ShieldCheck, Building2, Globe2 } from "lucide-react";
import { dictionaries, type Locale } from "@/i18n/dictionaries";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

export default async function PublicHomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const t = dictionaries[locale];
  const isRtl = locale === "ar";
  const ArrowIcon = isRtl ? ArrowLeft : ArrowRight;

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-divider bg-surface">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 lg:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-[8px] bg-primary-deep text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-base font-bold text-primary-deep">{t.brand}</span>
          </div>

          <div className="flex items-center gap-3">
            <nav className="hidden items-center gap-4 text-xs font-semibold text-ink-secondary md:flex">
              <Link href={`/${locale}/features`} className="hover:text-ink">{isRtl ? "المزايا" : "Features"}</Link>
              <Link href={`/${locale}/pricing`} className="hover:text-ink">{isRtl ? "الباقات" : "Pricing"}</Link>
              <Link href={`/${locale}/admissions`} className="hover:text-ink">{t.admissions}</Link>
              <Link href={`/${locale}/demo`} className="hover:text-ink">{t.requestDemo}</Link>
            </nav>
            <Link
              href={locale === "ar" ? "/en" : "/ar"}
              className="rounded-[6px] border border-border-base px-3 py-1.5 text-xs font-semibold text-ink-secondary hover:bg-elevated"
            >
              {locale === "ar" ? "English" : "العربية"}
            </Link>
            <Link
              href={`/${locale}/login`}
              className="inline-flex h-9 items-center rounded-[6px] bg-primary px-4 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              {t.login}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-12 lg:px-6 lg:py-20">
        <div className="max-w-3xl space-y-6">
          <Badge variant="primary">Saudi Education Enterprise Platform • KSA</Badge>
          <h1 className="text-3xl font-bold tracking-tight text-primary-deep sm:text-4xl">
            {t.brand}
          </h1>
          <p className="text-base leading-relaxed text-ink-secondary">{t.tagline}</p>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href={`/${locale}/school/dashboard`}
              className="inline-flex h-11 items-center gap-2 rounded-[6px] bg-primary px-5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              <span>{t.explorePortals}</span>
              <ArrowIcon className="h-4 w-4" />
            </Link>
            <Link
              href={`/${locale}/login`}
              className="inline-flex h-11 items-center rounded-[6px] border border-border-base bg-surface px-5 text-sm font-semibold text-ink hover:bg-elevated"
            >
              {t.login}
            </Link>
          </div>
        </div>

        <div className="mt-14 grid gap-6 md:grid-cols-3">
          <Card>
            <CardContent className="space-y-2">
              <Building2 className="h-6 w-6 text-primary" />
              <h2 className="text-base font-semibold">
                {isRtl ? "تعدد المدارس والفروع" : "Multi-School & Multi-Campus"}
              </h2>
              <p className="text-sm text-ink-secondary">
                {isRtl
                  ? "عزل كامل للبيانات على مستوى المؤسسة والفرع مع لوحات تحكم مخصصة لـ 27 دوراً وظيفياً."
                  : "Strict tenant and campus isolation with dedicated portals across 27 operational roles."}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-2">
              <ShieldCheck className="h-6 w-6 text-primary" />
              <h2 className="text-base font-semibold">
                {isRtl ? "جاهزية تنظيمية سعودية" : "Saudi Regulatory Readiness"}
              </h2>
              <p className="text-sm text-ink-secondary">
                {isRtl
                  ? "دعم التقويم الهجري والميلادي، الفوترة الإلكترونية ZATCA، ومسارات المرحلة الثانوية."
                  : "Dual Hijri/Gregorian calendars, SAR accounting, ZATCA e-invoicing adapters, and Saudi secondary tracks."}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="space-y-2">
              <Globe2 className="h-6 w-6 text-primary" />
              <h2 className="text-base font-semibold">
                {isRtl ? "عربي أولاً — RTL أصيل" : "Arabic-First Native RTL"}
              </h2>
              <p className="text-sm text-ink-secondary">
                {isRtl
                  ? "تجربة مستخدم عربية وإنجليزية متكاملة عبر الويب وتطبيق الجوال الموحد."
                  : "Full bilingual Arabic RTL and English LTR across Next.js web portals and Flutter mobile."}
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
