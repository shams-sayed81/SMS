<?php

declare(strict_types=1);

namespace App\Modules\Exam\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class QuizController extends Controller
{
    private function resolveStudent(Request $request): ?object
    {
        return DB::table('students')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('user_id', $request->user()->id)
            ->first();
    }

    public function questionBanks(Request $request): JsonResponse
    {
        $rows = DB::table('question_banks')
            ->where('tenant_id', $request->user()->tenant_id)
            ->when($request->query('subject_id'), fn ($q, $subjectId) => $q->where('subject_id', $subjectId))
            ->orderByDesc('id')
            ->paginate(25);

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function startAttempt(Request $request, string $bankUuid): JsonResponse
    {
        $student = $this->resolveStudent($request);
        if ($student === null) {
            return response()->json([
                'success' => false,
                'message' => 'Only a linked student account can take a quiz.',
                'error_code' => 'NOT_A_STUDENT',
            ], 422);
        }

        $bank = DB::table('question_banks')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('uuid', $bankUuid)
            ->firstOrFail();

        $existing = DB::table('quiz_attempts')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('question_bank_id', $bank->id)
            ->where('student_id', $student->id)
            ->where('status', 'in_progress')
            ->first();

        if ($existing !== null) {
            return response()->json(['success' => true, 'data' => ['uuid' => $existing->uuid]]);
        }

        $maxScore = (float) DB::table('questions')->where('question_bank_id', $bank->id)->sum('points');
        $uuid = (string) Str::uuid();

        DB::table('quiz_attempts')->insert([
            'uuid' => $uuid,
            'tenant_id' => $request->user()->tenant_id,
            'question_bank_id' => $bank->id,
            'student_id' => $student->id,
            'status' => 'in_progress',
            'max_score' => $maxScore,
            'started_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => ['uuid' => $uuid]], 201);
    }

    public function attempt(Request $request, string $attemptUuid): JsonResponse
    {
        $student = $this->resolveStudent($request);

        $attempt = DB::table('quiz_attempts')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('uuid', $attemptUuid)
            ->when($student !== null, fn ($q) => $q->where('student_id', $student->id))
            ->firstOrFail();

        $questions = DB::table('questions')
            ->where('question_bank_id', $attempt->question_bank_id)
            ->get(['id', 'type', 'prompt_ar', 'prompt_en', 'options', 'points']);

        $answers = DB::table('quiz_attempt_answers')
            ->where('attempt_id', $attempt->id)
            ->get(['question_id', 'answer', 'is_correct', 'points_awarded'])
            ->keyBy('question_id');

        return response()->json([
            'success' => true,
            'data' => [
                'uuid' => $attempt->uuid,
                'status' => $attempt->status,
                'score' => $attempt->score,
                'max_score' => $attempt->max_score,
                'questions' => $questions->map(fn ($q) => [
                    'id' => $q->id,
                    'type' => $q->type,
                    'prompt_ar' => $q->prompt_ar,
                    'prompt_en' => $q->prompt_en,
                    'options' => json_decode($q->options ?? 'null', true),
                    'points' => $q->points,
                    'my_answer' => json_decode($answers->get($q->id)->answer ?? 'null', true),
                    'is_correct' => $answers->get($q->id)->is_correct ?? null,
                ]),
            ],
        ]);
    }

    public function submitAttempt(Request $request, string $attemptUuid): JsonResponse
    {
        $student = $this->resolveStudent($request);
        if ($student === null) {
            return response()->json([
                'success' => false,
                'message' => 'Only a linked student account can submit a quiz.',
                'error_code' => 'NOT_A_STUDENT',
            ], 422);
        }

        $validated = $request->validate([
            'answers' => ['required', 'array', 'min:1'],
            'answers.*.question_id' => ['required', 'integer'],
            'answers.*.answer' => ['required'],
        ]);

        $attempt = DB::table('quiz_attempts')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('uuid', $attemptUuid)
            ->where('student_id', $student->id)
            ->where('status', 'in_progress')
            ->firstOrFail();

        $questions = DB::table('questions')
            ->where('question_bank_id', $attempt->question_bank_id)
            ->get()
            ->keyBy('id');

        $allGraded = true;
        $totalAwarded = 0.0;

        foreach ($validated['answers'] as $submitted) {
            $question = $questions->get($submitted['question_id']);
            if ($question === null) {
                continue;
            }

            $isObjective = in_array($question->type, ['mcq', 'true_false'], true);
            $isCorrect = null;
            $pointsAwarded = null;

            if ($isObjective) {
                $correctAnswer = json_decode($question->correct_answer ?? 'null', true);
                $isCorrect = $correctAnswer === $submitted['answer'];
                $pointsAwarded = $isCorrect ? (float) $question->points : 0.0;
                $totalAwarded += $pointsAwarded;
            } else {
                $allGraded = false;
            }

            DB::table('quiz_attempt_answers')->updateOrInsert(
                ['attempt_id' => $attempt->id, 'question_id' => $question->id],
                [
                    'tenant_id' => $request->user()->tenant_id,
                    'answer' => json_encode($submitted['answer']),
                    'is_correct' => $isCorrect,
                    'points_awarded' => $pointsAwarded,
                    'updated_at' => now(),
                    'created_at' => now(),
                ]
            );
        }

        DB::table('quiz_attempts')
            ->where('id', $attempt->id)
            ->update([
                'status' => $allGraded ? 'graded' : 'submitted',
                'score' => $totalAwarded,
                'submitted_at' => now(),
                'updated_at' => now(),
            ]);

        return response()->json([
            'success' => true,
            'data' => [
                'status' => $allGraded ? 'graded' : 'submitted',
                'score' => $totalAwarded,
                'max_score' => $attempt->max_score,
            ],
        ]);
    }

    public function gradeAnswer(Request $request, int $answerId): JsonResponse
    {
        $validated = $request->validate([
            'points_awarded' => ['required', 'numeric', 'min:0'],
            'is_correct' => ['required', 'boolean'],
        ]);

        $answer = DB::table('quiz_attempt_answers')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('id', $answerId)
            ->firstOrFail();

        $question = DB::table('questions')->where('id', $answer->question_id)->first();
        if ($question !== null && (float) $validated['points_awarded'] > (float) $question->points) {
            return response()->json([
                'success' => false,
                'message' => 'Points awarded exceed the question maximum.',
                'error_code' => 'POINTS_EXCEED_MAX',
            ], 422);
        }

        DB::table('quiz_attempt_answers')->where('id', $answerId)->update([
            'points_awarded' => $validated['points_awarded'],
            'is_correct' => $validated['is_correct'],
            'updated_at' => now(),
        ]);

        $attempt = DB::table('quiz_attempts')->where('id', $answer->attempt_id)->first();
        $allAnswered = DB::table('quiz_attempt_answers')->where('attempt_id', $attempt->id)->count();
        $allGraded = DB::table('quiz_attempt_answers')->where('attempt_id', $attempt->id)->whereNotNull('points_awarded')->count();
        $totalAwarded = (float) DB::table('quiz_attempt_answers')->where('attempt_id', $attempt->id)->sum('points_awarded');

        DB::table('quiz_attempts')->where('id', $attempt->id)->update([
            'score' => $totalAwarded,
            'status' => $allAnswered === $allGraded ? 'graded' : 'submitted',
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true]);
    }
}
