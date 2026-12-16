"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Award, GraduationCap, BookOpen } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCardSkeleton, CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { apiRequest } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface GradePoint {
  score: number;
  max_score: number;
  subject_name_ar: string;
  subject_name_en: string;
  updated_at: string;
}

interface CourseProgress {
  course_title_ar: string;
  course_title_en: string;
  percent_complete: number;
}

interface AnalyticsData {
  linked: boolean;
  grade_trend?: GradePoint[];
  attendance?: { present: number; total: number; rate: number | null };
  assignment_completion?: { submitted: number; total: number; rate: number | null };
  course_progress?: CourseProgress[];
}

interface CredentialRow {
  uuid: string;
  verification_code: string;
  issued_at: string;
  course_title_ar: string;
  course_title_en: string;
}

export default function StudentAnalyticsPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const [data, setData] = React.useState<AnalyticsData | null>(null);
  const [credentials, setCredentials] = React.useState<CredentialRow[]>([]);

  React.useEffect(() => {
    apiRequest<{ data: AnalyticsData }>("/lms/my-analytics", { locale })
      .then((res) => setData(res.data))
      .catch(() => setData(null));
    apiRequest<{ data: { linked: boolean; credentials?: CredentialRow[] } }>("/lms/my-credentials", { locale })
      .then((res) => setCredentials(res.data.credentials ?? []))
      .catch(() => setCredentials([]));
  }, [locale]);

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-6">
        <PageHeader
          title={isAr ? "تحليلات التعلم" : "Learning Analytics"}
          description={isAr ? "نظرة شاملة على أدائك وتقدمك الدراسي" : "A complete view of your performance and progress"}
        />

        {!data ? (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <StatCardSkeleton />
              <StatCardSkeleton />
            </div>
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : !data.linked ? (
          <p className="text-sm text-ink-muted">{isAr ? "هذا الحساب غير مرتبط بسجل طالب." : "This account isn't linked to a student record."}</p>
        ) : (
          <div className="animate-stagger space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <h2 className="text-sm font-semibold">{isAr ? "نسبة الحضور (آخر 30 يوماً)" : "Attendance (last 30 days)"}</h2>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-ink">
                    {data.attendance?.rate ?? "—"}
                    {data.attendance?.rate !== null && "%"}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {data.attendance?.present ?? 0}/{data.attendance?.total ?? 0} {isAr ? "يوم حضور" : "days present"}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <h2 className="text-sm font-semibold">{isAr ? "نسبة إنجاز الواجبات" : "Assignment Completion"}</h2>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-ink">
                    {data.assignment_completion?.rate ?? "—"}
                    {data.assignment_completion?.rate !== null && "%"}
                  </p>
                  <p className="text-xs text-ink-muted">
                    {data.assignment_completion?.submitted ?? 0}/{data.assignment_completion?.total ?? 0}{" "}
                    {isAr ? "واجب مُسلَّم" : "assignments submitted"}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold">{isAr ? "اتجاه الدرجات" : "Grade Trend"}</h2>
              </CardHeader>
              <CardContent>
                {!data.grade_trend || data.grade_trend.length === 0 ? (
                  <EmptyState icon={GraduationCap} title={isAr ? "لا توجد درجات منشورة بعد" : "No published grades yet"} className="py-4" />
                ) : (
                  <div className="space-y-3">
                    {data.grade_trend.map((g, i) => {
                      const pct = Math.round((g.score / g.max_score) * 100);
                      return (
                        <div key={i} className="space-y-1">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-ink">{isAr ? g.subject_name_ar : g.subject_name_en}</span>
                            <span className="text-ink-muted">
                              {g.score}/{g.max_score} ({pct}%)
                            </span>
                          </div>
                          <div className="h-2 w-full overflow-hidden rounded-full bg-elevated">
                            <div
                              className={`h-full rounded-full transition-[width] duration-700 ease-out ${pct >= 60 ? "bg-success" : pct >= 40 ? "bg-warning" : "bg-error"}`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold">{isAr ? "تقدمي في المقررات" : "My Course Progress"}</h2>
              </CardHeader>
              <CardContent>
                {!data.course_progress || data.course_progress.length === 0 ? (
                  <EmptyState icon={BookOpen} title={isAr ? "لا توجد مقررات مسجلة" : "No enrolled courses"} className="py-4" />
                ) : (
                  <div className="space-y-3">
                    {data.course_progress.map((c, i) => (
                      <div key={i} className="space-y-1">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-ink">{isAr ? c.course_title_ar : c.course_title_en}</span>
                          <span className="text-ink-muted">{c.percent_complete}%</span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-elevated">
                          <div
                            className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out"
                            style={{ width: `${c.percent_complete}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold">{isAr ? "شهاداتي" : "My Certificates"}</h2>
              </CardHeader>
              <CardContent>
                {credentials.length === 0 ? (
                  <EmptyState
                    icon={Award}
                    title={isAr ? "لا توجد شهادات بعد" : "No certificates yet"}
                    description={isAr ? "أكمل مقرراً بالكامل للحصول على شهادة." : "Complete a course fully to earn a certificate."}
                    className="py-4"
                  />
                ) : (
                  <ul className="space-y-2">
                    {credentials.map((c) => (
                      <li key={c.uuid} className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-2 font-semibold text-ink">
                          <Award className="h-4 w-4 text-primary" />
                          {isAr ? c.course_title_ar : c.course_title_en}
                        </span>
                        <span className="font-mono text-ink-muted">{c.verification_code}</span>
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
