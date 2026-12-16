<?php

declare(strict_types=1);

namespace App\Modules\HR\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class PayrollController extends Controller
{
    private function primaryCampusId(Request $request): int
    {
        return (int) DB::table('campuses')->where('tenant_id', $request->user()->tenant_id)->value('id');
    }

    public function employees(Request $request): JsonResponse
    {
        $rows = DB::table('employees')
            ->leftJoin('departments', 'departments.id', '=', 'employees.department_id')
            ->where('employees.tenant_id', $request->user()->tenant_id)
            ->orderBy('employees.employee_no')
            ->select('employees.*', 'departments.name_ar as department_name_ar', 'departments.name_en as department_name_en')
            ->paginate(25);

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function storeEmployee(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'department_id' => ['nullable', 'integer', 'exists:departments,id'],
            'employee_no' => ['required', 'string', 'max:40'],
            'job_title_ar' => ['required', 'string', 'max:255'],
            'job_title_en' => ['required', 'string', 'max:255'],
            'hire_date' => ['required', 'date'],
            'basic_salary' => ['required', 'numeric', 'min:0'],
            'allowances_total' => ['nullable', 'numeric', 'min:0'],
        ]);

        $id = DB::table('employees')->insertGetId([
            'uuid' => (string) Str::uuid(),
            'tenant_id' => $request->user()->tenant_id,
            'campus_id' => $this->primaryCampusId($request),
            ...$validated,
            'allowances_total' => $validated['allowances_total'] ?? 0,
            'status' => 'active',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => ['id' => $id]], 201);
    }

    public function leaveRequests(Request $request): JsonResponse
    {
        $rows = DB::table('leave_requests')
            ->join('employees', 'employees.id', '=', 'leave_requests.employee_id')
            ->where('leave_requests.tenant_id', $request->user()->tenant_id)
            ->orderByDesc('leave_requests.id')
            ->select(
                'leave_requests.id',
                'leave_requests.leave_type',
                'leave_requests.start_date',
                'leave_requests.end_date',
                'leave_requests.days',
                'leave_requests.status',
                'employees.job_title_ar',
                'employees.job_title_en',
                'employees.employee_no'
            )
            ->paginate(25);

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function storeLeaveRequest(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'employee_id' => ['required', 'integer', 'exists:employees,id'],
            'leave_type' => ['required', 'in:annual,sick,emergency,unpaid'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
        ]);

        $days = (int) (\Carbon\Carbon::parse($validated['end_date'])->diffInDays(\Carbon\Carbon::parse($validated['start_date'])) + 1);

        $id = DB::table('leave_requests')->insertGetId([
            'uuid' => (string) Str::uuid(),
            'tenant_id' => $request->user()->tenant_id,
            'employee_id' => $validated['employee_id'],
            'leave_type' => $validated['leave_type'],
            'start_date' => $validated['start_date'],
            'end_date' => $validated['end_date'],
            'days' => $days,
            'status' => 'pending',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => ['id' => $id]], 201);
    }

    public function decideLeaveRequest(Request $request, int $leaveRequest): JsonResponse
    {
        $validated = $request->validate(['decision' => ['required', 'in:approved,rejected']]);

        $updated = DB::table('leave_requests')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('id', $leaveRequest)
            ->update([
                'status' => $validated['decision'],
                'approved_by' => $request->user()->id,
                'updated_at' => now(),
            ]);

        if (!$updated) {
            return response()->json(['success' => false, 'message' => 'Leave request not found'], 404);
        }

        return response()->json(['success' => true]);
    }

    public function runs(Request $request): JsonResponse
    {
        $rows = DB::table('payroll_runs')
            ->where('tenant_id', $request->user()->tenant_id)
            ->orderByDesc('year')
            ->orderByDesc('month')
            ->paginate(12);

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function generateRun(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'year' => ['required', 'integer', 'min:2024'],
            'month' => ['required', 'integer', 'min:1', 'max:12'],
        ]);

        $tenantId = $request->user()->tenant_id;

        $runId = DB::transaction(function () use ($tenantId, $validated): int {
            $employees = DB::table('employees')
                ->where('tenant_id', $tenantId)
                ->where('status', 'active')
                ->get();

            $totalGross = 0.0;
            $runId = DB::table('payroll_runs')->insertGetId([
                'uuid' => (string) Str::uuid(),
                'tenant_id' => $tenantId,
                'year' => $validated['year'],
                'month' => $validated['month'],
                'status' => 'draft',
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            foreach ($employees as $emp) {
                $gross = (float) $emp->basic_salary + (float) $emp->allowances_total;
                $totalGross += $gross;

                DB::table('payroll_items')->insert([
                    'payroll_run_id' => $runId,
                    'employee_id' => $emp->id,
                    'gross_salary' => $gross,
                    'deductions' => 0,
                    'net_salary' => $gross,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }

            DB::table('payroll_runs')->where('id', $runId)->update([
                'total_gross' => $totalGross,
                'total_net' => $totalGross,
            ]);

            return $runId;
        });

        return response()->json(['success' => true, 'data' => ['id' => $runId]], 201);
    }
}
