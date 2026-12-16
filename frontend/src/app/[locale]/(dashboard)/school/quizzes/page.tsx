"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, CircleHelp, XCircle, HelpCircle } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { StatCardSkeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { apiRequest, type ApiError } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface BankRow {
  uuid: string;
  title_ar: string;
  title_en: string;
}

interface QuestionRow {
  id: number;
  type: "mcq" | "true_false" | "short_answer" | "essay" | "practical";
  prompt_ar: string;
  prompt_en: string;
  options: string[] | null;
  points: number;
  my_answer: unknown;
  is_correct: boolean | null;
}

interface AttemptData {
  uuid: string;
  status: "in_progress" | "submitted" | "graded";
  score: number | null;
  max_score: number;
  questions: QuestionRow[];
}

export default function QuizzesPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const [banks, setBanks] = React.useState<BankRow[]>([]);
  const [banksLoading, setBanksLoading] = React.useState(true);
  const [starting, setStarting] = React.useState<string | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const [attempt, setAttempt] = React.useState<AttemptData | null>(null);
  const [answers, setAnswers] = React.useState<Record<number, unknown>>({});
  const [submitting, setSubmitting] = React.useState(false);
  const { showToast } = useToast();

  React.useEffect(() => {
    let active = true;
    apiRequest<{ data: { data: BankRow[] } }>("/exams/question-banks", { locale })
      .then((res) => {
        if (active) setBanks(res.data?.data ?? []);
      })
      .catch(() => {
        if (active) setBanks([]);
      })
      .finally(() => {
        if (active) setBanksLoading(false);
      });
    return () => {
      active = false;
    };
  }, [locale]);

  const loadAttempt = React.useCallback(
    (uuid: string) => {
      apiRequest<{ data: AttemptData }>(`/exams/attempts/${uuid}`, { locale }).then((res) => {
        setAttempt(res.data);
        const initial: Record<number, unknown> = {};
        res.data.questions.forEach((q) => {
          if (q.my_answer !== null && q.my_answer !== undefined) initial[q.id] = q.my_answer;
        });
        setAnswers(initial);
      });
    },
    [locale]
  );

  const startQuiz = async (bankUuid: string) => {
    setStarting(bankUuid);
    setError(null);
    try {
      const res = await apiRequest<{ data: { uuid: string } }>(`/exams/question-banks/${bankUuid}/attempts`, {
        method: "POST",
        locale,
      });
      loadAttempt(res.data.uuid);
    } catch (e) {
      setError((e as ApiError).message ?? (isAr ? "تعذر بدء الاختبار." : "Could not start the quiz."));
    } finally {
      setStarting(null);
    }
  };

  const submitQuiz = async () => {
    if (!attempt) return;
    setSubmitting(true);
    setError(null);
    try {
      await apiRequest(`/exams/attempts/${attempt.uuid}/submit`, {
        method: "POST",
        locale,
        body: JSON.stringify({
          answers: Object.entries(answers).map(([questionId, answer]) => ({
            question_id: Number(questionId),
            answer,
          })),
        }),
      });
      showToast(isAr ? "تم إرسال إجاباتك بنجاح." : "Your answers were submitted.", "success");
      loadAttempt(attempt.uuid);
    } catch (e) {
      const message = (e as ApiError).message ?? (isAr ? "تعذر إرسال الإجابات." : "Could not submit answers.");
      setError(message);
      showToast(message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const isReadOnly = attempt?.status !== "in_progress";

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-6">
        <PageHeader
          title={isAr ? "الاختبارات القصيرة" : "Quizzes"}
          description={
            isAr
              ? "اختبر فهمك من بنك الأسئلة وتابع نتيجتك فور الإرسال."
              : "Test your understanding from the question bank and see your result right after submitting."
          }
        />

        {error && <p className="text-sm text-error">{error}</p>}

        {!attempt ? (
          banksLoading ? (
            <div className="grid gap-4 md:grid-cols-3">
              <StatCardSkeleton />
              <StatCardSkeleton />
              <StatCardSkeleton />
            </div>
          ) : banks.length === 0 ? (
            <Card>
              <CardContent>
                <EmptyState icon={HelpCircle} title={isAr ? "لا توجد بنوك أسئلة متاحة" : "No question banks available"} />
              </CardContent>
            </Card>
          ) : (
            <div className="grid animate-stagger gap-4 md:grid-cols-3">
              {banks.map((b) => (
                <Card key={b.uuid}>
                  <CardHeader>
                    <h2 className="text-sm font-semibold">{isAr ? b.title_ar : b.title_en}</h2>
                  </CardHeader>
                  <CardContent>
                    <Button size="sm" loading={starting === b.uuid} onClick={() => startQuiz(b.uuid)}>
                      {isAr ? "ابدأ الاختبار" : "Start Quiz"}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          )
        ) : (
          <div className="space-y-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <h2 className="text-sm font-semibold">
                  {attempt.status === "in_progress"
                    ? isAr
                      ? "اختبار جارٍ"
                      : "Quiz in progress"
                    : isAr
                      ? "نتيجة الاختبار"
                      : "Quiz result"}
                </h2>
                {attempt.status !== "in_progress" && (
                  <Badge variant={attempt.status === "graded" ? "success" : "warning"}>
                    {attempt.score ?? 0}/{attempt.max_score}{" "}
                    {attempt.status === "submitted" ? (isAr ? "(بانتظار تصحيح جزء)" : "(partially pending)") : ""}
                  </Badge>
                )}
              </CardHeader>
            </Card>

            {attempt.questions.map((q) => (
              <Card key={q.id}>
                <CardContent className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-ink">{isAr ? q.prompt_ar : q.prompt_en || q.prompt_ar}</p>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-xs text-ink-muted">
                        {q.points} {isAr ? "نقطة" : "pts"}
                      </span>
                      {isReadOnly &&
                        (q.is_correct === true ? (
                          <CheckCircle2 className="h-4 w-4 text-success" />
                        ) : q.is_correct === false ? (
                          <XCircle className="h-4 w-4 text-error" />
                        ) : (
                          <CircleHelp className="h-4 w-4 text-warning" />
                        ))}
                    </div>
                  </div>

                  {q.type === "mcq" && q.options && (
                    <div className="space-y-1.5">
                      {q.options.map((opt) => (
                        <label key={opt} className="flex items-center gap-2 text-sm text-ink-secondary">
                          <input
                            type="radio"
                            name={`q-${q.id}`}
                            disabled={isReadOnly}
                            checked={answers[q.id] === opt}
                            onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: opt }))}
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                  )}

                  {q.type === "true_false" && (
                    <div className="flex gap-4">
                      {[true, false].map((val) => (
                        <label key={String(val)} className="flex items-center gap-2 text-sm text-ink-secondary">
                          <input
                            type="radio"
                            name={`q-${q.id}`}
                            disabled={isReadOnly}
                            checked={answers[q.id] === val}
                            onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: val }))}
                          />
                          {val ? (isAr ? "صح" : "True") : isAr ? "خطأ" : "False"}
                        </label>
                      ))}
                    </div>
                  )}

                  {(q.type === "short_answer" || q.type === "essay" || q.type === "practical") && (
                    <textarea
                      disabled={isReadOnly}
                      value={(answers[q.id] as string) ?? ""}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      rows={q.type === "essay" ? 4 : 2}
                      className="w-full rounded-[6px] border border-border-base bg-surface px-3 py-2 text-sm text-ink disabled:opacity-60"
                      placeholder={isAr ? "اكتب إجابتك هنا..." : "Write your answer here..."}
                    />
                  )}
                </CardContent>
              </Card>
            ))}

            <div className="flex items-center gap-3">
              {attempt.status === "in_progress" ? (
                <Button loading={submitting} onClick={submitQuiz}>
                  {isAr ? "إرسال الإجابات" : "Submit Answers"}
                </Button>
              ) : (
                <Button variant="outline" onClick={() => setAttempt(null)}>
                  {isAr ? "العودة إلى الاختبارات" : "Back to quizzes"}
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
