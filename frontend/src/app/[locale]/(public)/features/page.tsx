import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import type { Locale } from "@/i18n/dictionaries";

export default async function FeaturesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const modules = [
    { ar: "شؤون الطلاب والقبول (SIS)", en: "Student Information & Admissions" },
    { ar: "الجداول الدراسية وكشف التعارضات", en: "Timetables & Conflict Detection" },
    { ar: "الاختبارات والدرجات وبنوك الأسئلة", en: "Exams, Question Banks & Grade Locks" },
    { ar: "المالية والمحاسبة و ZATCA", en: "Finance, General Ledger & ZATCA" },
    { ar: "الموارد البشرية ومسيرات الرواتب", en: "HR & Monthly Payroll (WPS)" },
    { ar: "النقل المدرسي والعيادة والمكتبة", en: "Transport, Health Clinic & Library" },
  ];

  return (
    <div className="min-h-screen bg-canvas px-4 py-12">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="flex items-center justify-between">
          <h1 className="text-3xl font-bold text-primary-deep">{isAr ? "مزايا المنصة" : "Platform Features"}</h1>
          <Link href={`/${locale}/demo`} className="text-sm font-semibold text-primary hover:underline">
            {isAr ? "اطلب عرضاً توضيحياً" : "Request Demo"}
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {modules.map((m) => (
            <Card key={m.en}>
              <CardHeader><h2 className="text-base font-semibold">{isAr ? m.ar : m.en}</h2></CardHeader>
              <CardContent className="text-xs text-ink-secondary">
                {isAr ? "وحدة متكاملة بصلاحيات دقيقة وتقارير فورية." : "Fully integrated module with RBAC and real-time analytics."}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
