<?php

declare(strict_types=1);

namespace App\Modules\Exam\Services;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;

final class GradingService
{
    /**
     * Bulk enter or update draft/submitted grades; blocks direct edits if grades are locked.
     */
    public function saveGrades(int $tenantId, int $examSubjectId, int $userId, array $entries): void
    {
        DB::transaction(function () use ($tenantId, $examSubjectId, $userId, $entries): void {
            foreach ($entries as $entry) {
                $existing = DB::table('grade_entries')
                    ->where('tenant_id', $tenantId)
                    ->where('student_id', $entry['student_id'])
                    ->where('exam_subject_id', $examSubjectId)
                    ->first();

                if ($existing !== null && in_array($existing->status, ['published', 'locked'], true)) {
                    throw new InvalidArgumentException(
                        "Grade for student {$entry['student_id']} is locked. Submit a grade amendment request."
                    );
                }

                DB::table('grade_entries')->updateOrInsert(
                    [
                        'tenant_id' => $tenantId,
                        'student_id' => $entry['student_id'],
                        'exam_subject_id' => $examSubjectId,
                    ],
                    [
                        'uuid' => $existing->uuid ?? (string) Str::uuid(),
                        'score' => $entry['score'],
                        'status' => 'submitted',
                        'entered_by' => $userId,
                        'updated_at' => now(),
                        'created_at' => $existing->created_at ?? now(),
                    ]
                );
            }
        });
    }

    /**
     * Approves, publishes, and locks all grades for an exam.
     */
    public function publishAndLockExam(int $tenantId, int $examId, int $approverId): void
    {
        DB::transaction(function () use ($tenantId, $examId, $approverId): void {
            $subjectIds = DB::table('exam_subjects')
                ->where('tenant_id', $tenantId)
                ->where('exam_id', $examId)
                ->pluck('id');

            DB::table('grade_entries')
                ->where('tenant_id', $tenantId)
                ->whereIn('exam_subject_id', $subjectIds)
                ->update([
                    'status' => 'locked',
                    'approved_by' => $approverId,
                    'locked_at' => now(),
                    'updated_at' => now(),
                ]);

            DB::table('exams')
                ->where('tenant_id', $tenantId)
                ->where('id', $examId)
                ->update(['status' => 'locked', 'updated_at' => now()]);
        });
    }

    /**
     * Requests an amendment to a locked/published grade entry, pending approver review.
     */
    public function requestAmendment(int $tenantId, int $gradeEntryId, int $requestedBy, float $newScore, string $reason): void
    {
        DB::transaction(function () use ($tenantId, $gradeEntryId, $requestedBy, $newScore, $reason): void {
            $gradeEntry = DB::table('grade_entries')
                ->where('tenant_id', $tenantId)
                ->where('id', $gradeEntryId)
                ->first();

            if ($gradeEntry === null) {
                throw new InvalidArgumentException('Grade entry not found.');
            }

            DB::table('grade_amendments')->insert([
                'uuid' => (string) Str::uuid(),
                'tenant_id' => $tenantId,
                'grade_entry_id' => $gradeEntryId,
                'old_score' => $gradeEntry->score,
                'new_score' => $newScore,
                'reason' => $reason,
                'requested_by' => $requestedBy,
                'status' => 'pending',
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });
    }

    /**
     * Approves a post-lock grade amendment and logs the change.
     */
    public function approveAmendment(int $tenantId, string $amendmentUuid, int $approverId): void
    {
        DB::transaction(function () use ($tenantId, $amendmentUuid, $approverId): void {
            $amendment = DB::table('grade_amendments')
                ->where('tenant_id', $tenantId)
                ->where('uuid', $amendmentUuid)
                ->where('status', 'pending')
                ->first();

            if ($amendment === null) {
                throw new InvalidArgumentException('Pending amendment request not found.');
            }

            DB::table('grade_entries')
                ->where('id', $amendment->grade_entry_id)
                ->update(['score' => $amendment->new_score, 'updated_at' => now()]);

            DB::table('grade_amendments')
                ->where('id', $amendment->id)
                ->update([
                    'status' => 'approved',
                    'approved_by' => $approverId,
                    'updated_at' => now(),
                ]);
        });
    }

    /**
     * Rejects a pending grade amendment without changing the underlying score.
     */
    public function rejectAmendment(int $tenantId, string $amendmentUuid, int $approverId): void
    {
        DB::transaction(function () use ($tenantId, $amendmentUuid, $approverId): void {
            $amendment = DB::table('grade_amendments')
                ->where('tenant_id', $tenantId)
                ->where('uuid', $amendmentUuid)
                ->where('status', 'pending')
                ->first();

            if ($amendment === null) {
                throw new InvalidArgumentException('Pending amendment request not found.');
            }

            DB::table('grade_amendments')
                ->where('id', $amendment->id)
                ->update([
                    'status' => 'rejected',
                    'approved_by' => $approverId,
                    'updated_at' => now(),
                ]);
        });
    }
}
