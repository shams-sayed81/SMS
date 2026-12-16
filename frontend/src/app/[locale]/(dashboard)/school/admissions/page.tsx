"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Plus } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { DataTable, type Column } from "@/components/data/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { apiRequest, type ApiError } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface ApplicationRow {
  id?: number;
  uuid: string;
  application_no: string;
  student_name_ar: string;
  student_name_en: string;
  guardian_phone: string;
  status: string;
  possible_sibling: boolean;
}

export default function AdmissionsPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const [rows, setRows] = React.useState<ApplicationRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState("all");
  const [apiNotice, setApiNotice] = React.useState<string | null>(null);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [formError, setFormError] = React.useState<string | null>(null);

  const [form, setForm] = React.useState({
    student_name_ar: "",
    student_name_en: "",
    dob: "2018-05-01",
    gender: "male",
    nationality: "SA",
    national_id_or_iqama: "",
    guardian_name_ar: "",
    guardian_phone: "+9665",
  });

  const loadApplications = React.useCallback(() => {
    const qs = statusFilter !== "all" ? `?status=${statusFilter}` : "";
    apiRequest<{ data: { data: ApplicationRow[] } }>(`/admissions/applications${qs}`, { locale })
      .then((res) => {
        setRows(res.data?.data ?? []);
        setApiNotice(null);
      })
      .catch(() => {
        setRows([]);
        setApiNotice(
          isAr
            ? "واجهة القبول مربوطة بـ /api/v1/admissions/applications (شغّل الخادم لجلب السجلات الحية)."
            : "Admissions UI is wired to /api/v1/admissions/applications (start backend API for live records)."
        );
      })
      .finally(() => setLoading(false));
  }, [locale, statusFilter, isAr]);

  React.useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      await apiRequest("/admissions/applications", {
        method: "POST",
        locale,
        body: JSON.stringify({ ...form, campaign_id: 1, campus_id: 1, grade_level_id: 1 }),
      });
      setModalOpen(false);
      setLoading(true);
      loadApplications();
    } catch (err) {
      const apiErr = err as ApiError;
      setFormError(apiErr?.message ?? (isAr ? "تعذر إرسال الطلب." : "Unable to submit application."));
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = rows.filter(
    (r) =>
      r.application_no.toLowerCase().includes(search.toLowerCase()) ||
      r.student_name_ar.includes(search) ||
      r.student_name_en.toLowerCase().includes(search.toLowerCase())
  );

  const columns: Column<ApplicationRow>[] = [
    { key: "no", header: isAr ? "رقم الطلب" : "Application #", render: (r) => <span className="tabular-nums font-semibold">{r.application_no}</span> },
    { key: "name", header: isAr ? "اسم الطالب" : "Student Name", render: (r) => (isAr ? r.student_name_ar : r.student_name_en) },
    { key: "phone", header: isAr ? "جوال ولي الأمر" : "Guardian Phone", render: (r) => <span className="tabular-nums">{r.guardian_phone}</span> },
    {
      key: "sibling",
      header: isAr ? "أخوة بالمدرسة" : "Sibling Match",
      render: (r) => (r.possible_sibling ? <Badge variant="info">{isAr ? "محتمل" : "Detected"}</Badge> : "—"),
    },
    { key: "status", header: isAr ? "الحالة" : "Status", render: (r) => <Badge variant="primary">{r.status}</Badge> },
  ];

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-ink">{isAr ? "القبول والتسجيل" : "Admissions & Enrollment"}</h1>
            <p className="text-sm text-ink-secondary">
              {isAr ? "إدارة طلبات الالتحاق والمقابلات والترحيل إلى سجل الطلاب" : "Manage applications, interviews, approvals, and SIS enrollment"}
            </p>
          </div>
          <Button size="md" onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            <span>{isAr ? "طلب قبول جديد" : "New Application"}</span>
          </Button>
        </div>

        {apiNotice && (
          <div className="rounded-[6px] border border-info/30 bg-info-bg px-4 py-2.5 text-xs text-info">
            {apiNotice}
          </div>
        )}

        <DataTable
          columns={columns}
          data={filtered}
          keyExtractor={(r) => r.uuid}
          loading={loading}
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder={isAr ? "بحث برقم الطلب أو الاسم..." : "Search by application # or name..."}
          emptyTitle={isAr ? "لا توجد طلبات قبول حالياً" : "No applications found"}
          emptyDescription={isAr ? "ستظهر طلبات القبول المسجلة من البوابة العامة أو الإدارة هنا." : "Applications submitted via the public portal or desk will appear here."}
          actions={
            <select
              aria-label="Filter status"
              value={statusFilter}
              onChange={(e) => {
                setLoading(true);
                setStatusFilter(e.target.value);
              }}
              className="h-9 rounded-[6px] border border-border-base bg-surface px-3 text-xs font-semibold text-ink"
            >
              <option value="all">{isAr ? "جميع الحالات" : "All Statuses"}</option>
              <option value="submitted">{isAr ? "مقدم" : "Submitted"}</option>
              <option value="review">{isAr ? "قيد المراجعة" : "Under Review"}</option>
              <option value="interview">{isAr ? "مقابلة" : "Interview"}</option>
              <option value="approved">{isAr ? "مقبول" : "Approved"}</option>
              <option value="enrolled">{isAr ? "مسجل" : "Enrolled"}</option>
            </select>
          }
        />
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={isAr ? "تسجيل طلب قبول جديد" : "New Admission Application"}
      >
        <form onSubmit={handleCreate} className="space-y-3">
          {formError && (
            <div className="rounded-[6px] border border-error/30 bg-error-bg px-3 py-2 text-xs text-error">
              {formError}
            </div>
          )}
          <Input
            label={isAr ? "اسم الطالب (عربي)" : "Student Name (Arabic)"}
            value={form.student_name_ar}
            onChange={(e) => setForm({ ...form, student_name_ar: e.target.value })}
            required
          />
          <Input
            label={isAr ? "اسم الطالب (إنجليزي)" : "Student Name (English)"}
            value={form.student_name_en}
            onChange={(e) => setForm({ ...form, student_name_en: e.target.value })}
            required
          />
          <Input
            label={isAr ? "تاريخ الميلاد" : "Date of Birth"}
            type="date"
            value={form.dob}
            onChange={(e) => setForm({ ...form, dob: e.target.value })}
            required
          />
          <Input
            label={isAr ? "الهوية / الإقامة" : "National ID / Iqama"}
            value={form.national_id_or_iqama}
            onChange={(e) => setForm({ ...form, national_id_or_iqama: e.target.value })}
          />
          <Input
            label={isAr ? "اسم ولي الأمر" : "Guardian Name"}
            value={form.guardian_name_ar}
            onChange={(e) => setForm({ ...form, guardian_name_ar: e.target.value })}
            required
          />
          <Input
            label={isAr ? "جوال ولي الأمر" : "Guardian Phone"}
            value={form.guardian_phone}
            onChange={(e) => setForm({ ...form, guardian_phone: e.target.value })}
            required
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              {isAr ? "إلغاء" : "Cancel"}
            </Button>
            <Button type="submit" loading={submitting}>
              {isAr ? "حفظ الطلب" : "Submit Application"}
            </Button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
