<?php

declare(strict_types=1);

namespace App\Modules\CampusOps\Http\Controllers;

use App\Modules\LMS\Services\StudentAnalyticsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class CampusOpsController extends Controller
{
    private function primaryCampusId(Request $request): int
    {
        $tenantId = $request->user()->tenant_id;

        return (int) DB::table('campuses')->where('tenant_id', $tenantId)->value('id');
    }

    // M16: Library
    public function books(Request $request): JsonResponse
    {
        $rows = DB::table('books')->where('tenant_id', $request->user()->tenant_id)->paginate(25);
        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function storeBook(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'isbn' => ['nullable', 'string', 'max:30'],
            'title_ar' => ['required', 'string', 'max:255'],
            'title_en' => ['nullable', 'string', 'max:255'],
            'author' => ['required', 'string', 'max:255'],
            'total_copies' => ['required', 'integer', 'min:1'],
        ]);

        $id = DB::table('books')->insertGetId([
            'uuid' => (string) Str::uuid(),
            'tenant_id' => $request->user()->tenant_id,
            'campus_id' => $this->primaryCampusId($request),
            ...$validated,
            'available_copies' => $validated['total_copies'],
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => ['id' => $id]], 201);
    }

    public function libraryLoans(Request $request): JsonResponse
    {
        $rows = DB::table('library_loans')
            ->join('books', 'books.id', '=', 'library_loans.book_id')
            ->join('users', 'users.id', '=', 'library_loans.borrower_user_id')
            ->where('library_loans.tenant_id', $request->user()->tenant_id)
            ->orderByDesc('library_loans.id')
            ->select(
                'library_loans.id',
                'library_loans.book_id',
                'library_loans.borrowed_at',
                'library_loans.due_at',
                'library_loans.returned_at',
                'library_loans.fine_amount',
                'books.title_ar',
                'books.title_en',
                'users.name_ar as borrower_name_ar',
                'users.name_en as borrower_name_en'
            )
            ->paginate(25);

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function borrowBook(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'book_id' => ['required', 'integer'],
            'borrower_user_id' => ['required', 'integer'],
        ]);

        $tenantId = $request->user()->tenant_id;
        $book = DB::table('books')->where('tenant_id', $tenantId)->where('id', $validated['book_id'])->first();

        if (!$book || $book->available_copies < 1) {
            return response()->json(['success' => false, 'message' => 'No copies available'], 422);
        }

        DB::transaction(function () use ($validated, $tenantId, $book): void {
            DB::table('books')->where('id', $book->id)->update(['available_copies' => $book->available_copies - 1]);
            DB::table('library_loans')->insert([
                'tenant_id' => $tenantId,
                'book_id' => $validated['book_id'],
                'borrower_user_id' => $validated['borrower_user_id'],
                'borrowed_at' => now()->toDateString(),
                'due_at' => now()->addDays(14)->toDateString(),
                'created_at' => now(),
                'updated_at' => now(),
            ]);
        });

        return response()->json(['success' => true], 201);
    }

    public function returnLoan(Request $request, int $loan): JsonResponse
    {
        $tenantId = $request->user()->tenant_id;
        $loanRow = DB::table('library_loans')->where('tenant_id', $tenantId)->where('id', $loan)->first();

        if (!$loanRow || $loanRow->returned_at) {
            return response()->json(['success' => false, 'message' => 'Loan not found or already returned'], 404);
        }

        DB::transaction(function () use ($loanRow): void {
            DB::table('library_loans')->where('id', $loanRow->id)->update(['returned_at' => now()->toDateString(), 'updated_at' => now()]);
            DB::table('books')->where('id', $loanRow->book_id)->increment('available_copies');
        });

        return response()->json(['success' => true]);
    }

    // M17: School Health & Clinic (Strictly restricted via health.view / health.manage)
    public function clinicVisits(Request $request): JsonResponse
    {
        $rows = DB::table('clinic_visits')
            ->join('students', 'students.id', '=', 'clinic_visits.student_id')
            ->where('clinic_visits.tenant_id', $request->user()->tenant_id)
            ->orderByDesc('clinic_visits.visited_at')
            ->select(
                'clinic_visits.id',
                'clinic_visits.student_id',
                'clinic_visits.symptoms',
                'clinic_visits.treatment_notes',
                'clinic_visits.visited_at',
                'students.first_name_ar',
                'students.family_name_ar',
                'students.first_name_en',
                'students.family_name_en'
            )
            ->paginate(25);
        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function storeClinicVisit(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'student_id' => ['required', 'integer'],
            'symptoms' => ['required', 'string', 'max:1000'],
            'treatment_notes' => ['nullable', 'string', 'max:1000'],
        ]);

        $id = DB::table('clinic_visits')->insertGetId([
            'uuid' => (string) Str::uuid(),
            'tenant_id' => $request->user()->tenant_id,
            'student_id' => $validated['student_id'],
            'nurse_id' => $request->user()->id,
            'symptoms' => $validated['symptoms'],
            'treatment_notes' => $validated['treatment_notes'] ?? null,
            'visited_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => ['id' => $id]], 201);
    }

    // M18: Behavior & Wellbeing
    public function behaviorRecords(Request $request): JsonResponse
    {
        $rows = DB::table('behavior_records')
            ->where('tenant_id', $request->user()->tenant_id)
            ->orderByDesc('id')
            ->paginate(25);
        return response()->json(['success' => true, 'data' => $rows]);
    }

    // M19: Notifications & Emergency Broadcast
    public function notifications(Request $request): JsonResponse
    {
        $rows = DB::table('notifications_log')
            ->where('tenant_id', $request->user()->tenant_id)
            ->where('recipient_id', $request->user()->id)
            ->orderByDesc('id')
            ->paginate(30);
        return response()->json(['success' => true, 'data' => $rows]);
    }

    // M20: Inventory & Assets
    public function inventory(Request $request): JsonResponse
    {
        $rows = DB::table('inventory_items')
            ->where('tenant_id', $request->user()->tenant_id)
            ->orderBy('name_en')
            ->paginate(25);
        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function storeInventoryItem(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'sku' => ['required', 'string', 'max:60'],
            'name_ar' => ['required', 'string', 'max:255'],
            'name_en' => ['required', 'string', 'max:255'],
            'quantity' => ['required', 'integer', 'min:0'],
            'reorder_level' => ['required', 'integer', 'min:0'],
        ]);

        $id = DB::table('inventory_items')->insertGetId([
            'uuid' => (string) Str::uuid(),
            'tenant_id' => $request->user()->tenant_id,
            'campus_id' => $this->primaryCampusId($request),
            ...$validated,
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => ['id' => $id]], 201);
    }

    public function adjustInventory(Request $request, int $item): JsonResponse
    {
        $validated = $request->validate([
            'delta' => ['required', 'integer'],
        ]);

        $tenantId = $request->user()->tenant_id;
        $row = DB::table('inventory_items')->where('tenant_id', $tenantId)->where('id', $item)->first();
        if (!$row) {
            return response()->json(['success' => false, 'message' => 'Item not found'], 404);
        }

        $newQty = max(0, $row->quantity + $validated['delta']);
        DB::table('inventory_items')->where('id', $item)->update(['quantity' => $newQty, 'updated_at' => now()]);

        return response()->json(['success' => true, 'data' => ['quantity' => $newQty]]);
    }

    // M21: Visitors Check-In / Check-Out
    public function visitors(Request $request): JsonResponse
    {
        $rows = DB::table('visitor_logs')
            ->where('tenant_id', $request->user()->tenant_id)
            ->orderByDesc('checked_in_at')
            ->paginate(25);
        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function checkInVisitor(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'campus_id' => ['required', 'integer'],
            'visitor_name' => ['required', 'string', 'max:255'],
            'national_id' => ['nullable', 'string', 'max:20'],
            'purpose' => ['required', 'string', 'max:255'],
        ]);

        $id = DB::table('visitor_logs')->insertGetId([
            'uuid' => (string) Str::uuid(),
            'tenant_id' => $request->user()->tenant_id,
            ...$validated,
            'checked_in_at' => now(),
            'created_at' => now(),
            'updated_at' => now(),
        ]);

        return response()->json(['success' => true, 'data' => ['id' => $id]], 201);
    }

    // M24: Analytics Overview (real DB counts, zero fake numbers)
    public function dashboardSummary(Request $request): JsonResponse
    {
        $tenantId = $request->user()->tenant_id;
        $today = now()->toDateString();

        $activeStudents = DB::table('students')->where('tenant_id', $tenantId)->where('status', 'active')->count();
        $todayPresent = DB::table('student_attendances')->where('tenant_id', $tenantId)->where('attendance_date', $today)->where('status', 'present')->count();
        $todayTotal = DB::table('student_attendances')->where('tenant_id', $tenantId)->where('attendance_date', $today)->count();
        $collectedSar = (float) DB::table('payments')->where('tenant_id', $tenantId)->where('status', 'succeeded')->sum('amount');
        $pendingApprovals = DB::table('absence_requests')->where('tenant_id', $tenantId)->where('status', 'pending')->count()
            + DB::table('leave_requests')->where('tenant_id', $tenantId)->where('status', 'pending')->count();

        return response()->json([
            'success' => true,
            'data' => [
                'active_students' => $activeStudents,
                'attendance_rate' => $todayTotal > 0 ? round(($todayPresent / $todayTotal) * 100, 1) : null,
                'collected_sar' => $collectedSar,
                'pending_approvals' => $pendingApprovals,
            ],
        ]);
    }

    // M25: Persona Dashboards (Teacher / Student / Parent) — real DB counts, zero fake numbers
    public function teacherDashboard(Request $request): JsonResponse
    {
        $tenantId = $request->user()->tenant_id;
        $teacherId = $request->user()->id;
        $today = now();

        $todaysPeriods = DB::table('timetable_slots')
            ->join('timetables', 'timetables.id', '=', 'timetable_slots.timetable_id')
            ->join('subjects', 'subjects.id', '=', 'timetable_slots.subject_id')
            ->join('sections', 'sections.id', '=', 'timetable_slots.section_id')
            ->where('timetable_slots.tenant_id', $tenantId)
            ->where('timetable_slots.teacher_id', $teacherId)
            ->where('timetables.status', 'published')
            ->where('timetable_slots.day_of_week', $today->dayOfWeek)
            ->orderBy('timetable_slots.period_number')
            ->get([
                'timetable_slots.period_number',
                'timetable_slots.start_time',
                'timetable_slots.end_time',
                'subjects.name_ar as subject_name_ar',
                'subjects.name_en as subject_name_en',
                'sections.name_ar as section_name_ar',
                'sections.name_en as section_name_en',
            ]);

        $pendingSubmissions = DB::table('submissions')
            ->join('assignments', 'assignments.id', '=', 'submissions.assignment_id')
            ->join('courses', 'courses.id', '=', 'assignments.course_id')
            ->where('courses.tenant_id', $tenantId)
            ->where('courses.teacher_id', $teacherId)
            ->whereNull('submissions.score')
            ->count();

        $myCourses = DB::table('courses')
            ->where('tenant_id', $tenantId)
            ->where('teacher_id', $teacherId)
            ->count();

        $publishedLessons = DB::table('lessons')
            ->join('courses', 'courses.id', '=', 'lessons.course_id')
            ->where('lessons.tenant_id', $tenantId)
            ->where('courses.teacher_id', $teacherId)
            ->count();

        return response()->json([
            'success' => true,
            'data' => [
                'todays_periods' => $todaysPeriods,
                'pending_submissions' => $pendingSubmissions,
                'my_courses' => $myCourses,
                'published_lessons' => $publishedLessons,
            ],
        ]);
    }

    public function studentDashboard(Request $request): JsonResponse
    {
        $tenantId = $request->user()->tenant_id;
        $userId = $request->user()->id;

        $student = DB::table('students')->where('tenant_id', $tenantId)->where('user_id', $userId)->first();
        if ($student === null) {
            return response()->json(['success' => true, 'data' => ['linked' => false]]);
        }

        $enrollment = DB::table('enrollments')
            ->where('tenant_id', $tenantId)
            ->where('student_id', $student->id)
            ->where('status', 'active')
            ->latest('enrolled_at')
            ->first();
        $sectionId = $enrollment->section_id ?? null;

        $myCourses = $sectionId === null ? 0 : DB::table('courses')
            ->where('tenant_id', $tenantId)
            ->where('section_id', $sectionId)
            ->where('is_published', true)
            ->count();

        $upcomingAssignments = $sectionId === null ? [] : DB::table('assignments')
            ->join('courses', 'courses.id', '=', 'assignments.course_id')
            ->where('assignments.tenant_id', $tenantId)
            ->where('courses.section_id', $sectionId)
            ->where('assignments.due_at', '>=', now())
            ->orderBy('assignments.due_at')
            ->limit(5)
            ->get([
                'assignments.uuid',
                'assignments.title_ar',
                'assignments.title_en',
                'assignments.due_at',
                'assignments.max_score',
            ]);

        $recentGrades = DB::table('grade_entries')
            ->join('exam_subjects', 'exam_subjects.id', '=', 'grade_entries.exam_subject_id')
            ->join('subjects', 'subjects.id', '=', 'exam_subjects.subject_id')
            ->where('grade_entries.tenant_id', $tenantId)
            ->where('grade_entries.student_id', $student->id)
            ->where('grade_entries.status', 'published')
            ->orderByDesc('grade_entries.updated_at')
            ->limit(5)
            ->get([
                'grade_entries.score',
                'exam_subjects.max_score',
                'subjects.name_ar as subject_name_ar',
                'subjects.name_en as subject_name_en',
                'grade_entries.updated_at',
            ]);

        return response()->json([
            'success' => true,
            'data' => [
                'linked' => true,
                'my_courses' => $myCourses,
                'upcoming_assignments' => $upcomingAssignments,
                'recent_grades' => $recentGrades,
            ],
        ]);
    }

    public function parentDashboard(Request $request): JsonResponse
    {
        $tenantId = $request->user()->tenant_id;
        $userId = $request->user()->id;

        $guardian = DB::table('guardians')->where('tenant_id', $tenantId)->where('user_id', $userId)->first();
        if ($guardian === null) {
            return response()->json(['success' => true, 'data' => ['linked' => false]]);
        }

        $childrenIds = DB::table('student_guardians')
            ->where('tenant_id', $tenantId)
            ->where('guardian_id', $guardian->id)
            ->pluck('student_id');

        if ($childrenIds->isEmpty()) {
            return response()->json(['success' => true, 'data' => ['linked' => true, 'children' => []]]);
        }

        $children = DB::table('students')
            ->where('tenant_id', $tenantId)
            ->whereIn('id', $childrenIds)
            ->get(['id', 'uuid', 'first_name_ar', 'family_name_ar', 'first_name_en', 'family_name_en']);

        $todaysAttendance = DB::table('student_attendances')
            ->where('tenant_id', $tenantId)
            ->whereIn('student_id', $childrenIds)
            ->where('attendance_date', now()->toDateString())
            ->get(['student_id', 'status'])
            ->keyBy('student_id');

        $feeBalance = (float) DB::table('invoices')
            ->where('tenant_id', $tenantId)
            ->whereIn('student_id', $childrenIds)
            ->whereNotIn('status', ['paid', 'cancelled', 'draft'])
            ->selectRaw('COALESCE(SUM(total_amount - paid_amount), 0) as balance')
            ->value('balance');

        $recentGrades = DB::table('grade_entries')
            ->join('exam_subjects', 'exam_subjects.id', '=', 'grade_entries.exam_subject_id')
            ->join('subjects', 'subjects.id', '=', 'exam_subjects.subject_id')
            ->where('grade_entries.tenant_id', $tenantId)
            ->whereIn('grade_entries.student_id', $childrenIds)
            ->where('grade_entries.status', 'published')
            ->orderByDesc('grade_entries.updated_at')
            ->limit(5)
            ->get([
                'grade_entries.student_id',
                'grade_entries.score',
                'exam_subjects.max_score',
                'subjects.name_ar as subject_name_ar',
                'subjects.name_en as subject_name_en',
                'grade_entries.updated_at',
            ]);

        return response()->json([
            'success' => true,
            'data' => [
                'linked' => true,
                'children' => $children->map(fn ($child) => [
                    'id' => $child->id,
                    'uuid' => $child->uuid,
                    'first_name_ar' => $child->first_name_ar,
                    'family_name_ar' => $child->family_name_ar,
                    'first_name_en' => $child->first_name_en,
                    'family_name_en' => $child->family_name_en,
                    'attendance_today' => $todaysAttendance->get($child->id)->status ?? null,
                ]),
                'fee_balance_sar' => $feeBalance,
                'recent_grades' => $recentGrades,
            ],
        ]);
    }

    public function parentAnalytics(Request $request, StudentAnalyticsService $analytics): JsonResponse
    {
        $tenantId = $request->user()->tenant_id;
        $userId = $request->user()->id;

        $validated = $request->validate(['student_id' => ['required', 'integer']]);

        $guardian = DB::table('guardians')->where('tenant_id', $tenantId)->where('user_id', $userId)->first();
        if ($guardian === null) {
            return response()->json(['success' => true, 'data' => ['linked' => false]]);
        }

        $isMyChild = DB::table('student_guardians')
            ->where('tenant_id', $tenantId)
            ->where('guardian_id', $guardian->id)
            ->where('student_id', $validated['student_id'])
            ->exists();

        if (!$isMyChild) {
            return response()->json([
                'success' => false,
                'message' => 'This student is not linked to your account.',
                'error_code' => 'NOT_YOUR_CHILD',
            ], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $analytics->build($tenantId, (int) $validated['student_id']),
        ]);
    }
}
