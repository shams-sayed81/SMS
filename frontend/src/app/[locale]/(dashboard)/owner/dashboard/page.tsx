import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import type { Locale } from "@/i18n/dictionaries";

export default async function OwnerDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">{isAr ? "لوحة مالك المجموعة التعليمية" : "School / Group Owner Executive"}</h1>
          <p className="text-sm text-ink-secondary">
            {isAr ? "مقارنة أداء الفروع، التحصيل المالي، ونمو التسجيل" : "Multi-campus performance comparisons, financial summaries, and enrollment KPIs"}
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          <Card><CardHeader><h2 className="text-sm font-semibold">{isAr ? "مقارنة الفروع" : "Branch Comparison"}</h2></CardHeader><CardContent className="text-xs text-ink-muted">{isAr ? "تُعرض مؤشرات كل فرع بعد الربط." : "Campus metrics populate from /api/v1/analytics."}</CardContent></Card>
          <Card><CardHeader><h2 className="text-sm font-semibold">{isAr ? "الملخص المالي" : "Financial Summary"}</h2></CardHeader><CardContent className="text-xs text-ink-muted">{isAr ? "الإيرادات والمصروفات بالريال السعودي." : "Consolidated SAR revenue & expenses."}</CardContent></Card>
          <Card><CardHeader><h2 className="text-sm font-semibold">{isAr ? "إحصائيات القبول" : "Enrollment Trends"}</h2></CardHeader><CardContent className="text-xs text-ink-muted">{isAr ? "الطاقة الاستيعابية ونسب الإشغال." : "Seat capacity & conversion rates."}</CardContent></Card>
        </div>
      </div>
    </DashboardShell>
  );
}
