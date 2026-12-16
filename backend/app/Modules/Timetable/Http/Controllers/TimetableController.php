<?php

declare(strict_types=1);

namespace App\Modules\Timetable\Http\Controllers;

use App\Modules\Timetable\Models\Timetable;
use App\Modules\Timetable\Services\TimetableConflictService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Symfony\Component\HttpFoundation\Response;

final class TimetableController extends Controller
{
    public function __construct(private readonly TimetableConflictService $conflicts) {}

    public function index(Request $request): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => Timetable::query()->with('slots')->paginate(20),
        ]);
    }

    public function validateConflicts(Timetable $timetable): JsonResponse
    {
        $found = $this->conflicts->detectConflicts($timetable);

        return response()->json([
            'success' => true,
            'data' => [
                'has_conflicts' => $found !== [],
                'conflicts' => $found,
            ],
        ]);
    }

    public function publish(Timetable $timetable): JsonResponse
    {
        $result = $this->conflicts->publish($timetable);

        if (!$result['published']) {
            return response()->json([
                'success' => false,
                'message' => __('timetable.unresolved_conflicts'),
                'error_code' => 'TIMETABLE_CONFLICTS',
                'data' => $result['conflicts'],
            ], Response::HTTP_UNPROCESSABLE_ENTITY);
        }

        return response()->json(['success' => true, 'data' => $timetable]);
    }
}
