<?php

declare(strict_types=1);

namespace App\Modules\Transport\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;

final class TransportController extends Controller
{
    public function buses(Request $request): JsonResponse
    {
        $rows = DB::table('buses')
            ->where('tenant_id', $request->user()->tenant_id)
            ->paginate(25);

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function confirmBoarding(Request $request, string $tripUuid): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:boarded,dropped_off,absent'],
        ]);

        DB::table('trip_logs')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('uuid', $tripUuid)
            ->update([
                'status' => $validated['status'],
                'confirmed_at' => now(),
                'confirmed_by' => $request->user()->id,
                'updated_at' => now(),
            ]);

        return response()->json(['success' => true]);
    }
}
