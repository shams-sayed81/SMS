<?php

declare(strict_types=1);

namespace App\Modules\Academic\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class AcademicController extends Controller
{
    public function years(Request $request): JsonResponse
    {
        $rows = DB::table('academic_years')
            ->where('tenant_id', $request->user()->tenant_id)
            ->orderByDesc('start_date')
            ->get();

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function storeYear(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'school_id' => ['required', 'integer'],
            'name_ar' => ['required', 'string', 'max:255'],
            'name_en' => ['required', 'string', 'max:255'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after:start_date'],
        ]);

        $id = DB::table('academic_years')->insertGetId([
            'uuid' => (string) Str::uuid(),
            'tenant_id' => $request->user()->tenant_id,
            ...$validated,
            'status' => 'draft',
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => ['id' => $id]], 201);
    }

    public function gradeLevels(Request $request): JsonResponse
    {
        $rows = DB::table('grade_levels')
            ->where('tenant_id', $request->user()->tenant_id)
            ->orderBy('sort_order')
            ->get();

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function sections(Request $request): JsonResponse
    {
        $rows = DB::table('sections')
            ->where('tenant_id', $request->user()->tenant_id)
            ->get();

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function subjects(Request $request): JsonResponse
    {
        $rows = DB::table('subjects')
            ->where('tenant_id', $request->user()->tenant_id)
            ->get();

        return response()->json(['success' => true, 'data' => $rows]);
    }
}
