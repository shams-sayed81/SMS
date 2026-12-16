"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { DataTable, type Column } from "@/components/data/DataTable";
import { Badge } from "@/components/ui/Badge";
import { apiRequest } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface StudentRow {
  uuid: string;
  student_number: string;
  first_name_ar: string;
  family_name_ar: string;
  first_name_en: string;
  family_name_en: string;
  national_id_or_iqama?: string;
  status: string;
}

export default function StudentsPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const [rows, setRows] = React.useState<StudentRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [search, setSearch] = React.useState("");

  React.useEffect(() => {
    let active = true;
    const qs = search ? `?q=${encodeURIComponent(search)}` : "";
    apiRequest<{ data: { data: StudentRow[] } }>(`/students${qs}`, { locale })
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
  }, [locale, search]);

  const columns: Column<StudentRow>[] = [
    { key: "no", header: isAr ? "الرقم الأكاديمي" : "Student ID", render: (r) => <span className="tabular-nums font-semibold">{r.student_number}</span> },
    {
      key: "name",
      header: isAr ? "اسم الطالب" : "Student Name",
      render: (r) => (isAr ? `${r.first_name_ar} ${r.family_name_ar}` : `${r.first_name_en} ${r.family_name_en}`),
    },
    { key: "nid", header: isAr ? "الهوية / الإقامة" : "National ID / Iqama", render: (r) => <span className="tabular-nums">{r.national_id_or_iqama ?? "—"}</span> },
    {
      key: "status",
      header: isAr ? "الحالة" : "Status",
      render: (r) => (
        <Badge variant={r.status === "active" ? "success" : "neutral"}>{r.status}</Badge>
      ),
    },
  ];

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-ink">{isAr ? "سجل الطلاب (SIS)" : "Student Information System (SIS)"}</h1>
          <p className="text-sm text-ink-secondary">
            {isAr ? "السجل المركزي الموحد للطلاب وأولياء الأمور والارتباط الأكاديمي" : "Centralized digital student records, guardians, and enrollment history"}
          </p>
        </div>

        <DataTable
          columns={columns}
          data={rows}
          keyExtractor={(r) => r.uuid}
          loading={loading}
          searchValue={search}
          onSearchChange={(v) => {
            setLoading(true);
            setSearch(v);
          }}
          searchPlaceholder={isAr ? "بحث بالرقم الأكاديمي أو الهوية أو الاسم..." : "Search by Student ID, National ID, or name..."}
          emptyTitle={isAr ? "لا توجد سجلات طلاب مطابقة" : "No student records found"}
          emptyDescription={isAr ? "قم بترحيل الطلاب المقبولين أو ربط الخادم لعرض السجلات." : "Enroll approved applicants or connect the backend API to view student records."}
        />
      </div>
    </DashboardShell>
  );
}
