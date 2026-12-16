import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import type { Locale } from "@/i18n/dictionaries";

export default async function ReportsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const reportTypes = [
    { ar: "تقارير الطلاب والقبول", en: "Student & Admission Reports" },
    { ar: "تقارير الحضور والأداء الأكاديمي", en: "Attendance & Academic Reports" },
    { ar: "التقارير المالية والميزانيات", en: "Financial & Ledger Reports" },
    { ar: "تقارير الموارد البشرية والنقل", en: "HR, Payroll & Transport Reports" },
  ];

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">{isAr ? "التقارير وذكاء الأعمال" : "Analytics & Reporting"}</h1>
          <p className="text-sm text-ink-secondary">
            {isAr ? "تصدير PDF و Excel متوافق مع العربية وتقارير مجدولة" : "Arabic-compatible PDF, Excel, and CSV exports with scheduled delivery"}
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {reportTypes.map((r) => (
            <Card key={r.en}>
              <CardHeader><h2 className="text-sm font-semibold">{isAr ? r.ar : r.en}</h2></CardHeader>
              <CardContent className="text-xs text-ink-muted">{isAr ? "جاهز للتصفية حسب الفرع والصف والفترة." : "Filterable by campus, grade, section, and date range."}</CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
