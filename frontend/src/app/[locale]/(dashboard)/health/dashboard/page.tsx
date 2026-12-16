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

interface ClinicVisit {
  id: number;
  student_id: number;
  symptoms: string;
  treatment_notes: string | null;
  visited_at: string;
  first_name_ar: string;
  family_name_ar: string;
  first_name_en: string;
  family_name_en: string;
}

interface StudentOption {
  id: number;
  first_name_ar: string;
  family_name_ar: string;
  first_name_en: string;
  family_name_en: string;
}

export default function HealthPortalPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const { showToast } = useToast();

  const [visits, setVisits] = React.useState<ClinicVisit[]>([]);
  const [students, setStudents] = React.useState<StudentOption[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [forbidden, setForbidden] = React.useState(false);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [form, setForm] = React.useState({ student_id: "", symptoms: "", treatment_notes: "" });

  const load = React.useCallback(() => {
    Promise.all([
      apiRequest<{ data: { data: ClinicVisit[] } }>("/health/visits", { locale }),
      apiRequest<{ data: { data: StudentOption[] } }>("/students", { locale }),
    ])
      .then(([v, s]) => {
        setVisits(v.data.data);
        setStudents(s.data.data);
        setForbidden(false);
      })
      .catch((err: ApiError) => {
        if (err?.error_code === "FORBIDDEN_PERMISSION") setForbidden(true);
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
      await apiRequest("/health/visits", {
        method: "POST",
        locale,
        body: JSON.stringify({ ...form, student_id: Number(form.student_id) }),
      });
      setModalOpen(false);
      setForm({ student_id: "", symptoms: "", treatment_notes: "" });
      setLoading(true);
      load();
      showToast(isAr ? "تم تسجيل الزيارة." : "Visit recorded.", "success");
    } catch (err) {
      setError((err as ApiError).message ?? (isAr ? "تعذر التسجيل." : "Could not record."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold text-ink">{isAr ? "العيادة والصحة المدرسية" : "School Health & Clinic Portal"}</h1>
          <Badge variant="error">{isAr ? "سجلات طبية مقيدة ومراجعة" : "Restricted Medical Scope"}</Badge>
        </div>

        {forbidden ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-ink-muted">
              {isAr
                ? "حسابك الحالي لا يملك صلاحية الاطلاع على السجلات الطبية. سجّل الدخول بحساب الممرضة (nurse.demo@sms.test)."
                : "Your current account does not have health-record access. Sign in as the nurse demo account (nurse.demo@sms.test)."}
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-3">
              <Card><CardHeader><h2 className="text-sm font-semibold">{isAr ? "الملفات الصحية والحساسية" : "Health Profiles & Allergies"}</h2></CardHeader><CardContent className="text-xs text-ink-muted">{isAr ? "قيد التطوير في إصدار لاحق." : "Coming in a future release."}</CardContent></Card>
              <Card>
                <CardHeader className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">{isAr ? "زيارات العيادة" : "Clinic Visits"}</h2>
                  <Button size="sm" variant="outline" onClick={() => setModalOpen(true)}><Plus className="h-4 w-4" /></Button>
                </CardHeader>
                <CardContent className="text-xs text-ink-muted">
                  {loading ? (isAr ? "جاري التحميل..." : "Loading...") : `${visits.length} ${isAr ? "زيارة" : "visits"}`}
                </CardContent>
              </Card>
              <Card><CardHeader><h2 className="text-sm font-semibold">{isAr ? "التطعيمات" : "Vaccinations"}</h2></CardHeader><CardContent className="text-xs text-ink-muted">{isAr ? "قيد التطوير في إصدار لاحق." : "Coming in a future release."}</CardContent></Card>
            </div>

            <Card>
              <CardHeader><h2 className="text-sm font-semibold">{isAr ? "سجل زيارات العيادة" : "Clinic Visit Log"}</h2></CardHeader>
              <CardContent>
                {loading ? (
                  <p className="text-xs text-ink-muted">{isAr ? "جاري التحميل..." : "Loading..."}</p>
                ) : visits.length === 0 ? (
                  <p className="text-xs text-ink-muted">{isAr ? "لا توجد زيارات مسجلة." : "No visits recorded."}</p>
                ) : (
                  <ul className="divide-y divide-border-base">
                    {visits.map((v) => (
                      <li key={v.id} className="py-3 text-sm">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-ink">
                            {isAr ? `${v.first_name_ar} ${v.family_name_ar}` : `${v.first_name_en} ${v.family_name_en}`}
                          </span>
                          <span className="text-xs tabular-nums text-ink-muted">{v.visited_at}</span>
                        </div>
                        <p className="mt-1 text-xs text-ink-secondary">{v.symptoms}</p>
                        {v.treatment_notes && <p className="mt-1 text-xs text-ink-muted">{v.treatment_notes}</p>}
                      </li>
                    ))}
                  </ul>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={isAr ? "تسجيل زيارة عيادة" : "Record Clinic Visit"}>
        <form onSubmit={handleCreate} className="space-y-3">
          {error && <div className="rounded-[6px] border border-error/30 bg-error-bg px-3 py-2 text-xs text-error">{error}</div>}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-ink">{isAr ? "الطالب" : "Student"}</label>
            <select value={form.student_id} onChange={(e) => setForm({ ...form, student_id: e.target.value })} required className="h-10 rounded-[6px] border border-border-base bg-surface px-3 text-sm text-ink">
              <option value="">{isAr ? "اختر طالباً" : "Select a student"}</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>{isAr ? `${s.first_name_ar} ${s.family_name_ar}` : `${s.first_name_en} ${s.family_name_en}`}</option>
              ))}
            </select>
          </div>
          <Input label={isAr ? "الأعراض" : "Symptoms"} value={form.symptoms} onChange={(e) => setForm({ ...form, symptoms: e.target.value })} required />
          <Input label={isAr ? "ملاحظات العلاج" : "Treatment Notes"} value={form.treatment_notes} onChange={(e) => setForm({ ...form, treatment_notes: e.target.value })} />
          <Button type="submit" loading={submitting} className="w-full">{isAr ? "تسجيل" : "Record"}</Button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
