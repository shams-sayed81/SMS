"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Users as UsersIcon, GraduationCap } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { apiRequest } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface ChildRow {
  id: number;
  uuid: string;
  first_name_ar: string;
  family_name_ar: string;
  first_name_en: string;
  family_name_en: string;
  attendance_today: string | null;
}

interface GradeRow {
  student_id: number;
  score: number;
  max_score: number;
  subject_name_ar: string;
  subject_name_en: string;
  updated_at: string;
}

interface ParentSummary {
  linked: boolean;
  children?: ChildRow[];
  fee_balance_sar?: number;
  recent_grades?: GradeRow[];
}

const attendanceVariant: Record<string, "success" | "error" | "warning" | "neutral"> = {
  present: "success",
  absent: "error",
  late: "warning",
  excused: "neutral",
  early_leave: "warning",
};

export default function ParentPortalPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const [selectedChild, setSelectedChild] = React.useState("all");

  const [summary, setSummary] = React.useState<ParentSummary | null>(null);
  const [error, setError] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    apiRequest<{ data: ParentSummary }>("/dashboards/parent", { locale })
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

  const children = summary?.children ?? [];
  const visibleGrades = (summary?.recent_grades ?? []).filter(
    (g) => selectedChild === "all" || g.student_id === Number(selectedChild)
  );
  const visibleChildren = selectedChild === "all" ? children : children.filter((c) => c.id === Number(selectedChild));

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-6">
        <PageHeader
          title={isAr ? "بوابة ولي الأمر" : "Parent Portal"}
          description={isAr ? "متابعة الأبناء، الحضور، الدرجات، الرسوم الدراسية، والنقل" : "Monitor linked children's attendance, grades, fees, and transport"}
          action={
            <>
              <select
                aria-label={isAr ? "اختيار الابن" : "Select Child"}
                value={selectedChild}
                onChange={(e) => setSelectedChild(e.target.value)}
                className="h-10 rounded-[6px] border border-border-base bg-surface px-3 text-sm font-semibold text-ink"
              >
                <option value="all">{isAr ? "جميع الأبناء المرتبطين" : "All Linked Children"}</option>
                {children.map((c) => (
                  <option key={c.id} value={c.id}>
                    {isAr ? `${c.first_name_ar} ${c.family_name_ar}` : `${c.first_name_en} ${c.family_name_en}`}
                  </option>
                ))}
              </select>
              <Link href={`/${locale}/parent/analytics`}>
                <Button size="sm">{isAr ? "تحليلات التعلم" : "Learning Analytics"}</Button>
              </Link>
            </>
          }
        />

        {error && (
          <p className="text-sm text-error">
            {isAr ? "تعذر تحميل بيانات اللوحة." : "Could not load dashboard data."}
          </p>
        )}

        {summary && !summary.linked && (
          <p className="text-sm text-ink-muted">
            {isAr ? "هذا الحساب غير مرتبط بأي طالب." : "This account isn't linked to any student."}
          </p>
        )}

        {!summary ? (
          <div className="grid gap-4 md:grid-cols-3">
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </div>
        ) : (
          <div className="grid animate-stagger gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold">{isAr ? "الحضور اليوم" : "Today's Attendance"}</h2>
              </CardHeader>
              <CardContent>
                {visibleChildren.length === 0 ? (
                  <EmptyState icon={UsersIcon} title={isAr ? "لا يوجد أبناء مرتبطون" : "No linked children"} className="py-4" />
                ) : (
                  <ul className="space-y-2">
                    {visibleChildren.map((c) => (
                      <li key={c.id} className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-ink">
                          {isAr ? `${c.first_name_ar} ${c.family_name_ar}` : `${c.first_name_en} ${c.family_name_en}`}
                        </span>
                        <Badge variant={c.attendance_today ? attendanceVariant[c.attendance_today] ?? "neutral" : "neutral"}>
                          {c.attendance_today ?? (isAr ? "لم يُرصد" : "not recorded")}
                        </Badge>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold">{isAr ? "الرصيد والرسوم" : "Fee Balance"}</h2>
              </CardHeader>
              <CardContent className="text-xs text-ink-muted">
                <span className="text-ink">
                  <strong className="text-base">{(summary.fee_balance_sar ?? 0).toLocaleString()}</strong>{" "}
                  {isAr ? "ر.س مستحقة" : "SAR outstanding"}
                </span>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold">{isAr ? "النتائج والواجبات" : "Grades & Homework"}</h2>
              </CardHeader>
              <CardContent>
                {visibleGrades.length === 0 ? (
                  <EmptyState icon={GraduationCap} title={isAr ? "لا توجد نتائج منشورة بعد" : "No published results yet"} className="py-4" />
                ) : (
                  <ul className="space-y-2">
                    {visibleGrades.map((g, i) => (
                      <li key={i} className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-ink">{isAr ? g.subject_name_ar : g.subject_name_en}</span>
                        <span className="text-ink-muted">
                          {g.score}/{g.max_score}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
