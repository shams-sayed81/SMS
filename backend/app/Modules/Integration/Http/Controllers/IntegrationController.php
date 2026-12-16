<?php

declare(strict_types=1);

namespace App\Modules\Integration\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;

final class IntegrationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $configs = DB::table('integration_configs')
            ->where('tenant_id', $request->user()->tenant_id)
            ->get(['uuid', 'provider', 'is_enabled', 'environment', 'connection_status', 'last_synced_at']);

        return response()->json(['success' => true, 'data' => $configs]);
    }

    public function logs(Request $request): JsonResponse
    {
        $logs = DB::table('integration_logs')
            ->where('tenant_id', $request->user()->tenant_id)
            ->orderByDesc('id')
            ->paginate(30);

        return response()->json(['success' => true, 'data' => $logs]);
    }

    // Teacher/Admin approval gate for AI-suggested output (ai_tasks) — nothing is applied
    // automatically; a human must review and approve before any suggestion takes effect.
    public function aiTasks(Request $request): JsonResponse
    {
        $status = $request->query('status', 'pending_review');

        $rows = DB::table('ai_tasks')
            ->where('tenant_id', $request->user()->tenant_id)
            ->when($status !== 'all', fn ($q) => $q->where('approval_status', $status))
            ->orderByDesc('id')
            ->get();

        $rows = $rows->map(fn ($row) => [
            ...(array) $row,
            'input_summary' => json_decode($row->input_summary, true),
            'output_suggestion' => json_decode($row->output_suggestion ?? 'null', true),
        ]);

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function approveAiTask(Request $request, string $taskUuid): JsonResponse
    {
        $task = DB::table('ai_tasks')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('uuid', $taskUuid)
            ->where('approval_status', 'pending_review')
            ->firstOrFail();

        if ($task->task_type === 'grading_suggestion') {
            $suggestion = json_decode($task->output_suggestion ?? 'null', true);
            if (isset($suggestion['submission_id'], $suggestion['suggested_score'])) {
                DB::table('submissions')
                    ->where('tenant_id', $request->user()->tenant_id)
                    ->where('id', $suggestion['submission_id'])
                    ->update([
                        'score' => $suggestion['suggested_score'],
                        'feedback' => $suggestion['suggested_feedback'] ?? null,
                        'updated_at' => now(),
                    ]);
            }
        }

        DB::table('ai_tasks')->where('id', $task->id)->update([
            'approval_status' => 'approved',
            'reviewed_by' => $request->user()->id,
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true]);
    }

    public function rejectAiTask(Request $request, string $taskUuid): JsonResponse
    {
        $task = DB::table('ai_tasks')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('uuid', $taskUuid)
            ->where('approval_status', 'pending_review')
            ->firstOrFail();

        DB::table('ai_tasks')->where('id', $task->id)->update([
            'approval_status' => 'rejected',
            'reviewed_by' => $request->user()->id,
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true]);
    }
}
