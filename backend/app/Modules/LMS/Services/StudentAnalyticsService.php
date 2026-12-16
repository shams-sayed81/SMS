<?php

declare(strict_types=1);

namespace App\Modules\LMS\Services;

use Illuminate\Support\Facades\DB;

final class StudentAnalyticsService
{
    /** @return array<string, mixed> */
    public function build(int $tenantId, int $studentId): array
    {
        $gradeTrend = DB::table('grade_entries')
            ->join('exam_subjects', 'exam_subjects.id', '=', 'grade_entries.exam_subject_id')
            ->join('subjects', 'subjects.id', '=', 'exam_subjects.subject_id')
            ->where('grade_entries.tenant_id', $tenantId)
            ->where('grade_entries.student_id', $studentId)
            ->where('grade_entries.status', 'published')
            ->orderBy('grade_entries.updated_at')
            ->limit(10)
            ->get([
                'grade_entries.score',
                'exam_subjects.max_score',
                'subjects.name_ar as subject_name_ar',
                'subjects.name_en as subject_name_en',
                'grade_entries.updated_at',
            ]);

        $attendanceWindow = now()->subDays(30)->toDateString();
        $attendanceTotal = DB::table('student_attendances')
            ->where('tenant_id', $tenantId)
            ->where('student_id', $studentId)
            ->where('attendance_date', '>=', $attendanceWindow)
            ->count();
        $attendancePresent = DB::table('student_attendances')
            ->where('tenant_id', $tenantId)
            ->where('student_id', $studentId)
            ->where('attendance_date', '>=', $attendanceWindow)
            ->where('status', 'present')
            ->count();

        $enrollment = DB::table('enrollments')
            ->where('tenant_id', $tenantId)
            ->where('student_id', $studentId)
            ->where('status', 'active')
            ->latest('enrolled_at')
            ->first();
        $sectionId = $enrollment->section_id ?? null;

        $courses = $sectionId === null ? collect() : DB::table('courses')
            ->where('tenant_id', $tenantId)
            ->where('section_id', $sectionId)
            ->where('is_published', true)
            ->get(['id', 'title_ar', 'title_en']);

        $courseProgress = $courses->map(function ($course) use ($tenantId, $studentId) {
            $lessons = DB::table('lessons')->where('course_id', $course->id)->get(['id', 'duration_minutes']);
            $total = (int) $lessons->sum('duration_minutes');
            $completed = $total === 0 ? 0 : (int) DB::table('lesson_progress')
                ->join('lessons', 'lessons.id', '=', 'lesson_progress.lesson_id')
                ->where('lesson_progress.tenant_id', $tenantId)
                ->where('lesson_progress.student_id', $studentId)
                ->whereIn('lesson_progress.lesson_id', $lessons->pluck('id'))
                ->sum('lessons.duration_minutes');

            return [
                'course_title_ar' => $course->title_ar,
                'course_title_en' => $course->title_en,
                'percent_complete' => $total > 0 ? round(($completed / $total) * 100, 1) : 0,
            ];
        })->values();

        $assignmentsTotal = $sectionId === null ? 0 : DB::table('assignments')
            ->join('courses', 'courses.id', '=', 'assignments.course_id')
            ->where('assignments.tenant_id', $tenantId)
            ->where('courses.section_id', $sectionId)
            ->where('assignments.due_at', '<=', now())
            ->count();
        $assignmentsSubmitted = $sectionId === null ? 0 : DB::table('submissions')
            ->join('assignments', 'assignments.id', '=', 'submissions.assignment_id')
            ->join('courses', 'courses.id', '=', 'assignments.course_id')
            ->where('courses.section_id', $sectionId)
            ->where('submissions.student_id', $studentId)
            ->where('assignments.due_at', '<=', now())
            ->count();

        return [
            'linked' => true,
            'grade_trend' => $gradeTrend,
            'attendance' => [
                'present' => $attendancePresent,
                'total' => $attendanceTotal,
                'rate' => $attendanceTotal > 0 ? round(($attendancePresent / $attendanceTotal) * 100, 1) : null,
            ],
            'assignment_completion' => [
                'submitted' => $assignmentsSubmitted,
                'total' => $assignmentsTotal,
                'rate' => $assignmentsTotal > 0 ? round(($assignmentsSubmitted / $assignmentsTotal) * 100, 1) : null,
            ],
            'course_progress' => $courseProgress,
        ];
    }
}
