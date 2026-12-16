"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent } from "@/components/ui/Card";
import { DualDateBadges } from "@/components/ui/DualDateBadges";
import { StatCardSkeleton } from "@/components/ui/Skeleton";
import { PageHeader } from "@/components/ui/PageHeader";
import { apiRequest } from "@/lib/api";
import { dictionaries, type Locale } from "@/i18n/dictionaries";

interface SummaryData {
  active_students: number;
  attendance_rate: number | null;
  collected_sar: number;
  pending_approvals: number;
}

export default function SchoolDashboardPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const t = dictionaries[locale];
  const isAr = locale === "ar";

  const [summary, setSummary] = React.useState<SummaryData | null>(null);
  const [error, setError] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    apiRequest<{ data: SummaryData }>("/analytics/summary", { locale })
      .then((res) => {
        if (active) setSummary(res.data);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [locale]);

  const kpis = summary
    ? [
        { label: t.activeStudents, value: summary.active_students.toLocaleString(), hint: isAr ? "طالب نشط حالياً" : "Currently enrolled" },
        {
          label: t.attendanceRate,
          value: summary.attendance_rate === null ? "—" : `${summary.attendance_rate}%`,
          hint: isAr ? "من إجمالي السجلات المرصودة اليوم" : "Of today's recorded attendance",
        },
        {
          label: t.feeCollection,
          value: `${summary.collected_sar.toLocaleString()} ${t.sar}`,
          hint: isAr ? "إجمالي المدفوعات الناجحة" : "Total succeeded payments",
        },
        {
          label: t.pendingApprovals,
          value: summary.pending_approvals.toLocaleString(),
          hint: isAr ? "طلبات غياب وإجازات بانتظار الاعتماد" : "Absence & leave requests awaiting review",
        },
      ]
    : [];

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-6">
        <PageHeader title={t.dashboard} description={t.welcomeUser} action={<DualDateBadges locale={locale} />} />

        {error && (
          <p className="text-sm text-error">{isAr ? "تعذر تحميل بيانات اللوحة." : "Could not load dashboard data."}</p>
        )}

        {!summary ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </div>
        ) : (
          <div className="grid animate-stagger gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpis.map((kpi) => (
              <Card key={kpi.label}>
                <CardContent className="space-y-1.5">
                  <p className="text-xs font-semibold text-ink-secondary">{kpi.label}</p>
                  <p className="tabular-nums text-2xl font-bold text-ink">{kpi.value}</p>
                  <p className="text-xs text-ink-muted">{kpi.hint}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
