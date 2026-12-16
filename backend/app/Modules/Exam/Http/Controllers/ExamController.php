<?php

declare(strict_types=1);

namespace App\Modules\Exam\Http\Controllers;

use App\Modules\Exam\Services\GradingService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;

final class ExamController extends Controller
{
    public function __construct(private readonly GradingService $grading) {}

    public function index(Request $request): JsonResponse
    {
        $exams = DB::table('exams')
            ->where('tenant_id', $request->user()->tenant_id)
            ->orderByDesc('id')
            ->paginate(20);

        return response()->json(['success' => true, 'data' => $exams]);
    }

    public function bulkGrades(Request $request, int $examSubjectId): JsonResponse
    {
        $validated = $request->validate([
            'entries' => ['required', 'array', 'min:1'],
            'entries.*.student_id' => ['required', 'integer'],
            'entries.*.score' => ['required', 'numeric', 'min:0'],
        ]);

        $this->grading->saveGrades(
            $request->user()->tenant_id,
            $examSubjectId,
            $request->user()->id,
            $validated['entries']
        );

        return response()->json(['success' => true]);
    }

    public function publishAndLock(Request $request, int $examId): JsonResponse
    {
        $this->grading->publishAndLockExam(
            $request->user()->tenant_id,
            $examId,
            $request->user()->id
        );

        return response()->json(['success' => true]);
    }

    public function amendments(Request $request): JsonResponse
    {
        $status = $request->query('status', 'pending');

        $rows = DB::table('grade_amendments')
            ->where('tenant_id', $request->user()->tenant_id)
            ->when($status !== 'all', fn ($query) => $query->where('status', $status))
            ->orderByDesc('id')
            ->paginate(20);

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function requestAmendment(Request $request, int $gradeEntryId): JsonResponse
    {
        $validated = $request->validate([
            'new_score' => ['required', 'numeric', 'min:0'],
            'reason' => ['required', 'string', 'max:500'],
        ]);

        $this->grading->requestAmendment(
            $request->user()->tenant_id,
            $gradeEntryId,
            $request->user()->id,
            (float) $validated['new_score'],
            $validated['reason']
        );

        return response()->json(['success' => true], 201);
    }

    public function approveAmendment(Request $request, string $amendmentUuid): JsonResponse
    {
        $this->grading->approveAmendment(
            $request->user()->tenant_id,
            $amendmentUuid,
            $request->user()->id
        );

        return response()->json(['success' => true]);
    }

    public function rejectAmendment(Request $request, string $amendmentUuid): JsonResponse
    {
        $this->grading->rejectAmendment(
            $request->user()->tenant_id,
            $amendmentUuid,
            $request->user()->id
        );

        return response()->json(['success' => true]);
    }
}
