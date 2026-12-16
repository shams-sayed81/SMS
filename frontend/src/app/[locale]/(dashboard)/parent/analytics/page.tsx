"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { GraduationCap, BookOpen, Users as UsersIcon } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { PageHeader } from "@/components/ui/PageHeader";
import { StatCardSkeleton, CardSkeleton } from "@/components/ui/Skeleton";
import { EmptyState } from "@/components/ui/EmptyState";
import { apiRequest } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface ChildRow {
  id: number;
  first_name_ar: string;
  family_name_ar: string;
  first_name_en: string;
  family_name_en: string;
}

interface GradePoint {
  score: number;
  max_score: number;
  subject_name_ar: string;
  subject_name_en: string;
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

export default function ParentAnalyticsPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const [children, setChildren] = React.useState<ChildRow[]>([]);
  const [selectedChild, setSelectedChild] = React.useState<number | null>(null);
  const [data, setData] = React.useState<AnalyticsData | null>(null);

  React.useEffect(() => {
    apiRequest<{ data: { children?: ChildRow[] } }>("/dashboards/parent", { locale }).then((res) => {
      const list = res.data.children ?? [];
      setChildren(list);
      setSelectedChild((prev) => prev ?? list[0]?.id ?? null);
    });
  }, [locale]);

  React.useEffect(() => {
    if (!selectedChild) return;
    apiRequest<{ data: AnalyticsData }>(`/dashboards/parent/analytics?student_id=${selectedChild}`, { locale })
      .then((res) => setData(res.data))
      .catch(() => setData(null));
  }, [selectedChild, locale]);

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-6">
        <PageHeader
          title={isAr ? "تحليلات التعلم" : "Learning Analytics"}
          description={isAr ? "متابعة أداء وتقدم أبنائك الدراسي" : "Track your children's academic performance and progress"}
          action={
            children.length > 0 && (
              <select
                aria-label={isAr ? "اختيار الابن" : "Select Child"}
                value={selectedChild ?? ""}
                onChange={(e) => setSelectedChild(Number(e.target.value))}
                className="h-10 rounded-[6px] border border-border-base bg-surface px-3 text-sm font-semibold text-ink"
              >
                {children.map((c) => (
                  <option key={c.id} value={c.id}>
                    {isAr ? `${c.first_name_ar} ${c.family_name_ar}` : `${c.first_name_en} ${c.family_name_en}`}
                  </option>
                ))}
              </select>
            )
          }
        />

        {children.length === 0 ? (
          <EmptyState
            icon={UsersIcon}
            title={isAr ? "لا يوجد أبناء مرتبطون" : "No linked children"}
            description={isAr ? "لا يوجد أبناء مرتبطون بهذا الحساب." : "No children linked to this account."}
          />
        ) : !data ? (
          <div className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <StatCardSkeleton />
              <StatCardSkeleton />
            </div>
            <CardSkeleton />
            <CardSkeleton />
          </div>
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
                <h2 className="text-sm font-semibold">{isAr ? "تقدم المقررات" : "Course Progress"}</h2>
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
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
