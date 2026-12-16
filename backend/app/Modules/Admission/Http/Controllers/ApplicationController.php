<?php

declare(strict_types=1);

namespace App\Modules\Admission\Http\Controllers;

use App\Modules\Admission\Models\Application;
use App\Modules\Admission\Services\AdmissionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

final class ApplicationController extends Controller
{
    public function __construct(private readonly AdmissionService $service) {}

    public function index(Request $request): JsonResponse
    {
        $query = Application::query()->latest();
        if ($status = $request->query('status')) {
            $query->where('status', $status);
        }

        return response()->json([
            'success' => true,
            'data' => $query->paginate(25),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'campaign_id' => ['required', 'integer'],
            'campus_id' => ['required', 'integer'],
            'grade_level_id' => ['required', 'integer'],
            'student_name_ar' => ['required', 'string', 'max:255'],
            'student_name_en' => ['required', 'string', 'max:255'],
            'dob' => ['required', 'date'],
            'gender' => ['required', 'in:male,female'],
            'nationality' => ['required', 'string', 'max:60'],
            'national_id_or_iqama' => ['nullable', 'string', 'max:20'],
            'guardian_name_ar' => ['required', 'string', 'max:255'],
            'guardian_phone' => ['required', 'string', 'max:20'],
            'guardian_email' => ['nullable', 'email'],
        ]);

        $application = $this->service->submit($validated);

        return response()->json(['success' => true, 'data' => $application], 201);
    }

    public function approve(Application $application): JsonResponse
    {
        $application->update(['status' => 'approved']);
        return response()->json(['success' => true, 'data' => $application]);
    }

    public function enroll(Request $request, Application $application): JsonResponse
    {
        $validated = $request->validate(['section_id' => ['required', 'integer']]);
        $student = $this->service->enroll($application, (int) $validated['section_id']);

        return response()->json(['success' => true, 'data' => $student]);
    }
}
