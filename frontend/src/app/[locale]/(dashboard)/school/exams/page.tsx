"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Check, Lock, Plus, X } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { DataTable, type Column } from "@/components/data/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { apiRequest, type ApiError } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface ExamRow {
  uuid: string;
  name_ar: string;
  name_en: string;
  exam_type: string;
  mode: string;
  status: string;
}

interface AmendmentRow {
  id: number;
  uuid: string;
  grade_entry_id: number;
  old_score: string;
  new_score: string;
  reason: string;
  status: "pending" | "approved" | "rejected";
}

export default function ExamsPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const [rows, setRows] = React.useState<ExamRow[]>([]);
  const [loading, setLoading] = React.useState(true);

  const [amendmentsOpen, setAmendmentsOpen] = React.useState(false);
  const [amendments, setAmendments] = React.useState<AmendmentRow[]>([]);
  const [amendmentsLoading, setAmendmentsLoading] = React.useState(false);
  const [amendmentsError, setAmendmentsError] = React.useState<string | null>(null);
  const [actingUuid, setActingUuid] = React.useState<string | null>(null);

  const loadAmendments = React.useCallback(() => {
    setAmendmentsLoading(true);
    setAmendmentsError(null);
    apiRequest<{ data: { data: AmendmentRow[] } }>("/exams/amendments?status=pending", { locale })
      .then((res) => setAmendments(res.data?.data ?? []))
      .catch((err: ApiError) =>
        setAmendmentsError(
          err?.message ?? (isAr ? "تعذر تحميل طلبات التعديل." : "Could not load amendment requests.")
        )
      )
      .finally(() => setAmendmentsLoading(false));
  }, [locale, isAr]);

  const openAmendments = () => {
    setAmendmentsOpen(true);
    loadAmendments();
  };

  const decideAmendment = (uuid: string, decision: "approve" | "reject") => {
    setActingUuid(uuid);
    apiRequest(`/exams/amendments/${uuid}/${decision}`, { method: "POST", locale })
      .then(() => loadAmendments())
      .catch((err: ApiError) =>
        setAmendmentsError(err?.message ?? (isAr ? "تعذر تنفيذ الإجراء." : "Could not complete the action."))
      )
      .finally(() => setActingUuid(null));
  };

  React.useEffect(() => {
    let active = true;
    apiRequest<{ data: { data: ExamRow[] } }>("/exams", { locale })
      .then((res) => {
        if (active) setRows(res.data?.data ?? []);
      })
      .catch(() => {
        if (active) setRows([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [locale]);

  const columns: Column<ExamRow>[] = [
    { key: "name", header: isAr ? "الاختبار" : "Exam", render: (r) => (isAr ? r.name_ar : r.name_en) },
    { key: "type", header: isAr ? "النوع" : "Type", render: (r) => <Badge variant="neutral">{r.exam_type}</Badge> },
    { key: "mode", header: isAr ? "النمط" : "Mode", render: (r) => r.mode },
    {
      key: "status",
      header: isAr ? "الحالة" : "Status",
      render: (r) => (
        <Badge variant={r.status === "locked" ? "success" : "primary"}>{r.status}</Badge>
      ),
    },
  ];

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-ink">{isAr ? "الاختبارات والدرجات" : "Exams, Assessments & Grading"}</h1>
            <p className="text-sm text-ink-secondary">
              {isAr
                ? "بنوك الأسئلة، رصد الدرجات، مراجعة رئيس القسم، واعتماد وقفل النتائج"
                : "Question banks, grade entry, HOD review, and Principal grade locking"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={openAmendments}>
              <Lock className="h-4 w-4" />
              <span>{isAr ? "طلبات تعديل الدرجات" : "Amendment Requests"}</span>
            </Button>
            <Button>
              <Plus className="h-4 w-4" />
              <span>{isAr ? "إنشاء اختبار" : "Create Exam"}</span>
            </Button>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={rows}
          keyExtractor={(r) => r.uuid}
          loading={loading}
          emptyTitle={isAr ? "لا توجد اختبارات مجدولة" : "No exams scheduled"}
          emptyDescription={isAr ? "قم بإنشاء اختبار جديد أو ربط واجهة /api/v1/exams." : "Create an exam or connect /api/v1/exams to view schedules."}
        />
      </div>

      <Modal
        open={amendmentsOpen}
        onClose={() => setAmendmentsOpen(false)}
        title={isAr ? "طلبات تعديل الدرجات المعلّقة" : "Pending Grade Amendment Requests"}
      >
        <div className="space-y-3">
          {amendmentsError && (
            <div
              role="alert"
              className="rounded-[6px] border border-error/30 bg-error-bg px-3 py-2 text-xs font-medium text-error"
            >
              {amendmentsError}
            </div>
          )}

          {amendmentsLoading ? (
            <p className="text-sm text-ink-muted">{isAr ? "جارٍ التحميل..." : "Loading..."}</p>
          ) : amendments.length === 0 ? (
            <p className="text-sm text-ink-muted">
              {isAr ? "لا توجد طلبات تعديل معلّقة." : "No pending amendment requests."}
            </p>
          ) : (
            <ul className="divide-y divide-divider">
              {amendments.map((a) => (
                <li key={a.uuid} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ink">
                      {isAr ? `قيد الدرجة #${a.grade_entry_id}` : `Grade entry #${a.grade_entry_id}`}
                      <span className="mx-1 text-ink-muted">·</span>
                      <span className="text-ink-secondary">
                        {a.old_score} → {a.new_score}
                      </span>
                    </p>
                    <p className="truncate text-xs text-ink-muted">{a.reason}</p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      loading={actingUuid === a.uuid}
                      onClick={() => decideAmendment(a.uuid, "reject")}
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      size="sm"
                      loading={actingUuid === a.uuid}
                      onClick={() => decideAmendment(a.uuid, "approve")}
                    >
                      <Check className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Modal>
    </DashboardShell>
  );
}
