"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CalendarClock } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { apiRequest } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface PeriodRow {
  period_number: number;
  start_time: string;
  end_time: string;
  subject_name_ar: string;
  subject_name_en: string;
  section_name_ar: string;
  section_name_en: string;
}

interface TeacherSummary {
  todays_periods: PeriodRow[];
  pending_submissions: number;
  my_courses: number;
  published_lessons: number;
}

export default function TeacherPortalPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const [summary, setSummary] = React.useState<TeacherSummary | null>(null);
  const [error, setError] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    apiRequest<{ data: TeacherSummary }>("/dashboards/teacher", { locale })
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

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-6">
        <PageHeader
          title={isAr ? "بوابة المعلم" : "Teacher Portal"}
          description={isAr ? "جدول اليوم، رصد الحضور، الدرجات، والواجبات" : "Today's timetable, attendance marking, gradebook, and assignments"}
          action={
            <Link href={`/${locale}/school/attendance`}>
              <Button>{isAr ? "رصد الحضور الآن" : "Take Attendance"}</Button>
            </Link>
          }
        />

        {error && (
          <p className="text-sm text-error">
            {isAr ? "تعذر تحميل بيانات اللوحة." : "Could not load dashboard data."}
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
                <h2 className="text-sm font-semibold">{isAr ? "حصص اليوم" : "Today's Periods"}</h2>
              </CardHeader>
              <CardContent>
                {summary.todays_periods.length === 0 ? (
                  <EmptyState icon={CalendarClock} title={isAr ? "لا توجد حصص اليوم" : "No periods scheduled today"} className="py-4" />
                ) : (
                  <ul className="space-y-2">
                    {summary.todays_periods.map((p) => (
                      <li key={p.period_number} className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-ink">
                          {isAr ? p.subject_name_ar : p.subject_name_en} — {isAr ? p.section_name_ar : p.section_name_en}
                        </span>
                        <span className="text-ink-muted">
                          {p.start_time.slice(0, 5)}–{p.end_time.slice(0, 5)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <h2 className="text-sm font-semibold">{isAr ? "واجبات بانتظار التصحيح" : "Pending Submissions"}</h2>
                <Badge variant={summary.pending_submissions > 0 ? "warning" : "success"}>{summary.pending_submissions}</Badge>
              </CardHeader>
              <CardContent className="text-xs text-ink-muted">
                {isAr ? "تسليمات الطلاب التي لم يتم رصد درجة لها بعد." : "Student submissions that don't have a score yet."}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold">{isAr ? "مقرراتي ودروسي" : "My Courses & Lessons"}</h2>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-4 text-xs">
                  <span className="text-ink">
                    <strong className="text-base">{summary.my_courses}</strong> {isAr ? "مقرر" : "courses"}
                  </span>
                  <span className="text-ink">
                    <strong className="text-base">{summary.published_lessons}</strong> {isAr ? "درس" : "lessons"}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
