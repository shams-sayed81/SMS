"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import type { Locale } from "@/i18n/dictionaries";

export default function AttendancePage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const [tab, setTab] = React.useState<"daily" | "requests">("daily");

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-ink">{isAr ? "الحضور والغياب" : "Attendance Management"}</h1>
            <p className="text-sm text-ink-secondary">
              {isAr ? "رصد الحضور اليومي والحصصي ومراجعة طلبات الاستئذان من أولياء الأمور" : "Daily/period attendance recording and parent absence request approvals"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant={tab === "daily" ? "primary" : "outline"} size="sm" onClick={() => setTab("daily")}>
              {isAr ? "رصد الحضور" : "Mark Attendance"}
            </Button>
            <Button variant={tab === "requests" ? "primary" : "outline"} size="sm" onClick={() => setTab("requests")}>
              {isAr ? "طلبات الغياب" : "Absence Requests"}
            </Button>
          </div>
        </div>

        {tab === "daily" ? (
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <h2 className="text-base font-semibold">{isAr ? "كشف الحضور اليومي" : "Daily Attendance Sheet"}</h2>
              <Badge variant="info">{isAr ? "مرتبط بـ /api/v1/attendance/students/bulk" : "Wired to /api/v1/attendance/students/bulk"}</Badge>
            </CardHeader>
            <CardContent className="text-sm text-ink-secondary">
              {isAr
                ? "اختر الصف والشعبة لتحميل قائمة الطلاب ورصد حالات (حاضر / غائب / متأخر / بعذر)."
                : "Select a grade and section to load enrolled students and submit Present / Absent / Late / Excused statuses."}
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <h2 className="text-base font-semibold">{isAr ? "طلبات الغياب المعلقة" : "Pending Parent Absence Requests"}</h2>
            </CardHeader>
            <CardContent className="text-sm text-ink-secondary">
              {isAr ? "لا توجد طلبات غياب معلقة حالياً." : "No pending parent absence requests."}
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardShell>
  );
}
