"use client";

import * as React from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { CalendarClock, GraduationCap } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { apiRequest } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface AssignmentRow {
  uuid: string;
  title_ar: string;
  title_en: string;
  due_at: string;
  max_score: number;
}

interface GradeRow {
  score: number;
  max_score: number;
  subject_name_ar: string;
  subject_name_en: string;
  updated_at: string;
}

interface StudentSummary {
  linked: boolean;
  my_courses?: number;
  upcoming_assignments?: AssignmentRow[];
  recent_grades?: GradeRow[];
}

export default function StudentPortalPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const [summary, setSummary] = React.useState<StudentSummary | null>(null);
  const [error, setError] = React.useState(false);

  React.useEffect(() => {
    let active = true;
    apiRequest<{ data: StudentSummary }>("/dashboards/student", { locale })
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
          title={isAr ? "بوابة الطالب" : "Student Portal"}
          description={isAr ? "الجدول الدراسي، الدروس الرقمية، الواجبات، والنتائج" : "Timetable, digital lessons, assignments, and grades"}
          action={
            <Link href={`/${locale}/student/analytics`}>
              <Button>{isAr ? "تحليلات التعلم" : "Learning Analytics"}</Button>
            </Link>
          }
        />

        {error && (
          <p className="text-sm text-error">
            {isAr ? "تعذر تحميل بيانات اللوحة." : "Could not load dashboard data."}
          </p>
        )}

        {summary && !summary.linked && (
          <p className="text-sm text-ink-muted">
            {isAr ? "هذا الحساب غير مرتبط بسجل طالب." : "This account isn't linked to a student record."}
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
                <h2 className="text-sm font-semibold">{isAr ? "المقررات الدراسية" : "My Courses"}</h2>
              </CardHeader>
              <CardContent className="text-xs text-ink-muted">
                <span className="text-ink">
                  <strong className="text-base">{summary.my_courses ?? 0}</strong> {isAr ? "مقرر منشور" : "published courses"}
                </span>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold">{isAr ? "الواجبات القادمة" : "Upcoming Assignments"}</h2>
              </CardHeader>
              <CardContent>
                {!summary.upcoming_assignments || summary.upcoming_assignments.length === 0 ? (
                  <EmptyState
                    icon={CalendarClock}
                    title={isAr ? "لا توجد واجبات قادمة" : "No upcoming assignments"}
                    className="py-4"
                  />
                ) : (
                  <ul className="space-y-2">
                    {summary.upcoming_assignments.map((a) => (
                      <li key={a.uuid} className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-ink">{isAr ? a.title_ar : a.title_en}</span>
                        <span className="text-ink-muted">{new Date(a.due_at).toLocaleDateString(isAr ? "ar-SA" : "en-US")}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold">{isAr ? "الشهادات والنتائج" : "Report Cards & Grades"}</h2>
              </CardHeader>
              <CardContent>
                {!summary.recent_grades || summary.recent_grades.length === 0 ? (
                  <EmptyState
                    icon={GraduationCap}
                    title={isAr ? "لا توجد نتائج منشورة بعد" : "No published results yet"}
                    className="py-4"
                  />
                ) : (
                  <ul className="space-y-2">
                    {summary.recent_grades.map((g, i) => (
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
