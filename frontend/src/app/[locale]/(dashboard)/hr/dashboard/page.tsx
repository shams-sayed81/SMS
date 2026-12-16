"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Plus, Check, X } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { apiRequest, type ApiError } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface Employee {
  id: number;
  employee_no: string;
  job_title_ar: string;
  job_title_en: string;
  basic_salary: number;
  allowances_total: number;
  status: string;
  department_name_ar: string | null;
  department_name_en: string | null;
}

interface LeaveRequest {
  id: number;
  leave_type: string;
  start_date: string;
  end_date: string;
  days: number;
  status: string;
  job_title_ar: string;
  job_title_en: string;
  employee_no: string;
}

interface PayrollRun {
  id: number;
  year: number;
  month: number;
  total_gross: number;
  total_net: number;
  status: string;
}

export default function HrPortalPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const { showToast } = useToast();

  const [employees, setEmployees] = React.useState<Employee[]>([]);
  const [leaves, setLeaves] = React.useState<LeaveRequest[]>([]);
  const [runs, setRuns] = React.useState<PayrollRun[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [forbidden, setForbidden] = React.useState(false);
  const [empModalOpen, setEmpModalOpen] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [acting, setActing] = React.useState<number | null>(null);
  const [empForm, setEmpForm] = React.useState({ employee_no: "", job_title_ar: "", job_title_en: "", hire_date: "", basic_salary: "", allowances_total: "" });

  const load = React.useCallback(() => {
    Promise.all([
      apiRequest<{ data: { data: Employee[] } }>("/hr/employees", { locale }),
      apiRequest<{ data: { data: LeaveRequest[] } }>("/hr/leave-requests", { locale }),
      apiRequest<{ data: { data: PayrollRun[] } }>("/hr/payroll-runs", { locale }),
    ])
      .then(([e, l, r]) => {
        setEmployees(e.data.data);
        setLeaves(l.data.data);
        setRuns(r.data.data);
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

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await apiRequest("/hr/employees", {
        method: "POST",
        locale,
        body: JSON.stringify({
          ...empForm,
          basic_salary: Number(empForm.basic_salary),
          allowances_total: Number(empForm.allowances_total || 0),
        }),
      });
      setEmpModalOpen(false);
      setEmpForm({ employee_no: "", job_title_ar: "", job_title_en: "", hire_date: "", basic_salary: "", allowances_total: "" });
      setLoading(true);
      load();
      showToast(isAr ? "تمت إضافة الموظف." : "Employee added.", "success");
    } catch (err) {
      setError((err as ApiError).message ?? (isAr ? "تعذر الإضافة." : "Could not add."));
    } finally {
      setSubmitting(false);
    }
  };

  const decideLeave = async (id: number, decision: "approved" | "rejected") => {
    setActing(id);
    try {
      await apiRequest(`/hr/leave-requests/${id}/decide`, { method: "POST", locale, body: JSON.stringify({ decision }) });
      setLoading(true);
      load();
      showToast(isAr ? "تم تحديث طلب الإجازة." : "Leave request updated.", "success");
    } catch (err) {
      showToast((err as ApiError).message ?? (isAr ? "تعذر التنفيذ." : "Could not complete."), "error");
    } finally {
      setActing(null);
    }
  };

  const generatePayroll = async () => {
    const now = new Date();
    try {
      await apiRequest("/hr/payroll-runs/generate", {
        method: "POST",
        locale,
        body: JSON.stringify({ year: now.getFullYear(), month: now.getMonth() + 1 }),
      });
      setLoading(true);
      load();
      showToast(isAr ? "تم إنشاء مسير الرواتب." : "Payroll run generated.", "success");
    } catch (err) {
      showToast((err as ApiError).message ?? (isAr ? "تعذر الإنشاء." : "Could not generate."), "error");
    }
  };

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-6">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-ink">{isAr ? "الموارد البشرية والرواتب" : "HR & Payroll Portal"}</h1>
            <p className="text-sm text-ink-secondary">
              {isAr
                ? "سجلات الموظفين، العقود، مسيرات الرواتب الشهرية (WPS)، والإجازات"
                : "Employee records, contracts, monthly payroll runs (WPS), and leave approvals"}
            </p>
          </div>
          <Badge variant="warning">{isAr ? "صلاحيات مالية مقيدة" : "Restricted HR/Finance Scope"}</Badge>
        </div>

        {forbidden ? (
          <Card>
            <CardContent className="py-8 text-center text-sm text-ink-muted">
              {isAr
                ? "حسابك الحالي لا يملك صلاحية الاطلاع على بيانات الموارد البشرية. سجّل الدخول بحساب مدير الموارد البشرية (hr.demo@sms.test)."
                : "Your current account does not have HR access. Sign in as the HR Manager demo account (hr.demo@sms.test)."}
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-3">
              <Card>
                <CardHeader className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">{isAr ? "مسيرات الرواتب" : "Monthly Payroll Runs"}</h2>
                  <Button size="sm" variant="outline" onClick={generatePayroll}>{isAr ? "إنشاء مسير هذا الشهر" : "Generate This Month"}</Button>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {loading ? (
                    <p className="text-ink-muted">{isAr ? "جاري التحميل..." : "Loading..."}</p>
                  ) : runs.length === 0 ? (
                    <p className="text-ink-muted">{isAr ? "لا توجد مسيرات رواتب بعد." : "No payroll runs yet."}</p>
                  ) : (
                    runs.map((r) => (
                      <div key={r.id} className="flex items-center justify-between border-b border-border-base py-1.5 last:border-0">
                        <span className="tabular-nums">{r.year}-{String(r.month).padStart(2, "0")}</span>
                        <span className="tabular-nums font-semibold">{r.total_net.toLocaleString()} SAR</span>
                        <Badge variant="neutral">{r.status}</Badge>
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold">{isAr ? "طلبات الإجازات" : "Leave Requests"}</h2>
                </CardHeader>
                <CardContent className="space-y-2 text-xs">
                  {loading ? (
                    <p className="text-ink-muted">{isAr ? "جاري التحميل..." : "Loading..."}</p>
                  ) : leaves.length === 0 ? (
                    <p className="text-ink-muted">{isAr ? "لا توجد طلبات إجازة." : "No leave requests."}</p>
                  ) : (
                    leaves.map((l) => (
                      <div key={l.id} className="flex items-center justify-between gap-2 border-b border-border-base py-1.5 last:border-0">
                        <span>
                          {isAr ? l.job_title_ar : l.job_title_en} · {l.leave_type} · {l.days}{isAr ? "ي" : "d"}
                        </span>
                        {l.status === "pending" ? (
                          <div className="flex gap-1">
                            <button disabled={acting === l.id} onClick={() => decideLeave(l.id, "approved")}>
                              <Check className="h-4 w-4 text-success" />
                            </button>
                            <button disabled={acting === l.id} onClick={() => decideLeave(l.id, "rejected")}>
                              <X className="h-4 w-4 text-error" />
                            </button>
                          </div>
                        ) : (
                          <Badge variant={l.status === "approved" ? "success" : "error"}>{l.status}</Badge>
                        )}
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader><h2 className="text-sm font-semibold">{isAr ? "تقييم الأداء والتدريب" : "Appraisals & Training"}</h2></CardHeader>
                <CardContent className="text-xs text-ink-muted">{isAr ? "قيد التطوير في إصدار لاحق." : "Coming in a future release."}</CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader className="flex items-center justify-between">
                <h2 className="text-sm font-semibold">{isAr ? "سجل الموظفين" : "Employee Records"}</h2>
                <Button size="sm" onClick={() => setEmpModalOpen(true)}>
                  <Plus className="h-4 w-4" />
                  {isAr ? "إضافة موظف" : "Add Employee"}
                </Button>
              </CardHeader>
              <CardContent>
                {loading ? (
                  <p className="text-xs text-ink-muted">{isAr ? "جاري التحميل..." : "Loading..."}</p>
                ) : (
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-xs text-ink-muted">
                        <th className="py-2 text-start">{isAr ? "الرقم الوظيفي" : "No."}</th>
                        <th className="py-2 text-start">{isAr ? "المسمى الوظيفي" : "Job Title"}</th>
                        <th className="py-2 text-start">{isAr ? "القسم" : "Department"}</th>
                        <th className="py-2 text-start">{isAr ? "الراتب الأساسي" : "Basic Salary"}</th>
                        <th className="py-2 text-start">{isAr ? "الحالة" : "Status"}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {employees.map((emp) => (
                        <tr key={emp.id} className="border-t border-border-base">
                          <td className="py-2 font-mono text-xs">{emp.employee_no}</td>
                          <td className="py-2">{isAr ? emp.job_title_ar : emp.job_title_en}</td>
                          <td className="py-2 text-ink-secondary">{emp.department_name_ar ? (isAr ? emp.department_name_ar : emp.department_name_en) : "—"}</td>
                          <td className="py-2 tabular-nums">{emp.basic_salary.toLocaleString()} SAR</td>
                          <td className="py-2"><Badge variant={emp.status === "active" ? "success" : "neutral"}>{emp.status}</Badge></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </CardContent>
            </Card>
          </>
        )}
      </div>

      <Modal open={empModalOpen} onClose={() => setEmpModalOpen(false)} title={isAr ? "إضافة موظف جديد" : "Add New Employee"}>
        <form onSubmit={handleCreateEmployee} className="space-y-3">
          {error && <div className="rounded-[6px] border border-error/30 bg-error-bg px-3 py-2 text-xs text-error">{error}</div>}
          <Input label={isAr ? "الرقم الوظيفي" : "Employee No."} value={empForm.employee_no} onChange={(e) => setEmpForm({ ...empForm, employee_no: e.target.value })} required />
          <Input label={isAr ? "المسمى (عربي)" : "Job Title (Arabic)"} value={empForm.job_title_ar} onChange={(e) => setEmpForm({ ...empForm, job_title_ar: e.target.value })} required />
          <Input label={isAr ? "المسمى (إنجليزي)" : "Job Title (English)"} value={empForm.job_title_en} onChange={(e) => setEmpForm({ ...empForm, job_title_en: e.target.value })} required />
          <Input label={isAr ? "تاريخ التعيين" : "Hire Date"} type="date" value={empForm.hire_date} onChange={(e) => setEmpForm({ ...empForm, hire_date: e.target.value })} required />
          <Input label={isAr ? "الراتب الأساسي" : "Basic Salary"} type="number" value={empForm.basic_salary} onChange={(e) => setEmpForm({ ...empForm, basic_salary: e.target.value })} required />
          <Input label={isAr ? "البدلات" : "Allowances"} type="number" value={empForm.allowances_total} onChange={(e) => setEmpForm({ ...empForm, allowances_total: e.target.value })} />
          <Button type="submit" loading={submitting} className="w-full">{isAr ? "إضافة" : "Add"}</Button>
        </form>
      </Modal>
    </DashboardShell>
  );
}
