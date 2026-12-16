import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { Locale } from "@/i18n/dictionaries";

export default async function IntegrationsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const adapters = [
    { key: "zatca", nameAr: "هيئة الزكاة والضريبة والجمارك (ZATCA)", nameEn: "ZATCA Fatoora E-Invoicing", status: "unconfigured" },
    { key: "noor", nameAr: "نظام نور (وزارة التعليم)", nameEn: "Ministry of Education — Noor", status: "unconfigured" },
    { key: "madrasati", nameAr: "منصة مدرستي", nameEn: "Madrasati Platform", status: "unconfigured" },
    { key: "nafath", nameAr: "النفاذ الوطني الموحد (نفاذ)", nameEn: "Nafath National SSO", status: "unconfigured" },
    { key: "moyasar", nameAr: "بوابة الدفع الإلكتروني (Moyasar)", nameEn: "Moyasar Payment Gateway", status: "unconfigured" },
    { key: "unifonic", nameAr: "رسائل الجوال (Unifonic SMS)", nameEn: "Unifonic SMS Gateway", status: "unconfigured" },
  ];

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">{isAr ? "التكاملات والربط الحكومي والتقني" : "Saudi Integrations & Adapters"}</h1>
          <p className="text-sm text-ink-secondary">
            {isAr
              ? "إعداد مفاتيح الربط ومراقبة حالة الاتصال وسجلات المزامنة (لا يتم تفعيل أي تكامل بدون بيانات اعتماد حقيقية)"
              : "Configure credentials, inspect connection health, and view sync logs (no adapter is marked active without live credentials)"}
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {adapters.map((a) => (
            <Card key={a.key}>
              <CardHeader className="flex flex-row items-center justify-between gap-2">
                <h2 className="text-sm font-semibold">{isAr ? a.nameAr : a.nameEn}</h2>
                <Badge variant="neutral">{isAr ? "غير مهيأ" : "Not Configured"}</Badge>
              </CardHeader>
              <CardContent className="text-xs text-ink-muted">
                {isAr ? "يتطلب إدخال مفاتيح الاعتماد والبيئة (Sandbox / Production)." : "Requires API credentials and environment selection."}
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}
