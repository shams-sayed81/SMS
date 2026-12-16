"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Plus } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { apiRequest, type ApiError } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface AcademicYear {
  id: number;
  name_ar: string;
  name_en: string;
  start_date: string;
  end_date: string;
  status: string;
}

interface GradeLevel {
  id: number;
  name_ar: string;
  name_en: string;
}

interface Section {
  id: number;
  name_ar: string;
  name_en: string;
}

interface Subject {
  id: number;
  name_ar: string;
  name_en: string;
  code: string;
}

export default function AcademicsPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const { showToast } = useToast();

  const [years, setYears] = React.useState<AcademicYear[]>([]);
  const [gradeLevels, setGradeLevels] = React.useState<GradeLevel[]>([]);
  const [sections, setSections] = React.useState<Section[]>([]);
  const [subjects, setSubjects] = React.useState<Subject[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [form, setForm] = React.useState({ school_id: "1", name_ar: "", name_en: "", start_date: "", end_date: "" });

  const load = React.useCallback(() => {
    Promise.all([
      apiRequest<{ data: AcademicYear[] }>("/academics/years", { locale }),
      apiRequest<{ data: GradeLevel[] }>("/academics/grade-levels", { locale }),
      apiRequest<{ data: Section[] }>("/academics/sections", { locale }),
      apiRequest<{ data: Subject[] }>("/academics/subjects", { locale }),
    ])
      .then(([y, g, s, sub]) => {
        setYears(y.data);
        setGradeLevels(g.data);
        setSections(s.data);
        setSubjects(sub.data);
      })
      .finally(() => setLoading(false));
  }, [locale]);

  React.useEffect(() => {
    load();
  }, [load]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest("/academics/years", {
        method: "POST",
        locale,
        body: JSON.stringify({ ...form, school_id: Number(form.school_id) }),
      });
      setModalOpen(false);
      setForm({ school_id: "1", name_ar: "", name_en: "", start_date: "", end_date: "" });
      setLoading(true);
      load();
      showToast(isAr ? "تمت إضافة العام الدراسي." : "Academic year added.", "success");
    } catch (err) {
      setError((err as ApiError).message ?? (isAr ? "تعذر الإضافة." : "Could not add."));
    } finally {
      setSubmitting(false);
    }
  };

  const saudiTracks = [
    { code: "general", ar: "المسار العام", en: "General Track" },
    { code: "cs_eng", ar: "مسار علوم الحاسب والهندسة", en: "Computer Science & Engineering" },
    { code: "health", ar: "مسار الصحة والحياة", en: "Health & Life" },
    { code: "business", ar: "مسار إدارة الأعمال", en: "Business Administration" },
    { code: "sharia", ar: "المسار الشرعي", en: "Sharia Track" },
  ];

  const stages = [
    { ar: "رياض الأطفال", en: "Kindergarten" },
    { ar: "المرحلة الابتدائية", en: "Primary Education" },
    { ar: "المرحلة المتوسطة", en: "Intermediate Education" },
    { ar: "المرحلة الثانوية", en: "Secondary Education" },
  ];

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">{isAr ? "الشؤون الأكاديمية" : "Academic Management"}</h1>
          <p className="text-sm text-ink-secondary">
            {isAr
              ? "تهيئة الأعوام الدراسية، الفصول الثلاثة، المراحل التعليمية، ومسارات المرحلة الثانوية السعودية"
              : "Configure academic years, 3-semester terms, educational stages, and Saudi secondary tracks"}
          </p>
        </div>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <h2 className="text-base font-semibold">{isAr ? "الأعوام الدراسية" : "Academic Years"}</h2>
            <Button size="sm" onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" />
              {isAr ? "إضافة عام دراسي" : "Add Academic Year"}
            </Button>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-xs text-ink-muted">{isAr ? "جاري التحميل..." : "Loading..."}</p>
            ) : years.length === 0 ? (
              <p className="text-xs text-ink-muted">{isAr ? "لا توجد أعوام دراسية بعد." : "No academic years yet."}</p>
            ) : (
              <ul className="divide-y divide-border-base">
                {years.map((y) => (
                  <li key={y.id} className="flex items-center justify-between py-2 text-sm">
                    <span className="font-semibold text-ink">{isAr ? y.name_ar : y.name_en}</span>
                    <span className="tabular-nums text-ink-secondary">{y.start_date} → {y.end_date}</span>
                    <Badge variant={y.status === "active" ? "success" : "neutral"}>{y.status}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <h2 className="text-base font-semibold">{isAr ? "الصفوف والشعب" : "Grade Levels & Sections"}</h2>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2">
                {gradeLevels.map((g) => (
                  <Badge key={g.id} variant="neutral">{isAr ? g.name_ar : g.name_en}</Badge>
                ))}
                {!loading && gradeLevels.length === 0 && <p className="text-xs text-ink-muted">{isAr ? "لا توجد صفوف بعد." : "No grade levels yet."}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                {sections.map((s) => (
                  <Badge key={s.id} variant="primary">{isAr ? s.name_ar : s.name_en}</Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-base font-semibold">{isAr ? "المواد الدراسية" : "Subjects"}</h2>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {subjects.map((s) => (
                <Badge key={s.id} variant="info">{isAr ? s.name_ar : s.name_en} ({s.code})</Badge>
              ))}
              {!loading && subjects.length === 0 && <p className="text-xs text-ink-muted">{isAr ? "لا توجد مواد بعد." : "No subjects yet."}</p>}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <h2 className="text-base font-semibold">{isAr ? "المراحل التعليمية" : "Educational Stages"}</h2>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-2">
              {stages.map((s) => (
                <div key={s.en} className="rounded-[6px] border border-border-base bg-canvas p-3">
                  <p className="text-sm font-semibold text-ink">{isAr ? s.ar : s.en}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-base font-semibold">{isAr ? "مسارات المرحلة الثانوية" : "Saudi Secondary Tracks"}</h2>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {saudiTracks.map((tr) => (
                <Badge key={tr.code} variant="primary">
                  {isAr ? tr.ar : tr.en}
                </Badge>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={isAr ? "إضافة عام دراسي جديد" : "Add New Academic Year"}>
        <form onSubmit={handleCreate} className="space-y-3">
          {error && <div className="rounded-[6px] border border-error/30 bg-error-bg px-3 py-2 text-xs text-error">{error}</div>}
          <Input label={isAr ? "الاسم (عربي)" : "Name (Arabic)"} value={form.name_ar} onChange={(e) => setForm({ ...form, name_ar: e.target.value })} required />
          <Input label={isAr ? "الاسم (إنجليزي)" : "Name (English)"} value={form.name_en} onChange={(e) => setForm({ ...form, name_en: e.target.value })} required />
          <Input label={isAr ? "تاريخ البداية" : "Start Date"} type="date" value={form.start_date} onChange={(e) => setForm({ ...form, start_date: e.target.value })} required />
          <Input label={isAr ? "تاريخ النهاية" : "End Date"} type="date" value={form.end_date} onChange={(e) => setForm({ ...form, end_date: e.target.value })} required />
          <Button type="submit" loading={submitting} className="w-full">{isAr ? "إضافة" : "Add"}</Button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
