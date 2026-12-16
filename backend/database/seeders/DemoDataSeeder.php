<?php

declare(strict_types=1);

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

/**
 * Realistic, click-through-ready demo data for manual testing of every built feature:
 * dashboards (admin/teacher/student/parent), LMS progress, quizzes, grading, attendance,
 * finance, AI-review gate, and verifiable credentials. Safe to re-run: skips if the demo
 * tenant already exists.
 */
class DemoDataSeeder extends Seeder
{
    use WithoutModelEvents;

    private const PASSWORD = 'Passw0rd!';

    public function run(): void
    {
        if (DB::table('tenants')->where('slug', 'demo-school')->exists()) {
            $this->command?->info('Demo tenant already exists — skipping DemoDataSeeder.');

            return;
        }

        $now = now();

        $tenantId = DB::table('tenants')->insertGetId([
            'uuid' => (string) Str::uuid(),
            'name_ar' => 'مدارس النور الأهلية',
            'name_en' => 'Al Noor National Schools',
            'slug' => 'demo-school',
            'status' => 'active',
            'default_locale' => 'ar',
            'timezone' => 'Asia/Riyadh',
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $schoolId = DB::table('schools')->insertGetId([
            'uuid' => (string) Str::uuid(),
            'tenant_id' => $tenantId,
            'name_ar' => 'مدارس النور الأهلية',
            'name_en' => 'Al Noor National Schools',
            'curriculum_type' => 'national',
            'default_calendar' => 'hijri',
            'currency' => 'SAR',
            'is_active' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $campusId = DB::table('campuses')->insertGetId([
            'uuid' => (string) Str::uuid(),
            'tenant_id' => $tenantId,
            'school_id' => $schoolId,
            'name_ar' => 'الفرع الرئيسي',
            'name_en' => 'Main Campus',
            'gender_type' => 'mixed_kg',
            'city' => 'Riyadh',
            'is_active' => true,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $academicYearId = DB::table('academic_years')->insertGetId([
            'uuid' => (string) Str::uuid(),
            'tenant_id' => $tenantId,
            'school_id' => $schoolId,
            'name_ar' => 'العام الدراسي 1447هـ',
            'name_en' => '2026-2027',
            'start_date' => now()->subMonths(3)->toDateString(),
            'end_date' => now()->addMonths(6)->toDateString(),
            'status' => 'active',
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $termId = DB::table('terms')->insertGetId([
            'tenant_id' => $tenantId,
            'academic_year_id' => $academicYearId,
            'name_ar' => 'الفصل الدراسي الأول',
            'name_en' => 'Term 1',
            'term_order' => 1,
            'start_date' => now()->subMonths(3)->toDateString(),
            'end_date' => now()->addMonths(1)->toDateString(),
            'weight_percent' => 50,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $gradeLevelId = DB::table('grade_levels')->insertGetId([
            'tenant_id' => $tenantId,
            'school_id' => $schoolId,
            'stage' => 'primary',
            'track' => 'none',
            'name_ar' => 'الصف السادس',
            'name_en' => 'Grade 6',
            'sort_order' => 6,
            'capacity' => 30,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $sectionId = DB::table('sections')->insertGetId([
            'uuid' => (string) Str::uuid(),
            'tenant_id' => $tenantId,
            'campus_id' => $campusId,
            'academic_year_id' => $academicYearId,
            'grade_level_id' => $gradeLevelId,
            'name_ar' => 'السادس أ',
            'name_en' => '6A',
            'capacity' => 30,
            'created_at' => $now,
            'updated_at' => $now,
        ]);

        $mathSubjectId = DB::table('subjects')->insertGetId([
            'tenant_id' => $tenantId, 'school_id' => $schoolId, 'code' => 'MATH6',
            'name_ar' => 'الرياضيات', 'name_en' => 'Mathematics', 'credit_hours' => 4,
            'created_at' => $now, 'updated_at' => $now,
        ]);
        $scienceSubjectId = DB::table('subjects')->insertGetId([
            'tenant_id' => $tenantId, 'school_id' => $schoolId, 'code' => 'SCI6',
            'name_ar' => 'العلوم', 'name_en' => 'Science', 'credit_hours' => 3,
            'created_at' => $now, 'updated_at' => $now,
        ]);

        $roleIds = DB::table('roles')->pluck('id', 'code');

        // --- Users -----------------------------------------------------------------
        $adminId = $this->makeUser($tenantId, 'admin.demo@sms.test', 'مسؤول المدرسة', 'School Admin', $now);
        $this->assignRole($tenantId, $adminId, $roleIds['R03_SCHOOL_ADMIN']);

        $teacherMathId = $this->makeUser($tenantId, 'teacher.demo@sms.test', 'أ. خالد الراشد', 'Mr. Khalid Al-Rashid', $now);
        $this->assignRole($tenantId, $teacherMathId, $roleIds['R09_TEACHER']);

        $teacherSciId = $this->makeUser($tenantId, 'teacher2.demo@sms.test', 'أ. منى العتيبي', 'Ms. Mona Al-Otaibi', $now);
        $this->assignRole($tenantId, $teacherSciId, $roleIds['R09_TEACHER']);

        DB::table('sections')->where('id', $sectionId)->update(['homeroom_teacher_id' => $teacherMathId]);

        $parent1Id = $this->makeUser($tenantId, 'parent.demo@sms.test', 'عبدالله السالم', 'Abdullah Al-Salem', $now);
        $this->assignRole($tenantId, $parent1Id, $roleIds['R15_PARENT']);
        $guardian1Id = DB::table('guardians')->insertGetId([
            'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'user_id' => $parent1Id,
            'name_ar' => 'عبدالله السالم', 'name_en' => 'Abdullah Al-Salem', 'phone' => '+966500000001',
            'email' => 'parent.demo@sms.test', 'created_at' => $now, 'updated_at' => $now,
        ]);

        $parent2Id = $this->makeUser($tenantId, 'parent2.demo@sms.test', 'نورة القحطاني', 'Noura Al-Qahtani', $now);
        $this->assignRole($tenantId, $parent2Id, $roleIds['R15_PARENT']);
        $guardian2Id = DB::table('guardians')->insertGetId([
            'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'user_id' => $parent2Id,
            'name_ar' => 'نورة القحطاني', 'name_en' => 'Noura Al-Qahtani', 'phone' => '+966500000002',
            'email' => 'parent2.demo@sms.test', 'created_at' => $now, 'updated_at' => $now,
        ]);

        // --- Students ----------------------------------------------------------------
        $studentDefs = [
            ['email' => 'student.demo@sms.test', 'num' => 'S-10001', 'ar' => ['سارة', 'العلي'], 'en' => ['Sarah', 'Al-Ali'], 'gender' => 'female'],
            ['email' => 'student2.demo@sms.test', 'num' => 'S-10002', 'ar' => ['فهد', 'القحطاني'], 'en' => ['Fahad', 'Al-Qahtani'], 'gender' => 'male'],
            ['email' => 'student3.demo@sms.test', 'num' => 'S-10003', 'ar' => ['ريم', 'القحطاني'], 'en' => ['Reem', 'Al-Qahtani'], 'gender' => 'female'],
            ['email' => 'student4.demo@sms.test', 'num' => 'S-10004', 'ar' => ['ماجد', 'الحربي'], 'en' => ['Majed', 'Al-Harbi'], 'gender' => 'male'],
            ['email' => 'student5.demo@sms.test', 'num' => 'S-10005', 'ar' => ['لينا', 'الزهراني'], 'en' => ['Lina', 'Al-Zahrani'], 'gender' => 'female'],
        ];

        $studentIds = [];
        $studentUserIds = [];
        foreach ($studentDefs as $i => $def) {
            $userId = $this->makeUser($tenantId, $def['email'], $def['ar'][0] . ' ' . $def['ar'][1], $def['en'][0] . ' ' . $def['en'][1], $now);
            $this->assignRole($tenantId, $userId, $roleIds['R16_STUDENT']);
            $studentUserIds[$i] = $userId;

            $studentId = DB::table('students')->insertGetId([
                'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'user_id' => $userId,
                'student_number' => $def['num'],
                'first_name_ar' => $def['ar'][0], 'family_name_ar' => $def['ar'][1],
                'first_name_en' => $def['en'][0], 'family_name_en' => $def['en'][1],
                'dob' => now()->subYears(12)->subDays($i * 30)->toDateString(),
                'gender' => $def['gender'], 'status' => 'active',
                'created_at' => $now, 'updated_at' => $now,
            ]);
            $studentIds[$i] = $studentId;

            DB::table('enrollments')->insert([
                'tenant_id' => $tenantId, 'student_id' => $studentId, 'campus_id' => $campusId,
                'academic_year_id' => $academicYearId, 'grade_level_id' => $gradeLevelId, 'section_id' => $sectionId,
                'status' => 'active', 'enrolled_at' => $now, 'created_at' => $now, 'updated_at' => $now,
            ]);
        }
        [$student1, $student2, $student3, $student4, $student5] = $studentIds;

        DB::table('student_guardians')->insert([
            ['tenant_id' => $tenantId, 'student_id' => $student1, 'guardian_id' => $guardian1Id, 'relationship' => 'father', 'is_primary' => true, 'is_financial_responsible' => true, 'can_pickup' => true],
            ['tenant_id' => $tenantId, 'student_id' => $student2, 'guardian_id' => $guardian2Id, 'relationship' => 'mother', 'is_primary' => true, 'is_financial_responsible' => true, 'can_pickup' => true],
            ['tenant_id' => $tenantId, 'student_id' => $student3, 'guardian_id' => $guardian2Id, 'relationship' => 'mother', 'is_primary' => true, 'is_financial_responsible' => true, 'can_pickup' => true],
        ]);

        // --- Courses & lessons (LMS) ---------------------------------------------------
        $mathCourseUuid = (string) Str::uuid();
        $mathCourseId = DB::table('courses')->insertGetId([
            'uuid' => $mathCourseUuid, 'tenant_id' => $tenantId, 'subject_id' => $mathSubjectId,
            'section_id' => $sectionId, 'teacher_id' => $teacherMathId,
            'title_ar' => 'أساسيات الجبر', 'title_en' => 'Algebra Fundamentals',
            'is_published' => true, 'created_at' => $now, 'updated_at' => $now,
        ]);
        $sciCourseUuid = (string) Str::uuid();
        $sciCourseId = DB::table('courses')->insertGetId([
            'uuid' => $sciCourseUuid, 'tenant_id' => $tenantId, 'subject_id' => $scienceSubjectId,
            'section_id' => $sectionId, 'teacher_id' => $teacherSciId,
            'title_ar' => 'مقدمة في علوم الأرض', 'title_en' => 'Introduction to Earth Science',
            'is_published' => true, 'created_at' => $now, 'updated_at' => $now,
        ]);

        $mathLessons = [
            ['ar' => 'المعادلات الخطية', 'en' => 'Linear Equations', 'min' => 15],
            ['ar' => 'المتباينات', 'en' => 'Inequalities', 'min' => 20],
            ['ar' => 'الدوال والرسوم البيانية', 'en' => 'Functions & Graphs', 'min' => 25],
        ];
        $mathLessonIds = [];
        foreach ($mathLessons as $idx => $l) {
            $mathLessonIds[] = DB::table('lessons')->insertGetId([
                'tenant_id' => $tenantId, 'course_id' => $mathCourseId,
                'title_ar' => $l['ar'], 'title_en' => $l['en'],
                'content_html' => "<p>{$l['en']} — demo lesson content.</p>",
                'duration_minutes' => $l['min'], 'sort_order' => $idx + 1,
                'created_at' => $now, 'updated_at' => $now,
            ]);
        }

        $sciLessons = [
            ['ar' => 'طبقات الأرض', 'en' => 'Layers of the Earth', 'min' => 10],
            ['ar' => 'دورة الماء', 'en' => 'The Water Cycle', 'min' => 12],
            ['ar' => 'الطقس والمناخ', 'en' => 'Weather & Climate', 'min' => 18],
        ];
        $sciLessonIds = [];
        foreach ($sciLessons as $idx => $l) {
            $sciLessonIds[] = DB::table('lessons')->insertGetId([
                'tenant_id' => $tenantId, 'course_id' => $sciCourseId,
                'title_ar' => $l['ar'], 'title_en' => $l['en'],
                'content_html' => "<p>{$l['en']} — demo lesson content.</p>",
                'duration_minutes' => $l['min'], 'sort_order' => $idx + 1,
                'created_at' => $now, 'updated_at' => $now,
            ]);
        }

        // student1 (Sarah): 1 of 3 Math lessons done (partial progress), ALL Science lessons
        // done (100% — eligible for a credential).
        DB::table('lesson_progress')->insert([
            ['tenant_id' => $tenantId, 'student_id' => $student1, 'lesson_id' => $mathLessonIds[0], 'completed_at' => $now],
            ['tenant_id' => $tenantId, 'student_id' => $student1, 'lesson_id' => $sciLessonIds[0], 'completed_at' => $now],
            ['tenant_id' => $tenantId, 'student_id' => $student1, 'lesson_id' => $sciLessonIds[1], 'completed_at' => $now],
            ['tenant_id' => $tenantId, 'student_id' => $student1, 'lesson_id' => $sciLessonIds[2], 'completed_at' => $now],
        ]);
        // student2: partial Math progress too, for roster realism.
        DB::table('lesson_progress')->insert([
            ['tenant_id' => $tenantId, 'student_id' => $student2, 'lesson_id' => $mathLessonIds[0], 'completed_at' => $now],
        ]);

        // --- Assignments & submissions ---------------------------------------------------
        $mathAssignUuid = (string) Str::uuid();
        $mathAssignId = DB::table('assignments')->insertGetId([
            'uuid' => $mathAssignUuid, 'tenant_id' => $tenantId, 'course_id' => $mathCourseId,
            'title_ar' => 'واجب المعادلات', 'title_en' => 'Equations Homework',
            'instructions' => 'Solve the attached linear equations and show your work.',
            'due_at' => now()->subDays(3), 'max_score' => 20,
            'created_at' => $now, 'updated_at' => $now,
        ]);
        $sciAssignUuid = (string) Str::uuid();
        $sciAssignId = DB::table('assignments')->insertGetId([
            'uuid' => $sciAssignUuid, 'tenant_id' => $tenantId, 'course_id' => $sciCourseId,
            'title_ar' => 'مقال دورة الماء', 'title_en' => 'Water Cycle Essay',
            'instructions' => 'Write a short essay describing the water cycle in your own words.',
            'due_at' => now()->subDays(2), 'max_score' => 20,
            'created_at' => $now, 'updated_at' => $now,
        ]);

        $waterCycleEssay = 'The water cycle describes how water moves through evaporation condensation and precipitation across the planet surface, returning to oceans and rivers.';

        $submissionDefaults = ['feedback' => null, 'file_path' => null, 'similarity_score' => null, 'flagged' => false];
        DB::table('submissions')->insert([
            // student1: graded on both.
            array_merge($submissionDefaults, ['uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'assignment_id' => $mathAssignId, 'student_id' => $student1, 'text_response' => 'x = 5, y = -2, solved using substitution.', 'score' => 18, 'feedback' => 'Great work, clean steps.', 'submitted_at' => now()->subDays(4), 'created_at' => $now, 'updated_at' => $now]),
            array_merge($submissionDefaults, ['uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'assignment_id' => $sciAssignId, 'student_id' => $student1, 'text_response' => $waterCycleEssay, 'score' => 19, 'feedback' => 'Excellent, thorough explanation.', 'similarity_score' => 0, 'flagged' => false, 'submitted_at' => now()->subDays(3), 'created_at' => $now, 'updated_at' => $now]),
            // student2: pending grading (shows up in teacher's pending_submissions + ai review flow).
            array_merge($submissionDefaults, ['uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'assignment_id' => $mathAssignId, 'student_id' => $student2, 'text_response' => 'x = 5, y = -2.', 'score' => null, 'submitted_at' => now()->subDays(2), 'created_at' => $now, 'updated_at' => $now]),
            // student3: near-duplicate of student1's science essay — demo of the plagiarism flag.
            array_merge($submissionDefaults, ['uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'assignment_id' => $sciAssignId, 'student_id' => $student3, 'text_response' => $waterCycleEssay . ' Also today.', 'score' => null, 'similarity_score' => 93.75, 'flagged' => true, 'submitted_at' => now()->subDay(), 'created_at' => $now, 'updated_at' => $now]),
        ]);

        // Pending AI grading suggestion for student2's ungraded math submission.
        DB::table('ai_tasks')->insert([
            'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'task_type' => 'grading_suggestion',
            'input_summary' => json_encode(['assignment' => 'Equations Homework', 'student_number' => 'S-10002', 'word_count' => 4]),
            'output_suggestion' => json_encode([
                'submission_id' => DB::table('submissions')->where('assignment_id', $mathAssignId)->where('student_id', $student2)->value('id'),
                'suggested_score' => 14,
                'feedback' => 'Heuristic note: brief answer relative to expected length; verify reasoning steps before approving.',
            ]),
            'approval_status' => 'pending_review', 'requested_by' => $teacherMathId,
            'created_at' => $now, 'updated_at' => $now,
        ]);

        // --- Credential for student1 (Science course fully complete) ---------------------
        DB::table('credentials')->insert([
            'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'student_id' => $student1,
            'course_id' => $sciCourseId, 'issued_by' => $teacherSciId,
            'verification_code' => 'DEMO1SCIENCE',
            'payload' => json_encode([
                'type' => ['VerifiableCredential', 'OpenBadgeCredential'],
                'issuer' => ['name' => 'Al Noor National Schools', 'name_ar' => 'مدارس النور الأهلية'],
                'credentialSubject' => [
                    'name' => 'Sarah Al-Ali', 'name_ar' => 'سارة العلي',
                    'achievement' => ['name' => 'Introduction to Earth Science', 'name_ar' => 'مقدمة في علوم الأرض'],
                ],
            ]),
            'issued_at' => $now, 'created_at' => $now, 'updated_at' => $now,
        ]);

        // --- Question bank & a completed quiz attempt for student1 -----------------------
        $bankUuid = (string) Str::uuid();
        $bankId = DB::table('question_banks')->insertGetId([
            'uuid' => $bankUuid, 'tenant_id' => $tenantId, 'subject_id' => $mathSubjectId,
            'grade_level_id' => $gradeLevelId, 'title_ar' => 'اختبار سريع: الجبر', 'title_en' => 'Quick Quiz: Algebra',
            'created_by' => $teacherMathId, 'created_at' => $now, 'updated_at' => $now,
        ]);
        $q1 = DB::table('questions')->insertGetId([
            'tenant_id' => $tenantId, 'question_bank_id' => $bankId, 'type' => 'mcq',
            'prompt_ar' => 'ما ناتج 3x = 12 ؟', 'prompt_en' => 'Solve for x: 3x = 12',
            'options' => json_encode(['2', '3', '4', '5']), 'correct_answer' => json_encode('4'),
            'points' => 2, 'created_at' => $now, 'updated_at' => $now,
        ]);
        $q2 = DB::table('questions')->insertGetId([
            'tenant_id' => $tenantId, 'question_bank_id' => $bankId, 'type' => 'true_false',
            'prompt_ar' => 'كل معادلة خطية لها حل وحيد.', 'prompt_en' => 'Every linear equation has exactly one solution.',
            'correct_answer' => json_encode(false), 'points' => 1, 'created_at' => $now, 'updated_at' => $now,
        ]);

        $attemptUuid = (string) Str::uuid();
        $attemptId = DB::table('quiz_attempts')->insertGetId([
            'uuid' => $attemptUuid, 'tenant_id' => $tenantId, 'question_bank_id' => $bankId,
            'student_id' => $student1, 'status' => 'graded', 'score' => 3, 'max_score' => 3,
            'started_at' => now()->subHour(), 'submitted_at' => now()->subMinutes(45),
            'created_at' => $now, 'updated_at' => $now,
        ]);
        DB::table('quiz_attempt_answers')->insert([
            ['tenant_id' => $tenantId, 'attempt_id' => $attemptId, 'question_id' => $q1, 'answer' => json_encode('4'), 'is_correct' => true, 'points_awarded' => 2],
            ['tenant_id' => $tenantId, 'attempt_id' => $attemptId, 'question_id' => $q2, 'answer' => json_encode(false), 'is_correct' => true, 'points_awarded' => 1],
        ]);

        // --- Exam & published grades for the whole section --------------------------------
        $examId = DB::table('exams')->insertGetId([
            'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'academic_year_id' => $academicYearId,
            'term_id' => $termId, 'name_ar' => 'اختبار منتصف الفصل', 'name_en' => 'Midterm Exam',
            'exam_type' => 'midterm', 'mode' => 'offline', 'status' => 'published',
            'created_at' => $now, 'updated_at' => $now,
        ]);
        $examMathSubjectId = DB::table('exam_subjects')->insertGetId([
            'tenant_id' => $tenantId, 'exam_id' => $examId, 'subject_id' => $mathSubjectId, 'grade_level_id' => $gradeLevelId,
            'exam_date' => now()->subWeek()->toDateString(), 'duration_minutes' => 90, 'max_score' => 100, 'pass_score' => 50,
            'created_at' => $now, 'updated_at' => $now,
        ]);
        $examSciSubjectId = DB::table('exam_subjects')->insertGetId([
            'tenant_id' => $tenantId, 'exam_id' => $examId, 'subject_id' => $scienceSubjectId, 'grade_level_id' => $gradeLevelId,
            'exam_date' => now()->subWeek()->addDay()->toDateString(), 'duration_minutes' => 90, 'max_score' => 100, 'pass_score' => 50,
            'created_at' => $now, 'updated_at' => $now,
        ]);

        $mathScores = [88, 74, 91, 65, 79];
        $sciScores = [92, 68, 85, 70, 83];
        foreach ($studentIds as $i => $sid) {
            DB::table('grade_entries')->insert([
                'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'student_id' => $sid,
                'exam_subject_id' => $examMathSubjectId, 'score' => $mathScores[$i], 'status' => 'published',
                'entered_by' => $teacherMathId, 'approved_by' => $adminId, 'locked_at' => $now,
                'created_at' => $now, 'updated_at' => $now,
            ]);
            DB::table('grade_entries')->insert([
                'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'student_id' => $sid,
                'exam_subject_id' => $examSciSubjectId, 'score' => $sciScores[$i], 'status' => 'published',
                'entered_by' => $teacherSciId, 'approved_by' => $adminId, 'locked_at' => $now,
                'created_at' => $now, 'updated_at' => $now,
            ]);
        }

        // --- Attendance: last 14 days for every student -----------------------------------
        $attendanceRows = [];
        for ($d = 14; $d >= 1; $d--) {
            $date = now()->subDays($d);
            if ($date->isFriday() || $date->isSaturday()) {
                continue; // KSA weekend
            }
            foreach ($studentIds as $i => $sid) {
                $status = 'present';
                if ($d === 10 && $i === 1) {
                    $status = 'absent';
                } elseif ($d === 6 && $i === 3) {
                    $status = 'late';
                }
                $attendanceRows[] = [
                    'tenant_id' => $tenantId, 'student_id' => $sid, 'section_id' => $sectionId,
                    'attendance_date' => $date->toDateString(), 'status' => $status, 'source' => 'manual',
                    'recorded_by' => $teacherMathId, 'created_at' => $now, 'updated_at' => $now,
                ];
            }
        }
        // Today's attendance too, so the parent "today" widget has data.
        if (!now()->isFriday() && !now()->isSaturday()) {
            foreach ($studentIds as $sid) {
                $attendanceRows[] = [
                    'tenant_id' => $tenantId, 'student_id' => $sid, 'section_id' => $sectionId,
                    'attendance_date' => now()->toDateString(), 'status' => 'present', 'source' => 'manual',
                    'recorded_by' => $teacherMathId, 'created_at' => $now, 'updated_at' => $now,
                ];
            }
        }
        foreach (array_chunk($attendanceRows, 200) as $chunk) {
            DB::table('student_attendances')->insert($chunk);
        }

        // One pending absence request so pending_approvals is nonzero.
        DB::table('absence_requests')->insert([
            'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'student_id' => $student4,
            'submitted_by' => $parent1Id, 'from_date' => now()->addDays(2)->toDateString(),
            'to_date' => now()->addDays(3)->toDateString(), 'reason' => 'Family travel.',
            'status' => 'pending', 'created_at' => $now, 'updated_at' => $now,
        ]);

        // --- Timetable: published, covering every weekday so "today" always has periods ----
        $timetableId = DB::table('timetables')->insertGetId([
            'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'campus_id' => $campusId,
            'academic_year_id' => $academicYearId, 'term_id' => $termId,
            'title_ar' => 'الجدول الدراسي - السادس أ', 'title_en' => 'Timetable - Grade 6A',
            'status' => 'published', 'published_at' => $now, 'created_at' => $now, 'updated_at' => $now,
        ]);
        $slots = [];
        for ($day = 0; $day <= 4; $day++) {
            $slots[] = [
                'tenant_id' => $tenantId, 'timetable_id' => $timetableId, 'section_id' => $sectionId,
                'subject_id' => $mathSubjectId, 'teacher_id' => $teacherMathId,
                'day_of_week' => $day, 'period_number' => 1, 'start_time' => '08:00:00', 'end_time' => '08:45:00',
                'created_at' => $now, 'updated_at' => $now,
            ];
            $slots[] = [
                'tenant_id' => $tenantId, 'timetable_id' => $timetableId, 'section_id' => $sectionId,
                'subject_id' => $scienceSubjectId, 'teacher_id' => $teacherSciId,
                'day_of_week' => $day, 'period_number' => 2, 'start_time' => '08:50:00', 'end_time' => '09:35:00',
                'created_at' => $now, 'updated_at' => $now,
            ];
        }
        DB::table('timetable_slots')->insert($slots);

        // --- Finance: one invoice per student, most paid, one overdue ----------------------
        foreach ($studentIds as $i => $sid) {
            $total = 9500.00;
            $paid = $i === 3 ? 0 : $total; // student4 has an outstanding balance
            $status = $i === 3 ? 'overdue' : 'paid';
            $invoiceId = DB::table('invoices')->insertGetId([
                'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'student_id' => $sid,
                'invoice_no' => 'INV-DEMO-' . str_pad((string) ($i + 1), 4, '0', STR_PAD_LEFT),
                'issue_date' => now()->subMonths(2)->toDateString(), 'due_date' => now()->subDays(5)->toDateString(),
                'subtotal' => 9000, 'vat_total' => 500, 'total_amount' => $total, 'paid_amount' => $paid,
                'status' => $status, 'created_at' => $now, 'updated_at' => $now,
            ]);
            if ($paid > 0) {
                DB::table('payments')->insert([
                    'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'invoice_id' => $invoiceId,
                    'receipt_no' => 'RCPT-DEMO-' . str_pad((string) ($i + 1), 4, '0', STR_PAD_LEFT),
                    'amount' => $paid, 'method' => 'bank_transfer', 'status' => 'succeeded',
                    'paid_at' => now()->subMonths(2), 'recorded_by' => $adminId,
                    'created_at' => $now, 'updated_at' => $now,
                ]);
            }
        }

        // --- Departments (academic & administrative) -----------------------------------------
        $mathDeptId = DB::table('departments')->insertGetId([
            'tenant_id' => $tenantId, 'school_id' => $schoolId,
            'name_ar' => 'قسم الرياضيات', 'name_en' => 'Mathematics Department',
            'created_at' => $now, 'updated_at' => $now,
        ]);
        $adminDeptId = DB::table('departments')->insertGetId([
            'tenant_id' => $tenantId, 'school_id' => $schoolId,
            'name_ar' => 'الإدارة والشؤون المالية', 'name_en' => 'Administration & Finance',
            'created_at' => $now, 'updated_at' => $now,
        ]);

        // --- HR: specialist accounts, employees, leave requests -------------------------------
        $hrManagerId = $this->makeUser($tenantId, 'hr.demo@sms.test', 'منى الحربي', 'Mona Al-Harbi', $now);
        $this->assignRole($tenantId, $hrManagerId, $roleIds['R13_HR_MANAGER']);
        $librarianId = $this->makeUser($tenantId, 'librarian.demo@sms.test', 'هند العتيبي', 'Hind Al-Otaibi', $now);
        $this->assignRole($tenantId, $librarianId, $roleIds['R19_LIBRARIAN']);
        $inventoryOfficerId = $this->makeUser($tenantId, 'inventory.demo@sms.test', 'سعيد القحطاني', 'Saeed Al-Qahtani', $now);
        $this->assignRole($tenantId, $inventoryOfficerId, $roleIds['R25_INVENTORY_OFFICER']);
        $nurseId = $this->makeUser($tenantId, 'nurse.demo@sms.test', 'عبير الدوسري', 'Abeer Al-Dosari', $now);
        $this->assignRole($tenantId, $nurseId, $roleIds['R18_NURSE']);

        $employeeDefs = [
            ['no' => 'EMP-0001', 'ar' => 'أحمد الزهراني', 'en' => 'Teacher Payroll Record', 'dept' => $mathDeptId, 'salary' => 9000, 'allow' => 1200],
            ['no' => 'EMP-0002', 'ar' => 'منى الحربي', 'en' => 'HR Manager', 'dept' => $adminDeptId, 'salary' => 11000, 'allow' => 1500],
            ['no' => 'EMP-0003', 'ar' => 'هند العتيبي', 'en' => 'Librarian', 'dept' => $adminDeptId, 'salary' => 6500, 'allow' => 800],
            ['no' => 'EMP-0004', 'ar' => 'سعيد القحطاني', 'en' => 'Inventory Officer', 'dept' => $adminDeptId, 'salary' => 6000, 'allow' => 700],
        ];
        $employeeIds = [];
        foreach ($employeeDefs as $def) {
            $employeeIds[] = DB::table('employees')->insertGetId([
                'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'campus_id' => $campusId,
                'department_id' => $def['dept'], 'employee_no' => $def['no'],
                'job_title_ar' => $def['ar'], 'job_title_en' => $def['en'],
                'hire_date' => now()->subYears(2)->toDateString(),
                'basic_salary' => $def['salary'], 'allowances_total' => $def['allow'],
                'status' => 'active', 'created_at' => $now, 'updated_at' => $now,
            ]);
        }

        $leaveDefaults = ['approved_by' => null];
        DB::table('leave_requests')->insert([
            array_merge($leaveDefaults, [
                'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'employee_id' => $employeeIds[0],
                'leave_type' => 'annual', 'start_date' => now()->addDays(10)->toDateString(), 'end_date' => now()->addDays(14)->toDateString(),
                'days' => 5, 'status' => 'pending', 'created_at' => $now, 'updated_at' => $now,
            ]),
            array_merge($leaveDefaults, [
                'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'employee_id' => $employeeIds[2],
                'leave_type' => 'sick', 'start_date' => now()->subDays(20)->toDateString(), 'end_date' => now()->subDays(19)->toDateString(),
                'days' => 2, 'status' => 'approved', 'approved_by' => $hrManagerId, 'created_at' => $now, 'updated_at' => $now,
            ]),
        ]);

        // --- Library: books + one active loan --------------------------------------------------
        $bookDefs = [
            ['isbn' => '9780131103627', 'ar' => 'البرمجة بلغة سي', 'en' => 'The C Programming Language', 'author' => 'K&R', 'total' => 4],
            ['isbn' => '9780439708180', 'ar' => 'هاري بوتر وحجر الفيلسوف', 'en' => 'Harry Potter and the Sorcerer\'s Stone', 'author' => 'J.K. Rowling', 'total' => 6],
            ['isbn' => null, 'ar' => 'موسوعة العلوم للأطفال', 'en' => 'Science Encyclopedia for Kids', 'author' => 'National Geographic', 'total' => 3],
        ];
        $bookIds = [];
        foreach ($bookDefs as $b) {
            $bookIds[] = DB::table('books')->insertGetId([
                'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'campus_id' => $campusId,
                'isbn' => $b['isbn'], 'title_ar' => $b['ar'], 'title_en' => $b['en'], 'author' => $b['author'],
                'total_copies' => $b['total'], 'available_copies' => $b['total'] - 1,
                'created_at' => $now, 'updated_at' => $now,
            ]);
        }
        DB::table('library_loans')->insert([
            'tenant_id' => $tenantId, 'book_id' => $bookIds[0], 'borrower_user_id' => $studentUserIds[0],
            'borrowed_at' => now()->subDays(5)->toDateString(), 'due_at' => now()->addDays(9)->toDateString(),
            'created_at' => $now, 'updated_at' => $now,
        ]);

        // --- Inventory: a few campus supplies, one below reorder level -------------------------
        DB::table('inventory_items')->insert([
            [
                'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'campus_id' => $campusId,
                'sku' => 'SUP-0001', 'name_ar' => 'أقلام سبورة بيضاء', 'name_en' => 'Whiteboard Markers',
                'quantity' => 6, 'reorder_level' => 20, 'created_at' => $now, 'updated_at' => $now,
            ],
            [
                'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'campus_id' => $campusId,
                'sku' => 'SUP-0002', 'name_ar' => 'ورق تصوير A4', 'name_en' => 'A4 Paper Reams',
                'quantity' => 120, 'reorder_level' => 30, 'created_at' => $now, 'updated_at' => $now,
            ],
            [
                'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'campus_id' => $campusId,
                'sku' => 'SUP-0003', 'name_ar' => 'أدوات مختبر العلوم', 'name_en' => 'Science Lab Kits',
                'quantity' => 15, 'reorder_level' => 10, 'created_at' => $now, 'updated_at' => $now,
            ],
        ]);

        // --- Health: a clinic visit for one student ---------------------------------------------
        DB::table('clinic_visits')->insert([
            'uuid' => (string) Str::uuid(), 'tenant_id' => $tenantId, 'student_id' => $studentIds[3],
            'nurse_id' => $nurseId, 'symptoms' => 'صداع وارتفاع طفيف في الحرارة',
            'treatment_notes' => 'تم إعطاء خافض حرارة والراحة في غرفة الممرضة لمدة ساعة.',
            'visited_at' => now()->subDays(2), 'created_at' => $now, 'updated_at' => $now,
        ]);

        // --- School calendar: official holidays --------------------------------------------------
        DB::table('holidays')->insert([
            [
                'tenant_id' => $tenantId, 'school_id' => $schoolId,
                'title_ar' => 'اليوم الوطني السعودي', 'title_en' => 'Saudi National Day',
                'start_date' => '2026-09-23', 'end_date' => '2026-09-23',
                'created_at' => $now, 'updated_at' => $now,
            ],
            [
                'tenant_id' => $tenantId, 'school_id' => $schoolId,
                'title_ar' => 'إجازة منتصف الفصل الدراسي', 'title_en' => 'Mid-Term Break',
                'start_date' => now()->addDays(20)->toDateString(), 'end_date' => now()->addDays(24)->toDateString(),
                'created_at' => $now, 'updated_at' => $now,
            ],
        ]);

        $this->command?->info('Demo data seeded. Logins (password: ' . self::PASSWORD . '):');
        $this->command?->info('  Admin:    admin.demo@sms.test');
        $this->command?->info('  Teacher:  teacher.demo@sms.test (Math)   teacher2.demo@sms.test (Science)');
        $this->command?->info('  Student:  student.demo@sms.test (rich demo data)  student2-5.demo@sms.test');
        $this->command?->info('  Parent:   parent.demo@sms.test (1 child)  parent2.demo@sms.test (2 children, siblings)');
        $this->command?->info('  HR Mgr:   hr.demo@sms.test   Librarian: librarian.demo@sms.test   Inventory: inventory.demo@sms.test   Nurse: nurse.demo@sms.test');
    }

    private function makeUser(int $tenantId, string $email, string $nameAr, string $nameEn, $now): int
    {
        return DB::table('users')->insertGetId([
            'uuid' => (string) Str::uuid(),
            'tenant_id' => $tenantId,
            'name_ar' => $nameAr,
            'name_en' => $nameEn,
            'email' => $email,
            'password' => Hash::make(self::PASSWORD),
            'preferred_lang' => 'ar',
            'preferred_calendar' => 'gregorian',
            'status' => 'active',
            'created_at' => $now,
            'updated_at' => $now,
        ]);
    }

    private function assignRole(int $tenantId, int $userId, int $roleId): void
    {
        DB::table('user_roles')->insert([
            'tenant_id' => $tenantId,
            'user_id' => $userId,
            'role_id' => $roleId,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}
