<?php

declare(strict_types=1);

namespace App\Modules\Attendance\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class AttendanceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $date = $request->query('date', now()->toDateString());
        $sectionId = $request->query('section_id');

        $query = DB::table('student_attendances')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('attendance_date', $date);

        if ($sectionId !== null) {
            $query->where('section_id', (int) $sectionId);
        }

        return response()->json([
            'success' => true,
            'data' => $query->paginate(50),
        ]);
    }

    public function bulkStore(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'section_id' => ['required', 'integer'],
            'attendance_date' => ['required', 'date'],
            'timetable_slot_id' => ['nullable', 'integer'],
            'records' => ['required', 'array', 'min:1'],
            'records.*.student_id' => ['required', 'integer'],
            'records.*.status' => ['required', 'in:present,absent,late,excused,early_leave'],
            'records.*.remarks' => ['nullable', 'string', 'max:255'],
        ]);

        $tenantId = $request->user()->tenant_id;
        $userId = $request->user()->id;

        DB::transaction(function () use ($validated, $tenantId, $userId): void {
            foreach ($validated['records'] as $row) {
                DB::table('student_attendances')->updateOrInsert(
                    [
                        'tenant_id' => $tenantId,
                        'student_id' => $row['student_id'],
                        'attendance_date' => $validated['attendance_date'],
                        'timetable_slot_id' => $validated['timetable_slot_id'] ?? null,
                    ],
                    [
                        'section_id' => $validated['section_id'],
                        'status' => $row['status'],
                        'source' => 'manual',
                        'remarks' => $row['remarks'] ?? null,
                        'recorded_by' => $userId,
                        'updated_at' => now(),
                        'created_at' => now(),
                    ]
                );
            }
        });

        return response()->json([
            'success' => true,
            'message' => __('attendance.recorded_successfully'),
        ]);
    }

    public function submitAbsenceRequest(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'student_id' => ['required', 'integer'],
            'from_date' => ['required', 'date'],
            'to_date' => ['required', 'date', 'after_or_equal:from_date'],
            'reason' => ['required', 'string', 'max:1000'],
        ]);

        $id = DB::table('absence_requests')->insertGetId([
            'uuid' => (string) Str::uuid(),
            'tenant_id' => $request->user()->tenant_id,
            'student_id' => $validated['student_id'],
            'submitted_by' => $request->user()->id,
            'from_date' => $validated['from_date'],
            'to_date' => $validated['to_date'],
            'reason' => $validated['reason'],
            'status' => 'pending',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => ['id' => $id]], 201);
    }

    public function decideAbsenceRequest(Request $request, string $uuid): JsonResponse
    {
        $validated = $request->validate([
            'decision' => ['required', 'in:approved,rejected'],
        ]);

        DB::table('absence_requests')
            ->where('uuid', $uuid)
            ->where('tenant_id', $request->user()->tenant_id)
            ->update([
                'status' => $validated['decision'],
                'reviewed_by' => $request->user()->id,
                'reviewed_at' => now(),
                'updated_at' => now(),
            ]);

        return response()->json(['success' => true]);
    }
}
