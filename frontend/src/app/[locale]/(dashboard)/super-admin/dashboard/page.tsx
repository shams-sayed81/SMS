import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import type { Locale } from "@/i18n/dictionaries";

export default async function SuperAdminDashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: rawLocale } = await params;
  const locale: Locale = rawLocale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-ink">{isAr ? "لوحة تحكم مدير المنصة" : "Platform Super Admin"}</h1>
            <p className="text-sm text-ink-secondary">
              {isAr ? "إدارة المدارس المشتركة، الباقات، الأعلام البرمجية، ومراقبة النظام" : "Manage tenant organizations, subscription plans, feature flags, and platform health"}
            </p>
          </div>
          <Badge variant="primary">SaaS Control Plane</Badge>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card><CardHeader><h2 className="text-sm font-semibold">{isAr ? "المؤسسات النشطة" : "Active Tenants"}</h2></CardHeader><CardContent className="tabular-nums text-2xl font-bold">—</CardContent></Card>
          <Card><CardHeader><h2 className="text-sm font-semibold">{isAr ? "الاشتراكات" : "Subscriptions"}</h2></CardHeader><CardContent className="tabular-nums text-2xl font-bold">—</CardContent></Card>
          <Card><CardHeader><h2 className="text-sm font-semibold">{isAr ? "استهلاك التخزين" : "Storage Usage"}</h2></CardHeader><CardContent className="tabular-nums text-2xl font-bold">—</CardContent></Card>
          <Card><CardHeader><h2 className="text-sm font-semibold">{isAr ? "سجلات التدقيق" : "Audit Events"}</h2></CardHeader><CardContent className="tabular-nums text-2xl font-bold">—</CardContent></Card>
        </div>
      </div>
    </DashboardShell>
  );
}
