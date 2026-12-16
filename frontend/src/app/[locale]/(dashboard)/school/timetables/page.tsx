"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { useToast } from "@/components/ui/Toast";
import { apiRequest, type ApiError } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface TimetableSlot {
  id: number;
  section_id: number;
  subject_id: number;
  day_of_week: number;
  period_number: number;
}

interface Timetable {
  id: number;
  title_ar: string;
  title_en: string;
  status: string;
  slots: TimetableSlot[];
}

interface Subject {
  id: number;
  name_ar: string;
  name_en: string;
}

interface Section {
  id: number;
  name_ar: string;
  name_en: string;
}

export default function TimetablesPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const { showToast } = useToast();

  const [timetable, setTimetable] = React.useState<Timetable | null>(null);
  const [subjects, setSubjects] = React.useState<Subject[]>([]);
  const [sections, setSections] = React.useState<Section[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [checking, setChecking] = React.useState(false);
  const [publishing, setPublishing] = React.useState(false);

  const load = React.useCallback(() => {
    Promise.all([
      apiRequest<{ data: { data: Timetable[] } }>("/timetables", { locale }),
      apiRequest<{ data: Subject[] }>("/academics/subjects", { locale }),
      apiRequest<{ data: Section[] }>("/academics/sections", { locale }),
    ])
      .then(([t, sub, sec]) => {
        setTimetable(t.data.data[0] ?? null);
        setSubjects(sub.data);
        setSections(sec.data);
      })
      .finally(() => setLoading(false));
  }, [locale]);

  React.useEffect(() => {
    load();
  }, [load]);

  const days = isAr
    ? ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس"]
    : ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"];
  const periods = [1, 2, 3, 4, 5, 6, 7];

  const subjectName = (id: number) => {
    const s = subjects.find((x) => x.id === id);
    return s ? (isAr ? s.name_ar : s.name_en) : "—";
  };
  const sectionName = (id: number) => {
    const s = sections.find((x) => x.id === id);
    return s ? (isAr ? s.name_ar : s.name_en) : "";
  };

  const slotAt = (day: number, period: number) =>
    timetable?.slots.find((s) => s.day_of_week === day && s.period_number === period);

  const checkConflicts = async () => {
    if (!timetable) return;
    setChecking(true);
    try {
      const res = await apiRequest<{ data: { has_conflicts: boolean; conflicts: unknown[] } }>(
        `/timetables/${timetable.id}/validate-conflicts`,
        { method: "POST", locale }
      );
      if (res.data.has_conflicts) {
        showToast(isAr ? `تم العثور على ${res.data.conflicts.length} تعارض.` : `Found ${res.data.conflicts.length} conflict(s).`, "error");
      } else {
        showToast(isAr ? "لا توجد تعارضات." : "No conflicts found.", "success");
      }
    } catch (err) {
      showToast((err as ApiError).message ?? (isAr ? "تعذر الفحص." : "Could not check."), "error");
    } finally {
      setChecking(false);
    }
  };

  const publish = async () => {
    if (!timetable) return;
    setPublishing(true);
    try {
      await apiRequest(`/timetables/${timetable.id}/publish`, { method: "POST", locale });
      setLoading(true);
      load();
      showToast(isAr ? "تم اعتماد الجدول ونشره." : "Timetable published.", "success");
    } catch (err) {
      showToast((err as ApiError).message ?? (isAr ? "توجد تعارضات غير محلولة." : "Unresolved conflicts remain."), "error");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-ink">{isAr ? "الجداول الدراسية" : "Timetable & Scheduling"}</h1>
            <p className="text-sm text-ink-secondary">
              {isAr
                ? "بناء الجداول الأسبوعية (الأحد–الخميس) مع فحص التعارضات ومنع النشر قبل حلها"
                : "Saudi Sunday–Thursday weekly timetable builder with automatic conflict detection"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="md" onClick={checkConflicts} loading={checking} disabled={!timetable}>
              <AlertTriangle className="h-4 w-4 text-warning" />
              <span>{isAr ? "فحص التعارضات" : "Check Conflicts"}</span>
            </Button>
            <Button size="md" onClick={publish} loading={publishing} disabled={!timetable || timetable.status === "published"}>
              <CheckCircle2 className="h-4 w-4" />
              <span>{isAr ? "اعتماد ونشر الجدول" : "Publish Timetable"}</span>
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <span className="text-sm font-semibold">
              {timetable ? (isAr ? timetable.title_ar : timetable.title_en) : isAr ? "جدول الفصول الأسبوعي" : "Weekly Class Grid"}
            </span>
            <Badge variant={timetable?.status === "published" ? "success" : "neutral"}>
              {timetable ? timetable.status : isAr ? "لا يوجد جدول" : "no timetable"}
            </Badge>
          </CardHeader>
          <CardContent className="overflow-x-auto p-0">
            {loading ? (
              <p className="p-5 text-xs text-ink-muted">{isAr ? "جاري التحميل..." : "Loading..."}</p>
            ) : (
              <table className="w-full border-collapse text-center text-xs">
                <thead className="bg-elevated text-ink-secondary">
                  <tr>
                    <th className="border-b border-e border-divider px-3 py-3 text-start">
                      {isAr ? "اليوم / الحصة" : "Day / Period"}
                    </th>
                    {periods.map((p) => (
                      <th key={p} className="border-b border-e border-divider px-3 py-3 tabular-nums">
                        {isAr ? `الحصة ${p}` : `P${p}`}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-divider">
                  {days.map((day, dayIdx) => (
                    <tr key={day}>
                      <td className="border-e border-divider bg-canvas px-3 py-4 text-start font-semibold text-ink">
                        {day}
                      </td>
                      {periods.map((p) => {
                        const slot = slotAt(dayIdx, p);
                        return (
                          <td key={p} className="border-e border-divider px-2 py-3 text-ink-muted">
                            {slot ? (
                              <div className="space-y-0.5">
                                <p className="font-semibold text-ink">{subjectName(slot.subject_id)}</p>
                                <p className="text-[10px] text-ink-secondary">{sectionName(slot.section_id)}</p>
                              </div>
                            ) : (
                              "—"
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardShell>
  );
}
