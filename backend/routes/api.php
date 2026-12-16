<?php

declare(strict_types=1);

use App\Core\Middleware\CheckPermission;
use App\Core\Middleware\ResolveTenantContext;
use App\Modules\Academic\Http\Controllers\AcademicController;
use App\Modules\Admission\Http\Controllers\ApplicationController;
use App\Modules\Attendance\Http\Controllers\AttendanceController;
use App\Modules\Auth\Http\Controllers\AuthController;
use App\Modules\CampusOps\Http\Controllers\CampusOpsController;
use App\Modules\Exam\Http\Controllers\ExamController;
use App\Modules\Exam\Http\Controllers\QuizController;
use App\Modules\Finance\Http\Controllers\FinanceController;
use App\Modules\HR\Http\Controllers\PayrollController;
use App\Modules\Integration\Http\Controllers\IntegrationController;
use App\Modules\LMS\Http\Controllers\LmsController;
use App\Modules\School\Http\Controllers\SchoolSettingsController;
use App\Modules\Student\Http\Controllers\StudentController;
use App\Modules\Tenant\Http\Controllers\SuperAdminController;
use App\Modules\Timetable\Http\Controllers\TimetableController;
use App\Modules\Transport\Http\Controllers\TransportController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    // Public Auth Endpoints (rate-limited)
    Route::prefix('auth')->middleware('throttle:10,1')->group(function (): void {
        Route::post('/login', [AuthController::class, 'login']);
    });

    // Public Online Admissions Portal
    Route::prefix('public/admissions')->middleware('throttle:20,1')->group(function (): void {
        Route::post('/applications', [ApplicationController::class, 'store']);
    });

    // Public Credential Verification (no auth — anyone with a code can verify a credential)
    Route::prefix('public/credentials')->middleware('throttle:30,1')->group(function (): void {
        Route::get('/verify/{verificationCode}', [LmsController::class, 'verifyCredential']);
    });

    // Authenticated Tenant-Scoped Endpoints
    Route::middleware(['auth:sanctum', ResolveTenantContext::class, 'throttle:120,1'])->group(function (): void {
        Route::prefix('auth')->group(function (): void {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);
        });

        // Analytics Dashboard Summary
        Route::get('/analytics/summary', [CampusOpsController::class, 'dashboardSummary'])
            ->middleware(CheckPermission::class . ':analytics.view');

        // Persona Dashboards
        Route::get('/dashboards/teacher', [CampusOpsController::class, 'teacherDashboard'])
            ->middleware(CheckPermission::class . ':lms.manage');
        Route::get('/dashboards/student', [CampusOpsController::class, 'studentDashboard'])
            ->middleware(CheckPermission::class . ':lms.submit');
        Route::get('/dashboards/parent', [CampusOpsController::class, 'parentDashboard'])
            ->middleware(CheckPermission::class . ':attendance.absence_request');
        Route::get('/dashboards/parent/analytics', [CampusOpsController::class, 'parentAnalytics'])
            ->middleware(CheckPermission::class . ':attendance.absence_request');

        // Academics
        Route::prefix('academics')->group(function (): void {
            Route::get('/years', [AcademicController::class, 'years'])->middleware(CheckPermission::class . ':academic.view');
            Route::post('/years', [AcademicController::class, 'storeYear'])->middleware(CheckPermission::class . ':academic.manage');
            Route::get('/grade-levels', [AcademicController::class, 'gradeLevels'])->middleware(CheckPermission::class . ':academic.view');
            Route::get('/sections', [AcademicController::class, 'sections'])->middleware(CheckPermission::class . ':academic.view');
            Route::get('/subjects', [AcademicController::class, 'subjects'])->middleware(CheckPermission::class . ':academic.view');
        });

        // Admissions
        Route::prefix('admissions')->group(function (): void {
            Route::get('/applications', [ApplicationController::class, 'index'])->middleware(CheckPermission::class . ':admission.view');
            Route::post('/applications', [ApplicationController::class, 'store'])->middleware(CheckPermission::class . ':admission.create');
            Route::post('/applications/{application}/approve', [ApplicationController::class, 'approve'])->middleware(CheckPermission::class . ':admission.approve');
            Route::post('/applications/{application}/enroll', [ApplicationController::class, 'enroll'])->middleware(CheckPermission::class . ':admission.manage');
        });

        // Student Information System (SIS)
        Route::prefix('students')->group(function (): void {
            Route::get('/', [StudentController::class, 'index'])->middleware(CheckPermission::class . ':student.view');
            Route::get('/{student}', [StudentController::class, 'show'])->middleware(CheckPermission::class . ':student.view');
        });

        // Timetables
        Route::prefix('timetables')->group(function (): void {
            Route::get('/', [TimetableController::class, 'index'])->middleware(CheckPermission::class . ':timetable.view');
            Route::post('/{timetable}/validate-conflicts', [TimetableController::class, 'validateConflicts'])->middleware(CheckPermission::class . ':timetable.edit');
            Route::post('/{timetable}/publish', [TimetableController::class, 'publish'])->middleware(CheckPermission::class . ':timetable.publish');
        });

        // Attendance
        Route::prefix('attendance')->group(function (): void {
            Route::get('/students', [AttendanceController::class, 'index'])->middleware(CheckPermission::class . ':attendance.view');
            Route::post('/students/bulk', [AttendanceController::class, 'bulkStore'])->middleware(CheckPermission::class . ':attendance.create');
            Route::post('/absence-requests', [AttendanceController::class, 'submitAbsenceRequest'])->middleware(CheckPermission::class . ':attendance.absence_request');
            Route::post('/absence-requests/{uuid}/decide', [AttendanceController::class, 'decideAbsenceRequest'])->middleware(CheckPermission::class . ':attendance.approve');
        });

        // Exams & Grading
        Route::prefix('exams')->group(function (): void {
            Route::get('/', [ExamController::class, 'index'])->middleware(CheckPermission::class . ':exam.view');
            Route::post('/subjects/{examSubjectId}/grades/bulk', [ExamController::class, 'bulkGrades'])->middleware(CheckPermission::class . ':grade.create');
            Route::post('/{examId}/publish-lock', [ExamController::class, 'publishAndLock'])->middleware(CheckPermission::class . ':grade.approve');
            Route::get('/amendments', [ExamController::class, 'amendments'])->middleware(CheckPermission::class . ':grade.approve');
            Route::post('/grade-entries/{gradeEntryId}/amendments', [ExamController::class, 'requestAmendment'])->middleware(CheckPermission::class . ':grade.create');
            Route::post('/amendments/{amendmentUuid}/approve', [ExamController::class, 'approveAmendment'])->middleware(CheckPermission::class . ':grade.approve');
            Route::post('/amendments/{amendmentUuid}/reject', [ExamController::class, 'rejectAmendment'])->middleware(CheckPermission::class . ':grade.approve');

            // Quizzes (question banks)
            Route::get('/question-banks', [QuizController::class, 'questionBanks'])->middleware(CheckPermission::class . ':exam.view');
            Route::post('/question-banks/{bankUuid}/attempts', [QuizController::class, 'startAttempt'])->middleware(CheckPermission::class . ':lms.submit');
            Route::get('/attempts/{attemptUuid}', [QuizController::class, 'attempt'])->middleware(CheckPermission::class . ':exam.view');
            Route::post('/attempts/{attemptUuid}/submit', [QuizController::class, 'submitAttempt'])->middleware(CheckPermission::class . ':lms.submit');
            Route::patch('/answers/{answerId}/grade', [QuizController::class, 'gradeAnswer'])->middleware(CheckPermission::class . ':grade.create');
        });

        // LMS
        Route::prefix('lms')->group(function (): void {
            Route::get('/courses', [LmsController::class, 'courses'])->middleware(CheckPermission::class . ':lms.view');
            Route::get('/courses/{courseUuid}/lessons', [LmsController::class, 'lessons'])->middleware(CheckPermission::class . ':lms.view');
            Route::get('/courses/{courseUuid}/progress', [LmsController::class, 'courseProgress'])->middleware(CheckPermission::class . ':lms.view');
            Route::post('/courses/{courseUuid}/lessons/{lessonUuid}/complete', [LmsController::class, 'markLessonComplete'])->middleware(CheckPermission::class . ':lms.submit');
            Route::get('/assignments', [LmsController::class, 'assignments'])->middleware(CheckPermission::class . ':lms.view');
            Route::get('/assignments/{assignmentUuid}/submissions', [LmsController::class, 'submissions'])->middleware(CheckPermission::class . ':lms.manage');
            Route::post('/assignments/{assignmentUuid}/submit', [LmsController::class, 'submitAssignment'])->middleware(CheckPermission::class . ':lms.submit');
            Route::patch('/assignments/{assignmentUuid}/submissions/{submissionUuid}', [LmsController::class, 'gradeSubmission'])->middleware(CheckPermission::class . ':lms.manage');
            Route::post('/assignments/{assignmentUuid}/submissions/{submissionUuid}/suggest-grade', [LmsController::class, 'suggestGrade'])->middleware(CheckPermission::class . ':lms.manage');
            Route::post('/courses/{courseUuid}/credentials', [LmsController::class, 'issueCredential'])->middleware(CheckPermission::class . ':lms.manage');
            Route::get('/my-credentials', [LmsController::class, 'myCredentials'])->middleware(CheckPermission::class . ':lms.submit');
            Route::get('/my-analytics', [LmsController::class, 'myAnalytics'])->middleware(CheckPermission::class . ':lms.submit');
        });

        // School Settings: profile, facilities, departments, calendar
        Route::prefix('settings/school')->group(function (): void {
            Route::get('/profile', [SchoolSettingsController::class, 'showProfile'])->middleware(CheckPermission::class . ':school.view');
            Route::put('/profile', [SchoolSettingsController::class, 'updateProfile'])->middleware(CheckPermission::class . ':school.configure');

            Route::get('/campuses', [SchoolSettingsController::class, 'campuses'])->middleware(CheckPermission::class . ':school.view');
            Route::post('/campuses', [SchoolSettingsController::class, 'storeCampus'])->middleware(CheckPermission::class . ':school.configure');
            Route::put('/campuses/{campus}', [SchoolSettingsController::class, 'updateCampus'])->middleware(CheckPermission::class . ':school.configure');
            Route::delete('/campuses/{campus}', [SchoolSettingsController::class, 'destroyCampus'])->middleware(CheckPermission::class . ':school.configure');

            Route::get('/buildings', [SchoolSettingsController::class, 'buildings'])->middleware(CheckPermission::class . ':school.view');
            Route::post('/buildings', [SchoolSettingsController::class, 'storeBuilding'])->middleware(CheckPermission::class . ':school.configure');
            Route::delete('/buildings/{building}', [SchoolSettingsController::class, 'destroyBuilding'])->middleware(CheckPermission::class . ':school.configure');

            Route::get('/rooms', [SchoolSettingsController::class, 'rooms'])->middleware(CheckPermission::class . ':school.view');
            Route::post('/rooms', [SchoolSettingsController::class, 'storeRoom'])->middleware(CheckPermission::class . ':school.configure');
            Route::delete('/rooms/{room}', [SchoolSettingsController::class, 'destroyRoom'])->middleware(CheckPermission::class . ':school.configure');

            Route::get('/departments', [SchoolSettingsController::class, 'departments'])->middleware(CheckPermission::class . ':school.view');
            Route::post('/departments', [SchoolSettingsController::class, 'storeDepartment'])->middleware(CheckPermission::class . ':school.configure');
            Route::put('/departments/{department}', [SchoolSettingsController::class, 'updateDepartment'])->middleware(CheckPermission::class . ':school.configure');
            Route::delete('/departments/{department}', [SchoolSettingsController::class, 'destroyDepartment'])->middleware(CheckPermission::class . ':school.configure');

            Route::get('/holidays', [SchoolSettingsController::class, 'holidays'])->middleware(CheckPermission::class . ':school.view');
            Route::post('/holidays', [SchoolSettingsController::class, 'storeHoliday'])->middleware(CheckPermission::class . ':school.configure');
            Route::delete('/holidays/{holiday}', [SchoolSettingsController::class, 'destroyHoliday'])->middleware(CheckPermission::class . ':school.configure');
        });

        // Finance & HR Payroll
        Route::prefix('finance')->group(function (): void {
            Route::get('/invoices', [FinanceController::class, 'invoices'])->middleware(CheckPermission::class . ':finance.view');
            Route::post('/invoices/{invoiceUuid}/payments', [FinanceController::class, 'recordPayment'])->middleware(CheckPermission::class . ':finance.create');
        });

        Route::prefix('hr')->group(function (): void {
            Route::get('/employees', [PayrollController::class, 'employees'])->middleware(CheckPermission::class . ':hr.view');
            Route::post('/employees', [PayrollController::class, 'storeEmployee'])->middleware(CheckPermission::class . ':hr.manage');
            Route::get('/leave-requests', [PayrollController::class, 'leaveRequests'])->middleware(CheckPermission::class . ':hr.view');
            Route::post('/leave-requests', [PayrollController::class, 'storeLeaveRequest'])->middleware(CheckPermission::class . ':hr.manage');
            Route::post('/leave-requests/{leaveRequest}/decide', [PayrollController::class, 'decideLeaveRequest'])->middleware(CheckPermission::class . ':hr.manage');
            Route::get('/payroll-runs', [PayrollController::class, 'runs'])->middleware(CheckPermission::class . ':payroll.view');
            Route::post('/payroll-runs/generate', [PayrollController::class, 'generateRun'])->middleware(CheckPermission::class . ':payroll.manage');
        });

        // Transport
        Route::prefix('transport')->group(function (): void {
            Route::get('/buses', [TransportController::class, 'buses'])->middleware(CheckPermission::class . ':transport.view');
            Route::post('/trips/{tripUuid}/confirm', [TransportController::class, 'confirmBoarding'])->middleware(CheckPermission::class . ':transport.confirm');
        });

        // Library, Health, Behavior, Notifications, Inventory, Visitors
        Route::get('/library/books', [CampusOpsController::class, 'books'])->middleware(CheckPermission::class . ':library.view');
        Route::post('/library/books', [CampusOpsController::class, 'storeBook'])->middleware(CheckPermission::class . ':library.manage');
        Route::get('/library/loans', [CampusOpsController::class, 'libraryLoans'])->middleware(CheckPermission::class . ':library.view');
        Route::post('/library/loans', [CampusOpsController::class, 'borrowBook'])->middleware(CheckPermission::class . ':library.manage');
        Route::post('/library/loans/{loan}/return', [CampusOpsController::class, 'returnLoan'])->middleware(CheckPermission::class . ':library.manage');
        Route::get('/health/visits', [CampusOpsController::class, 'clinicVisits'])->middleware(CheckPermission::class . ':health.view');
        Route::post('/health/visits', [CampusOpsController::class, 'storeClinicVisit'])->middleware(CheckPermission::class . ':health.manage');
        Route::get('/behavior/records', [CampusOpsController::class, 'behaviorRecords'])->middleware(CheckPermission::class . ':behavior.view');
        Route::get('/notifications', [CampusOpsController::class, 'notifications'])->middleware(CheckPermission::class . ':communication.view');
        Route::get('/inventory/items', [CampusOpsController::class, 'inventory'])->middleware(CheckPermission::class . ':inventory.view');
        Route::post('/inventory/items', [CampusOpsController::class, 'storeInventoryItem'])->middleware(CheckPermission::class . ':inventory.manage');
        Route::post('/inventory/items/{item}/adjust', [CampusOpsController::class, 'adjustInventory'])->middleware(CheckPermission::class . ':inventory.manage');
        Route::get('/visitors', [CampusOpsController::class, 'visitors'])->middleware(CheckPermission::class . ':visitor.view');
        Route::post('/visitors/check-in', [CampusOpsController::class, 'checkInVisitor'])->middleware(CheckPermission::class . ':visitor.manage');

        // Integrations & Super Admin
        Route::prefix('integrations')->group(function (): void {
            Route::get('/', [IntegrationController::class, 'index'])->middleware(CheckPermission::class . ':integration.view');
            Route::get('/logs', [IntegrationController::class, 'logs'])->middleware(CheckPermission::class . ':integration.view');
        });

        // AI Task Approval Gate
        Route::prefix('ai-tasks')->group(function (): void {
            Route::get('/', [IntegrationController::class, 'aiTasks'])->middleware(CheckPermission::class . ':ai.review');
            Route::post('/{taskUuid}/approve', [IntegrationController::class, 'approveAiTask'])->middleware(CheckPermission::class . ':ai.review');
            Route::post('/{taskUuid}/reject', [IntegrationController::class, 'rejectAiTask'])->middleware(CheckPermission::class . ':ai.review');
        });

        Route::prefix('super-admin')->group(function (): void {
            Route::get('/tenants', [SuperAdminController::class, 'tenants'])->middleware(CheckPermission::class . ':platform.manage');
            Route::patch('/tenants/{uuid}/status', [SuperAdminController::class, 'updateStatus'])->middleware(CheckPermission::class . ':platform.manage');
        });
    });
});
