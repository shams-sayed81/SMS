"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { Check, X, Sparkles } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { apiRequest, type ApiError } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface AiTaskRow {
  uuid: string;
  task_type: string;
  input_summary: Record<string, unknown>;
  output_suggestion: Record<string, unknown> | null;
  approval_status: string;
  created_at: string;
}

export default function AiTasksPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const [tasks, setTasks] = React.useState<AiTaskRow[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [acting, setActing] = React.useState<string | null>(null);
  const { showToast } = useToast();

  const load = React.useCallback(() => {
    apiRequest<{ data: AiTaskRow[] }>("/ai-tasks?status=pending_review", { locale })
      .then((res) => setTasks(res.data ?? []))
      .catch(() => setTasks([]))
      .finally(() => setLoading(false));
  }, [locale]);

  React.useEffect(() => {
    load();
  }, [load]);

  const decide = async (uuid: string, action: "approve" | "reject") => {
    setActing(uuid);
    try {
      await apiRequest(`/ai-tasks/${uuid}/${action}`, { method: "POST", locale });
      showToast(
        action === "approve"
          ? isAr ? "تمت الموافقة على الاقتراح وتطبيقه." : "Suggestion approved and applied."
          : isAr ? "تم رفض الاقتراح." : "Suggestion rejected.",
        action === "approve" ? "success" : "info"
      );
      load();
    } catch (e) {
      showToast((e as ApiError).message ?? (isAr ? "تعذر تنفيذ الإجراء." : "Could not complete the action."), "error");
    } finally {
      setActing(null);
    }
  };

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-6">
        <PageHeader
          title={isAr ? "مراجعة مخرجات الذكاء الاصطناعي" : "AI Output Review"}
          description={
            isAr
              ? "لا يُطبَّق أي اقتراح تلقائياً — يجب على معلم أو مسؤول مراجعته والموافقة عليه أولاً."
              : "Nothing suggested here is applied automatically — a teacher or admin must review and approve it first."
          }
        />

        {loading ? (
          <div className="space-y-3">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-28 w-full" />
          </div>
        ) : tasks.length === 0 ? (
          <Card>
            <CardContent>
              <EmptyState
                icon={Sparkles}
                title={isAr ? "لا توجد مخرجات بانتظار المراجعة" : "Nothing is waiting for review"}
              />
            </CardContent>
          </Card>
        ) : (
          <div className="animate-stagger space-y-3">
            {tasks.map((t) => (
              <Card key={t.uuid}>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Badge variant="info">{t.task_type.replace(/_/g, " ")}</Badge>
                    <span className="text-xs text-ink-muted">{new Date(t.created_at).toLocaleString(isAr ? "ar-SA" : "en-US")}</span>
                  </div>

                  {t.output_suggestion && (
                    <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs sm:grid-cols-3">
                      {Object.entries(t.output_suggestion).map(([key, value]) => (
                        <div key={key}>
                          <dt className="text-ink-muted">{key.replace(/_/g, " ")}</dt>
                          <dd className="font-semibold text-ink">{String(value)}</dd>
                        </div>
                      ))}
                    </dl>
                  )}

                  <div className="flex gap-2">
                    <Button size="sm" disabled={acting === t.uuid} onClick={() => decide(t.uuid, "approve")}>
                      <Check className="h-4 w-4" />
                      {isAr ? "موافقة" : "Approve"}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={acting === t.uuid}
                      onClick={() => decide(t.uuid, "reject")}
                    >
                      <X className="h-4 w-4" />
                      {isAr ? "رفض" : "Reject"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
