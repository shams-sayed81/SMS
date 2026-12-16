"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { QrCode, Plus } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { DataTable, type Column } from "@/components/data/DataTable";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { apiRequest } from "@/lib/api";
import { formatSAR } from "@/lib/utils";
import type { Locale } from "@/i18n/dictionaries";

interface InvoiceRow {
  uuid: string;
  invoice_no: string;
  issue_date: string;
  due_date: string;
  total_amount: number;
  paid_amount: number;
  status: string;
  zatca_status: string;
}

export default function FinancePage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";
  const [rows, setRows] = React.useState<InvoiceRow[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    apiRequest<{ data: { data: InvoiceRow[] } }>("/finance/invoices", { locale })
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

  const columns: Column<InvoiceRow>[] = [
    { key: "no", header: isAr ? "رقم الفاتورة" : "Invoice #", render: (r) => <span className="tabular-nums font-semibold">{r.invoice_no}</span> },
    { key: "total", header: isAr ? "الإجمالي" : "Total", render: (r) => <span className="tabular-nums">{formatSAR(r.total_amount, locale)}</span> },
    { key: "paid", header: isAr ? "المدفوع" : "Paid", render: (r) => <span className="tabular-nums">{formatSAR(r.paid_amount, locale)}</span> },
    { key: "zatca", header: "ZATCA", render: (r) => <Badge variant="info">{r.zatca_status}</Badge> },
    { key: "status", header: isAr ? "الحالة" : "Status", render: (r) => <Badge variant={r.status === "paid" ? "success" : "warning"}>{r.status}</Badge> },
  ];

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-ink">{isAr ? "المالية والمحاسبة و ZATCA" : "Finance, Accounting & ZATCA"}</h1>
            <p className="text-sm text-ink-secondary">
              {isAr
                ? "الفواتير المدرسية، التحصيل بالريال السعودي، قيود اليومية، وتكامل الفوترة الإلكترونية"
                : "Tuition invoices in SAR, payment receipts, General Ledger, and ZATCA e-invoicing readiness"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline">
              <QrCode className="h-4 w-4" />
              <span>{isAr ? "إعدادات ZATCA" : "ZATCA Adapter"}</span>
            </Button>
            <Button>
              <Plus className="h-4 w-4" />
              <span>{isAr ? "إصدار فاتورة" : "Issue Invoice"}</span>
            </Button>
          </div>
        </div>

        <DataTable
          columns={columns}
          data={rows}
          keyExtractor={(r) => r.uuid}
          loading={loading}
          emptyTitle={isAr ? "لا توجد فواتير صادرة" : "No invoices issued"}
          emptyDescription={isAr ? "تُعرض الفواتير المرتبطة بـ /api/v1/finance/invoices هنا." : "Invoices synced with /api/v1/finance/invoices will appear here."}
        />
      </div>
    </DashboardShell>
  );
}
