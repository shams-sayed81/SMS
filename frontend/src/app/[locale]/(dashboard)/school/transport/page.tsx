"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Bus, MapPinOff } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { DataTable, type Column } from "@/components/data/DataTable";
import { Badge } from "@/components/ui/Badge";
import { apiRequest } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface BusRow {
  uuid: string;
  plate_no: string;
  capacity: number;
  gps_connected: boolean;
  status: string;
}

export default function TransportPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const [rows, setRows] = React.useState<BusRow[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    apiRequest<{ data: { data: BusRow[] } }>("/transport/buses", { locale })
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

  const columns: Column<BusRow>[] = [
    { key: "plate", header: isAr ? "رقم اللوحة" : "Plate #", render: (r) => <span className="font-semibold">{r.plate_no}</span> },
    { key: "cap", header: isAr ? "السعة" : "Capacity", render: (r) => <span className="tabular-nums">{r.capacity}</span> },
    {
      key: "gps",
      header: "GPS",
      render: (r) =>
        r.gps_connected ? (
          <Badge variant="success">{isAr ? "متصل" : "Live"}</Badge>
        ) : (
          <Badge variant="neutral">{isAr ? "غير متصل" : "Not Connected"}</Badge>
        ),
    },
    { key: "status", header: isAr ? "الحالة" : "Status", render: (r) => <Badge variant="primary">{r.status}</Badge> },
  ];

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-ink">{isAr ? "إدارة النقل والأسطول" : "Transport & Fleet Management"}</h1>
            <p className="text-sm text-ink-secondary">
              {isAr ? "الحافلات، المسارات، تأكيد الركوب بـ QR، وحالة التتبع الفعلي" : "Buses, routes, QR boarding confirmations, and verified GPS telemetry"}
            </p>
          </div>
          <div className="inline-flex items-center gap-2 rounded-[6px] border border-border-base bg-surface px-3 py-1.5 text-xs text-ink-secondary">
            <MapPinOff className="h-4 w-4 text-warning" />
            <span>{isAr ? "لا يتم عرض مواقع GPS وهمية بدون جهاز متصل" : "Live GPS shown only when hardware is connected"}</span>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={rows}
          keyExtractor={(r) => r.uuid}
          loading={loading}
          emptyTitle={isAr ? "لا توجد حافلات مسجلة" : "No buses registered"}
          emptyDescription={isAr ? "أضف الحافلات والمسارات عبر /api/v1/transport/buses." : "Register buses and routes via /api/v1/transport/buses."}
          actions={
            <div className="flex items-center gap-1.5 text-xs text-ink-muted">
              <Bus className="h-4 w-4" />
              <span>{isAr ? "جاهز للربط" : "Fleet Adapter Ready"}</span>
            </div>
          }
        />
      </div>
    </DashboardShell>
  );
}
