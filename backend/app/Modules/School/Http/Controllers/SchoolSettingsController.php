<?php

declare(strict_types=1);

namespace App\Modules\School\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class SchoolSettingsController extends Controller
{
    private function primarySchoolId(Request $request): int
    {
        $tenantId = $request->user()->tenant_id;

        $schoolId = DB::table('schools')->where('tenant_id', $tenantId)->value('id');
        if ($schoolId) {
            return (int) $schoolId;
        }

        return (int) DB::table('schools')->insertGetId([
            'uuid' => (string) Str::uuid(),
            'tenant_id' => $tenantId,
            'name_ar' => 'مدرستي',
            'name_en' => 'My School',
            'curriculum_type' => 'national',
            'default_calendar' => 'hijri',
            'currency' => 'SAR',
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    // --- School profile & visual identity ---

    public function showProfile(Request $request): JsonResponse
    {
        $school = DB::table('schools')->where('id', $this->primarySchoolId($request))->first();

        return response()->json(['success' => true, 'data' => $school]);
    }

    public function updateProfile(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name_ar' => ['required', 'string', 'max:255'],
            'name_en' => ['required', 'string', 'max:255'],
            'moe_license_no' => ['nullable', 'string', 'max:50'],
            'curriculum_type' => ['required', 'in:national,international,american,british,ib,custom'],
            'default_calendar' => ['required', 'in:hijri,gregorian'],
            'currency' => ['required', 'string', 'size:3'],
            'tax_number' => ['nullable', 'string', 'max:30'],
            'logo_path' => ['nullable', 'string', 'max:500'],
        ]);

        $schoolId = $this->primarySchoolId($request);
        DB::table('schools')->where('id', $schoolId)->update([
            ...$validated,
            'updated_at' => now(),
        ]);

        $school = DB::table('schools')->where('id', $schoolId)->first();

        return response()->json(['success' => true, 'data' => $school]);
    }

    // --- Branches & facilities: campuses, buildings, rooms ---

    public function campuses(Request $request): JsonResponse
    {
        $rows = DB::table('campuses')
            ->where('tenant_id', $request->user()->tenant_id)
            ->orderBy('name_en')
            ->get();

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function storeCampus(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name_ar' => ['required', 'string', 'max:255'],
            'name_en' => ['required', 'string', 'max:255'],
            'gender_type' => ['required', 'in:boys,girls,mixed_kg'],
            'city' => ['required', 'string', 'max:100'],
            'district' => ['nullable', 'string', 'max:100'],
            'national_address' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:20'],
        ]);

        $id = DB::table('campuses')->insertGetId([
            'uuid' => (string) Str::uuid(),
            'tenant_id' => $request->user()->tenant_id,
            'school_id' => $this->primarySchoolId($request),
            ...$validated,
            'is_active' => true,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => DB::table('campuses')->find($id)], 201);
    }

