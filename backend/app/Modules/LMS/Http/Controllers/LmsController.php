<?php

declare(strict_types=1);

namespace App\Modules\LMS\Http\Controllers;

use App\Modules\LMS\Services\StudentAnalyticsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class LmsController extends Controller
{
    private function resolveStudent(Request $request): ?object
    {
        return DB::table('students')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('user_id', $request->user()->id)
            ->first();
    }

    /** @return array<string> */
    private function wordShingles(string $text, int $size = 2): array
    {
        $words = preg_split('/\s+/', trim(mb_strtolower(preg_replace('/[^\p{L}\p{N}\s]/u', ' ', $text) ?? '')));
        $words = array_values(array_filter($words, fn ($w) => $w !== ''));

        if (count($words) < $size) {
            return $words;
        }

        $shingles = [];
        for ($i = 0; $i <= count($words) - $size; $i++) {
            $shingles[] = implode(' ', array_slice($words, $i, $size));
        }

        return $shingles;
    }

    private function jaccardSimilarity(array $a, array $b): float
    {
        if (count($a) === 0 || count($b) === 0) {
            return 0.0;
        }

        $setA = array_unique($a);
        $setB = array_unique($b);
        $intersection = count(array_intersect($setA, $setB));
        $union = count(array_unique([...$setA, ...$setB]));

        return $union === 0 ? 0.0 : $intersection / $union;
    }

    public function courses(Request $request): JsonResponse
    {
        $rows = DB::table('courses')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('is_published', true)
            ->paginate(25);

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function assignments(Request $request): JsonResponse
    {
        $rows = DB::table('assignments')
            ->where('tenant_id', $request->user()->tenant_id)
            ->orderByDesc('due_at')
            ->paginate(25);

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function lessons(Request $request, string $courseUuid): JsonResponse
    {
        $course = DB::table('courses')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('uuid', $courseUuid)
            ->where('is_published', true)
            ->firstOrFail();

        $rows = DB::table('lessons')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('course_id', $course->id)
            ->orderBy('sort_order')
            ->get();

        $student = $this->resolveStudent($request);
        $completedLessonIds = $student === null ? collect() : DB::table('lesson_progress')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('student_id', $student->id)
            ->whereIn('lesson_id', $rows->pluck('id'))
            ->pluck('lesson_id');

        $rows = $rows->map(fn ($row) => (array) $row + ['completed' => $completedLessonIds->contains($row->id)]);

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function markLessonComplete(Request $request, string $courseUuid, string $lessonUuid): JsonResponse
    {
        $student = $this->resolveStudent($request);
        if ($student === null) {
            return response()->json([
                'success' => false,
                'message' => 'Only a linked student account can track lesson progress.',
                'error_code' => 'NOT_A_STUDENT',
            ], 422);
        }

        $course = DB::table('courses')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('uuid', $courseUuid)
            ->where('is_published', true)
            ->firstOrFail();

        $lesson = DB::table('lessons')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('course_id', $course->id)
            ->where('uuid', $lessonUuid)
            ->firstOrFail();

        DB::table('lesson_progress')->updateOrInsert(
            ['student_id' => $student->id, 'lesson_id' => $lesson->id],
            ['tenant_id' => $request->user()->tenant_id, 'completed_at' => now(), 'updated_at' => now(), 'created_at' => now()]
        );

        return response()->json(['success' => true]);
    }

    public function courseProgress(Request $request, string $courseUuid): JsonResponse
    {
        $student = $this->resolveStudent($request);
        if ($student === null) {
            return response()->json(['success' => true, 'data' => ['linked' => false]]);
        }

        $course = DB::table('courses')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('uuid', $courseUuid)
            ->where('is_published', true)
            ->firstOrFail();

        $lessons = DB::table('lessons')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('course_id', $course->id)
            ->get(['id', 'duration_minutes']);

        $totalMinutes = (int) $lessons->sum('duration_minutes');

        $completedMinutes = $totalMinutes === 0 ? 0 : (int) DB::table('lesson_progress')
            ->join('lessons', 'lessons.id', '=', 'lesson_progress.lesson_id')
            ->where('lesson_progress.tenant_id', $request->user()->tenant_id)
            ->where('lesson_progress.student_id', $student->id)
            ->whereIn('lesson_progress.lesson_id', $lessons->pluck('id'))
            ->sum('lessons.duration_minutes');

        return response()->json([
            'success' => true,
            'data' => [
                'linked' => true,
                'total_minutes' => $totalMinutes,
                'completed_minutes' => $completedMinutes,
                'percent_complete' => $totalMinutes > 0 ? round(($completedMinutes / $totalMinutes) * 100, 1) : 0,
            ],
        ]);
    }

    public function submitAssignment(Request $request, string $assignmentUuid): JsonResponse
    {
        $validated = $request->validate([
            'student_id' => ['required', 'integer'],
            'text_response' => ['nullable', 'string'],
            'file_path' => ['nullable', 'string', 'max:255'],
        ]);

        $assignment = DB::table('assignments')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('uuid', $assignmentUuid)
            ->firstOrFail();

        $existing = DB::table('submissions')
            ->where('assignment_id', $assignment->id)
            ->where('student_id', $validated['student_id'])
            ->first();

        $similarityScore = null;
        $flagged = false;
        $textResponse = $validated['text_response'] ?? null;

        if ($textResponse !== null && trim($textResponse) !== '') {
            $ownShingles = $this->wordShingles($textResponse);
            $others = DB::table('submissions')
                ->where('assignment_id', $assignment->id)
                ->where('student_id', '!=', $validated['student_id'])
                ->whereNotNull('text_response')
                ->pluck('text_response');

            $highestSimilarity = 0.0;
            foreach ($others as $otherText) {
                $similarity = $this->jaccardSimilarity($ownShingles, $this->wordShingles($otherText));
                $highestSimilarity = max($highestSimilarity, $similarity);
            }

            $similarityScore = round($highestSimilarity * 100, 2);
            $flagged = $highestSimilarity >= 0.5;
        }

        DB::table('submissions')->updateOrInsert(
            ['assignment_id' => $assignment->id, 'student_id' => $validated['student_id']],
            [
                'uuid' => $existing->uuid ?? (string) Str::uuid(),
                'tenant_id' => $request->user()->tenant_id,
                'text_response' => $textResponse,
                'file_path' => $validated['file_path'] ?? null,
                'similarity_score' => $similarityScore,
                'flagged' => $flagged,
                'submitted_at' => now(),
                'updated_at' => now(),
                'created_at' => $existing->created_at ?? now(),
            ]
        );

        return response()->json(['success' => true], 201);
    }

    public function submissions(Request $request, string $assignmentUuid): JsonResponse
    {
        $assignment = DB::table('assignments')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('uuid', $assignmentUuid)
            ->firstOrFail();

        $rows = DB::table('submissions')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('assignment_id', $assignment->id)
            ->orderByDesc('submitted_at')
            ->paginate(25);

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function gradeSubmission(Request $request, string $assignmentUuid, string $submissionUuid): JsonResponse
    {
        $validated = $request->validate([
            'score' => ['required', 'numeric', 'min:0'],
            'feedback' => ['nullable', 'string', 'max:2000'],
        ]);

        $assignment = DB::table('assignments')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('uuid', $assignmentUuid)
            ->firstOrFail();

        if ((float) $validated['score'] > (float) $assignment->max_score) {
            return response()->json([
                'success' => false,
                'message' => 'Score exceeds the assignment maximum.',
                'error_code' => 'SCORE_EXCEEDS_MAX',
            ], 422);
        }

        $submission = DB::table('submissions')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('assignment_id', $assignment->id)
            ->where('uuid', $submissionUuid)
            ->firstOrFail();

        DB::table('submissions')
            ->where('id', $submission->id)
            ->update([
                'score' => $validated['score'],
                'feedback' => $validated['feedback'] ?? null,
                'updated_at' => now(),
            ]);

        return response()->json(['success' => true]);
    }

    // Heuristic (NOT a real LLM call) length-based grading suggestion, queued for human
    // approval via the ai_tasks review gate. A teacher must approve it before it is applied.
    public function suggestGrade(Request $request, string $assignmentUuid, string $submissionUuid): JsonResponse
    {
        $assignment = DB::table('assignments')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('uuid', $assignmentUuid)
            ->firstOrFail();

        $submission = DB::table('submissions')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('assignment_id', $assignment->id)
            ->where('uuid', $submissionUuid)
            ->firstOrFail();

        $wordCount = str_word_count((string) $submission->text_response);
        $expectedWords = 40;
        $suggestedScore = round(min(1, $wordCount / $expectedWords) * (float) $assignment->max_score, 1);
        $suggestedFeedback = $wordCount < $expectedWords
            ? 'Heuristic note: the answer is shorter than expected — please verify depth and accuracy before confirming this score.'
            : 'Heuristic note: the answer meets the expected length — please verify accuracy before confirming this score.';

        $uuid = (string) Str::uuid();
        DB::table('ai_tasks')->insert([
            'uuid' => $uuid,
            'tenant_id' => $request->user()->tenant_id,
            'task_type' => 'grading_suggestion',
            'input_summary' => json_encode([
                'assignment_id' => $assignment->id,
                'submission_id' => $submission->id,
                'word_count' => $wordCount,
            ]),
            'output_suggestion' => json_encode([
                'submission_id' => $submission->id,
                'suggested_score' => $suggestedScore,
                'suggested_feedback' => $suggestedFeedback,
            ]),
            'approval_status' => 'pending_review',
            'requested_by' => $request->user()->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => ['uuid' => $uuid]], 201);
    }

    // Verifiable digital credentials — loosely Open Badges 3.0 shaped (not cryptographically
    // signed; verification is by looking up the globally-unique code, not a signed JWT/VC-JOSE).
    public function issueCredential(Request $request, string $courseUuid): JsonResponse
    {
        $validated = $request->validate(['student_id' => ['required', 'integer']]);

        $course = DB::table('courses')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('uuid', $courseUuid)
            ->where('is_published', true)
            ->firstOrFail();

        $student = DB::table('students')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('id', $validated['student_id'])
            ->firstOrFail();

        $lessons = DB::table('lessons')->where('course_id', $course->id)->get(['id', 'duration_minutes']);
        $totalMinutes = (int) $lessons->sum('duration_minutes');
        $completedMinutes = $totalMinutes === 0 ? 0 : (int) DB::table('lesson_progress')
            ->whereIn('lesson_id', $lessons->pluck('id'))
            ->where('student_id', $student->id)
            ->join('lessons', 'lessons.id', '=', 'lesson_progress.lesson_id')
            ->sum('lessons.duration_minutes');

        if ($totalMinutes === 0 || $completedMinutes < $totalMinutes) {
            return response()->json([
                'success' => false,
                'message' => 'The student has not completed 100% of this course yet.',
                'error_code' => 'COURSE_NOT_COMPLETE',
            ], 422);
        }

        $existing = DB::table('credentials')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('student_id', $student->id)
            ->where('course_id', $course->id)
            ->first();
        if ($existing !== null) {
            return response()->json(['success' => true, 'data' => ['verification_code' => $existing->verification_code]]);
        }

        $tenant = DB::table('tenants')->where('id', $request->user()->tenant_id)->first();
        $verificationCode = strtoupper(Str::random(10));
        $uuid = (string) Str::uuid();

        DB::table('credentials')->insert([
            'uuid' => $uuid,
            'tenant_id' => $request->user()->tenant_id,
            'student_id' => $student->id,
            'course_id' => $course->id,
            'issued_by' => $request->user()->id,
            'verification_code' => $verificationCode,
            'payload' => json_encode([
                'type' => ['VerifiableCredential', 'OpenBadgeCredential'],
                'issuer' => ['name' => $tenant->name_en, 'name_ar' => $tenant->name_ar],
                'credentialSubject' => [
                    'name' => trim("{$student->first_name_en} {$student->family_name_en}"),
                    'name_ar' => trim("{$student->first_name_ar} {$student->family_name_ar}"),
                    'achievement' => ['name' => $course->title_en, 'name_ar' => $course->title_ar],
                ],
            ]),
            'issued_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => ['uuid' => $uuid, 'verification_code' => $verificationCode]], 201);
    }

    public function myCredentials(Request $request): JsonResponse
    {
        $student = $this->resolveStudent($request);
        if ($student === null) {
            return response()->json(['success' => true, 'data' => ['linked' => false]]);
        }

        $rows = DB::table('credentials')
            ->join('courses', 'courses.id', '=', 'credentials.course_id')
            ->where('credentials.tenant_id', $request->user()->tenant_id)
            ->where('credentials.student_id', $student->id)
            ->orderByDesc('credentials.issued_at')
            ->get([
                'credentials.uuid',
                'credentials.verification_code',
                'credentials.issued_at',
                'courses.title_ar as course_title_ar',
                'courses.title_en as course_title_en',
            ]);

        return response()->json(['success' => true, 'data' => ['linked' => true, 'credentials' => $rows]]);
    }

    public function myAnalytics(Request $request, StudentAnalyticsService $analytics): JsonResponse
    {
        $student = $this->resolveStudent($request);
        if ($student === null) {
            return response()->json(['success' => true, 'data' => ['linked' => false]]);
        }

        return response()->json([
            'success' => true,
            'data' => $analytics->build($request->user()->tenant_id, $student->id),
        ]);
    }

    public function verifyCredential(string $verificationCode): JsonResponse
    {
        $credential = DB::table('credentials')->where('verification_code', strtoupper($verificationCode))->first();
        if ($credential === null) {
            return response()->json([
                'success' => false,
                'message' => 'No credential found for this verification code.',
                'error_code' => 'CREDENTIAL_NOT_FOUND',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'verification_code' => $credential->verification_code,
                'issued_at' => $credential->issued_at,
                'payload' => json_decode($credential->payload, true),
            ],
        ]);
    }
}
