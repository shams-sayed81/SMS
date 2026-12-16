<?php

declare(strict_types=1);

namespace App\Modules\Tenant\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;

final class SuperAdminController extends Controller
{
    public function tenants(): JsonResponse
    {
        $tenants = DB::table('tenants')
            ->whereNull('deleted_at')
            ->orderByDesc('id')
            ->paginate(25);

        return response()->json(['success' => true, 'data' => $tenants]);
    }

    public function updateStatus(Request $request, string $uuid): JsonResponse
    {
        $validated = $request->validate([
            'status' => ['required', 'in:active,suspended,trial,cancelled'],
        ]);

        DB::table('tenants')->where('uuid', $uuid)->update([
            'status' => $validated['status'],
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true]);
    }
}