    public function updateCampus(Request $request, int $campus): JsonResponse
    {
        $validated = $request->validate([
            'name_ar' => ['required', 'string', 'max:255'],
            'name_en' => ['required', 'string', 'max:255'],
            'gender_type' => ['required', 'in:boys,girls,mixed_kg'],
            'city' => ['required', 'string', 'max:100'],
            'district' => ['nullable', 'string', 'max:100'],
            'national_address' => ['nullable', 'string', 'max:255'],
            'phone' => ['nullable', 'string', 'max:20'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $updated = DB::table('campuses')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('id', $campus)
            ->update([...$validated, 'updated_at' => now()]);

        if (!$updated) {
            return response()->json(['success' => false, 'message' => 'Campus not found'], 404);
        }

        return response()->json(['success' => true, 'data' => DB::table('campuses')->find($campus)]);
    }

    public function destroyCampus(Request $request, int $campus): JsonResponse
    {
        DB::table('campuses')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('id', $campus)
            ->delete();

        return response()->json(['success' => true]);
    }

    public function buildings(Request $request): JsonResponse
    {
        $rows = DB::table('buildings')
            ->where('tenant_id', $request->user()->tenant_id)
            ->when($request->query('campus_id'), fn ($q, $campusId) => $q->where('campus_id', $campusId))
            ->orderBy('name_en')
            ->get();

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function storeBuilding(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'campus_id' => ['required', 'integer', 'exists:campuses,id'],
            'name_ar' => ['required', 'string', 'max:255'],
            'name_en' => ['required', 'string', 'max:255'],
        ]);

        $id = DB::table('buildings')->insertGetId([
            'tenant_id' => $request->user()->tenant_id,
            ...$validated,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => DB::table('buildings')->find($id)], 201);
    }

    public function destroyBuilding(Request $request, int $building): JsonResponse
    {
        DB::table('buildings')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('id', $building)
            ->delete();

        return response()->json(['success' => true]);
    }

    public function rooms(Request $request): JsonResponse
    {
        $rows = DB::table('rooms')
            ->where('tenant_id', $request->user()->tenant_id)
            ->when($request->query('campus_id'), fn ($q, $campusId) => $q->where('campus_id', $campusId))
            ->orderBy('code')
            ->get();

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function storeRoom(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'campus_id' => ['required', 'integer', 'exists:campuses,id'],
            'building_id' => ['nullable', 'integer', 'exists:buildings,id'],
            'code' => ['required', 'string', 'max:30'],
            'name_ar' => ['required', 'string', 'max:255'],
            'name_en' => ['required', 'string', 'max:255'],
            'room_type' => ['required', 'in:classroom,lab,computer_lab,library,hall,clinic'],
            'capacity' => ['required', 'integer', 'min:1', 'max:500'],
        ]);

        $id = DB::table('rooms')->insertGetId([
            'tenant_id' => $request->user()->tenant_id,
            ...$validated,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => DB::table('rooms')->find($id)], 201);
    }

    public function destroyRoom(Request $request, int $room): JsonResponse
    {
        DB::table('rooms')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('id', $room)
            ->delete();

        return response()->json(['success' => true]);
    }

    // --- Academic & administrative departments ---

    public function departments(Request $request): JsonResponse
    {
        $rows = DB::table('departments')
            ->where('tenant_id', $request->user()->tenant_id)
            ->orderBy('name_en')
            ->get();

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function storeDepartment(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name_ar' => ['required', 'string', 'max:255'],
            'name_en' => ['required', 'string', 'max:255'],
        ]);

        $id = DB::table('departments')->insertGetId([
            'tenant_id' => $request->user()->tenant_id,
            'school_id' => $this->primarySchoolId($request),
            ...$validated,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => DB::table('departments')->find($id)], 201);
    }

    public function updateDepartment(Request $request, int $department): JsonResponse
    {
        $validated = $request->validate([
            'name_ar' => ['required', 'string', 'max:255'],
            'name_en' => ['required', 'string', 'max:255'],
        ]);

        $updated = DB::table('departments')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('id', $department)
            ->update([...$validated, 'updated_at' => now()]);

        if (!$updated) {
            return response()->json(['success' => false, 'message' => 'Department not found'], 404);
        }

        return response()->json(['success' => true, 'data' => DB::table('departments')->find($department)]);
    }

    public function destroyDepartment(Request $request, int $department): JsonResponse
    {
        DB::table('departments')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('id', $department)
            ->delete();

        return response()->json(['success' => true]);
    }

    // --- School calendar & official holidays ---

    public function holidays(Request $request): JsonResponse
    {
        $rows = DB::table('holidays')
            ->where('tenant_id', $request->user()->tenant_id)
            ->orderBy('start_date')
            ->get();

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function storeHoliday(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title_ar' => ['required', 'string', 'max:255'],
            'title_en' => ['required', 'string', 'max:255'],
            'start_date' => ['required', 'date'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
        ]);

        $id = DB::table('holidays')->insertGetId([
            'tenant_id' => $request->user()->tenant_id,
            'school_id' => $this->primarySchoolId($request),
            ...$validated,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => DB::table('holidays')->find($id)], 201);
    }

    public function destroyHoliday(Request $request, int $holiday): JsonResponse
    {
        DB::table('holidays')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('id', $holiday)
            ->delete();

        return response()->json(['success' => true]);
    }
}
