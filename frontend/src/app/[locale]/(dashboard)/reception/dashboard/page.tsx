"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Plus } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { DataTable, type Column } from "@/components/data/DataTable";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { Badge } from "@/components/ui/Badge";
import { apiRequest, type ApiError } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface VisitorRow {
  uuid: string;
  visitor_name: string;
  national_id?: string;
  purpose: string;
  checked_in_at: string;
  checked_out_at?: string;
}

export default function ReceptionPortalPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const [rows, setRows] = React.useState<VisitorRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [modalOpen, setModalOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [form, setForm] = React.useState({ visitor_name: "", national_id: "", purpose: "" });

  const loadVisitors = React.useCallback(() => {
    apiRequest<{ data: { data: VisitorRow[] } }>("/visitors", { locale })
      .then((res) => setRows(res.data?.data ?? []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  }, [locale]);

  React.useEffect(() => {
    loadVisitors();
  }, [loadVisitors]);

  const handleCheckIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest("/visitors/check-in", {
        method: "POST",
        locale,
        body: JSON.stringify({ ...form, campus_id: 1 }),
      });
      setModalOpen(false);
      setForm({ visitor_name: "", national_id: "", purpose: "" });
      setLoading(true);
      loadVisitors();
    } catch (err) {
      setError((err as ApiError)?.message ?? (isAr ? "تعذر تسجيل الزائر." : "Unable to check in visitor."));
    } finally {
      setSubmitting(false);
    }
  };

  const columns: Column<VisitorRow>[] = [
    { key: "name", header: isAr ? "اسم الزائر" : "Visitor Name", render: (r) => <span className="font-semibold">{r.visitor_name}</span> },
    { key: "nid", header: isAr ? "الهوية" : "National ID", render: (r) => <span className="tabular-nums">{r.national_id ?? "—"}</span> },
    { key: "purpose", header: isAr ? "الغرض" : "Purpose", render: (r) => r.purpose },
    {
      key: "status",
      header: isAr ? "الحالة" : "Status",
      render: (r) =>
        r.checked_out_at ? (
          <Badge variant="neutral">{isAr ? "مغادر" : "Checked Out"}</Badge>
        ) : (
          <Badge variant="success">{isAr ? "بالمدرسة" : "On Campus"}</Badge>
        ),
    },
  ];

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-ink">{isAr ? "الاستقبال والزوار" : "Reception & Front Desk Portal"}</h1>
            <p className="text-sm text-ink-secondary">
              {isAr ? "تسجيل دخول وخروج الزوار وإصدار التصاريح" : "Visitor check-in/out, badges, and campus security logs"}
            </p>
          </div>
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            <span>{isAr ? "تسجيل زائر" : "Check-In Visitor"}</span>
          </Button>
        </div>

        <DataTable
          columns={columns}
          data={rows}
          keyExtractor={(r) => r.uuid}
          loading={loading}
          emptyTitle={isAr ? "لا يوجد زوار مسجلون اليوم" : "No visitors logged today"}
          emptyDescription={isAr ? "سجّل دخول الزوار عبر زر تسجيل زائر أعلاه." : "Use Check-In Visitor to log campus arrivals."}
        />
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={isAr ? "تسجيل دخول زائر" : "Visitor Check-In"}>
        <form onSubmit={handleCheckIn} className="space-y-3">
          {error && <div className="rounded-[6px] bg-error-bg px-3 py-2 text-xs text-error">{error}</div>}
          <Input label={isAr ? "اسم الزائر" : "Visitor Name"} value={form.visitor_name} onChange={(e) => setForm({ ...form, visitor_name: e.target.value })} required />
          <Input label={isAr ? "رقم الهوية / الإقامة" : "National ID / Iqama"} value={form.national_id} onChange={(e) => setForm({ ...form, national_id: e.target.value })} />
          <Input label={isAr ? "الغرض من الزيارة" : "Purpose of Visit"} value={form.purpose} onChange={(e) => setForm({ ...form, purpose: e.target.value })} required />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>{isAr ? "إلغاء" : "Cancel"}</Button>
            <Button type="submit" loading={submitting}>{isAr ? "تسجيل الدخول" : "Check In"}</Button>
          </div>
        </form>
      </Modal>
    </DashboardShell>
  );
}
