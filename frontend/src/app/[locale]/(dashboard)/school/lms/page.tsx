"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import DOMPurify from "dompurify";
import { Check, FileText, PlayCircle, BookOpen } from "lucide-react";
import { DashboardShell } from "@/components/layout/DashboardShell";
import { Card, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { useToast } from "@/components/ui/Toast";
import { cn } from "@/lib/utils";
import { apiRequest, type ApiError } from "@/lib/api";
import type { Locale } from "@/i18n/dictionaries";

interface CourseRow {
  uuid: string;
  title_ar: string;
  title_en: string;
}

interface LessonRow {
  uuid: string;
  title_ar: string;
  title_en: string;
  content_html: string | null;
  video_url: string | null;
  attachment_path: string | null;
  sort_order: number;
  completed: boolean;
}

interface ProgressData {
  linked: boolean;
  percent_complete?: number;
}

export default function LmsPage() {
  const params = useParams<{ locale: string }>();
  const locale: Locale = params?.locale === "en" ? "en" : "ar";
  const isAr = locale === "ar";

  const [courses, setCourses] = React.useState<CourseRow[]>([]);
  const [coursesLoading, setCoursesLoading] = React.useState(true);
  const [selectedCourse, setSelectedCourse] = React.useState<string | null>(null);

  const [lessons, setLessons] = React.useState<LessonRow[]>([]);
  const [lessonsLoading, setLessonsLoading] = React.useState(true);
  const [selectedLesson, setSelectedLesson] = React.useState<string | null>(null);
  const [progress, setProgress] = React.useState<ProgressData | null>(null);
  const [marking, setMarking] = React.useState(false);
  const { showToast } = useToast();

  const selectCourse = (uuid: string) => {
    setLessonsLoading(true);
    setSelectedCourse(uuid);
  };

  const refreshLessonsAndProgress = React.useCallback(
    (courseUuid: string) => {
      apiRequest<{ data: LessonRow[] }>(`/lms/courses/${courseUuid}/lessons`, { locale })
        .then((res) => setLessons(res.data ?? []))
        .catch(() => {});
      apiRequest<{ data: ProgressData }>(`/lms/courses/${courseUuid}/progress`, { locale })
        .then((res) => setProgress(res.data))
        .catch(() => setProgress(null));
    },
    [locale]
  );

  const markComplete = async (lessonUuid: string) => {
    if (!selectedCourse) return;
    setMarking(true);
    try {
      await apiRequest(`/lms/courses/${selectedCourse}/lessons/${lessonUuid}/complete`, {
        method: "POST",
        locale,
      });
      showToast(isAr ? "تم وضع علامة على الدرس كمكتمل." : "Lesson marked as complete.", "success");
      refreshLessonsAndProgress(selectedCourse);
    } catch (e) {
      showToast((e as ApiError).message ?? (isAr ? "تعذر تحديث الدرس." : "Could not update the lesson."), "error");
    } finally {
      setMarking(false);
    }
  };

  React.useEffect(() => {
    let active = true;
    apiRequest<{ data: { data: CourseRow[] } }>("/lms/courses", { locale })
      .then((res) => {
        if (!active) return;
        const list = res.data?.data ?? [];
        setCourses(list);
        setSelectedCourse((prev) => prev ?? list[0]?.uuid ?? null);
      })
      .catch(() => {
        if (active) setCourses([]);
      })
      .finally(() => {
        if (active) setCoursesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [locale]);

  React.useEffect(() => {
    if (!selectedCourse) return;
    let active = true;
    apiRequest<{ data: LessonRow[] }>(`/lms/courses/${selectedCourse}/lessons`, { locale })
      .then((res) => {
        if (!active) return;
        const list = res.data ?? [];
        setLessons(list);
        setSelectedLesson(list[0]?.uuid ?? null);
      })
      .catch(() => {
        if (active) {
          setLessons([]);
          setSelectedLesson(null);
        }
      })
      .finally(() => {
        if (active) setLessonsLoading(false);
      });
    apiRequest<{ data: ProgressData }>(`/lms/courses/${selectedCourse}/progress`, { locale })
      .then((res) => {
        if (active) setProgress(res.data);
      })
      .catch(() => {
        if (active) setProgress(null);
      });
    return () => {
      active = false;
    };
  }, [selectedCourse, locale]);

  const currentLesson = lessons.find((l) => l.uuid === selectedLesson) ?? null;
  const sanitizedContent = React.useMemo(
    () => (currentLesson?.content_html ? DOMPurify.sanitize(currentLesson.content_html) : ""),
    [currentLesson]
  );

  return (
    <DashboardShell locale={locale}>
      <div className="space-y-5">
        <PageHeader
          title={isAr ? "الدروس الرقمية" : "Digital Lessons"}
          description={isAr ? "محتوى المقررات، الفيديوهات، والمرفقات التعليمية" : "Course content, videos, and learning attachments"}
        />

        {coursesLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-9 w-64" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : courses.length === 0 ? (
          <Card>
            <CardContent>
              <EmptyState
                icon={BookOpen}
                title={isAr ? "لا توجد مقررات منشورة" : "No published courses"}
                description={isAr ? "قم بنشر مقرر دراسي لعرض دروسه هنا." : "Publish a course to see its lessons here."}
              />
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {courses.map((c) => (
                <button
                  key={c.uuid}
                  type="button"
                  onClick={() => selectCourse(c.uuid)}
                  className={cn(
                    "rounded-[6px] border px-3 py-1.5 text-sm font-semibold transition-colors",
                    selectedCourse === c.uuid
                      ? "border-primary bg-primary-soft text-primary-deep"
                      : "border-border-base bg-surface text-ink-secondary hover:bg-elevated"
                  )}
                >
                  {isAr ? c.title_ar : c.title_en}
                </button>
              ))}
            </div>

            {progress?.linked && (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs font-semibold text-ink-secondary">
                  <span>{isAr ? "تقدمك في المقرر" : "Your progress"}</span>
                  <span>{progress.percent_complete ?? 0}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-elevated">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${progress.percent_complete ?? 0}%` }}
                  />
                </div>
              </div>
            )}

            <div className="grid gap-4 lg:grid-cols-[260px_1fr]">
              <Card className="h-fit">
                <CardContent className="p-2">
                  {lessonsLoading ? (
                    <div className="space-y-2 p-2">
                      <Skeleton className="h-8 w-full" />
                      <Skeleton className="h-8 w-full" />
                      <Skeleton className="h-8 w-full" />
                    </div>
                  ) : lessons.length === 0 ? (
                    <EmptyState
                      icon={FileText}
                      title={isAr ? "لا توجد دروس بعد" : "No lessons yet"}
                      description={isAr ? "لا توجد دروس في هذا المقرر بعد." : "No lessons in this course yet."}
                      className="py-6"
                    />
                  ) : (
                    <ul className="space-y-1">
                      {lessons.map((l) => (
                        <li key={l.uuid}>
                          <button
                            type="button"
                            onClick={() => setSelectedLesson(l.uuid)}
                            className={cn(
                              "flex w-full items-center gap-2 rounded-[6px] px-3 py-2 text-start text-sm transition-colors",
                              selectedLesson === l.uuid
                                ? "bg-primary-soft font-semibold text-primary-deep"
                                : "text-ink-secondary hover:bg-elevated"
                            )}
                          >
                            {l.completed ? (
                              <Check className="h-4 w-4 shrink-0 text-success" />
                            ) : l.video_url ? (
                              <PlayCircle className="h-4 w-4 shrink-0" />
                            ) : (
                              <FileText className="h-4 w-4 shrink-0" />
                            )}
                            <span className="truncate">{isAr ? l.title_ar : l.title_en}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardContent>
                  {currentLesson ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-3">
                        <h2 className="text-lg font-bold text-ink">
                          {isAr ? currentLesson.title_ar : currentLesson.title_en}
                        </h2>
                        {progress?.linked &&
                          (currentLesson.completed ? (
                            <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-success">
                              <Check className="h-4 w-4" />
                              {isAr ? "مكتمل" : "Completed"}
                            </span>
                          ) : (
                            <Button
                              variant="secondary"
                              size="sm"
                              className="shrink-0"
                              disabled={marking}
                              onClick={() => markComplete(currentLesson.uuid)}
                            >
                              {isAr ? "وضع علامة كمكتمل" : "Mark as Complete"}
                            </Button>
                          ))}
                      </div>

                      {currentLesson.video_url && (
                        <div className="aspect-video w-full overflow-hidden rounded-[8px] bg-black">
                          <iframe
                            src={currentLesson.video_url}
                            title={isAr ? currentLesson.title_ar : currentLesson.title_en}
                            className="h-full w-full"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            sandbox="allow-scripts allow-same-origin allow-presentation allow-popups"
                            allowFullScreen
                          />
                        </div>
                      )}

                      {sanitizedContent && (
                        <div
                          className="prose prose-sm max-w-none text-ink-secondary"
                          dangerouslySetInnerHTML={{ __html: sanitizedContent }}
                        />
                      )}

                      {currentLesson.attachment_path && (
                        <a
                          href={currentLesson.attachment_path}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
                        >
                          <FileText className="h-4 w-4" />
                          {isAr ? "تحميل المرفق" : "Download attachment"}
                        </a>
                      )}
                    </div>
                  ) : (
                    <p className="text-sm text-ink-muted">
                      {isAr ? "اختر درساً لعرض محتواه." : "Select a lesson to view its content."}
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </DashboardShell>
  );
}
