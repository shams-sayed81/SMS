<?php

declare(strict_types=1);

namespace App\Modules\User\Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

final class RoleAndPermissionSeeder extends Seeder
{
    public function run(): void
    {
        $roles = [
            ['code' => 'R01_SUPER_ADMIN', 'name_ar' => 'مدير المنصة العام', 'name_en' => 'Platform Super Admin'],
            ['code' => 'R02_SCHOOL_OWNER', 'name_ar' => 'مالك المدرسة / المجموعة', 'name_en' => 'School / Group Owner'],
            ['code' => 'R03_SCHOOL_ADMIN', 'name_ar' => 'مدير النظام المدرسي', 'name_en' => 'School Administrator'],
            ['code' => 'R04_PRINCIPAL', 'name_ar' => 'قائد المدرسة', 'name_en' => 'Principal'],
            ['code' => 'R05_VICE_PRINCIPAL', 'name_ar' => 'وكيل المدرسة', 'name_en' => 'Vice Principal'],
            ['code' => 'R06_ACADEMIC_SUPERVISOR', 'name_ar' => 'المشرف الأكاديمي', 'name_en' => 'Academic Supervisor'],
            ['code' => 'R07_ADMISSION_OFFICER', 'name_ar' => 'مسؤول القبول والتسجيل', 'name_en' => 'Admission Officer'],
            ['code' => 'R08_REGISTRAR', 'name_ar' => 'مسؤول شؤون الطلاب', 'name_en' => 'Registrar / Student Affairs'],
            ['code' => 'R09_TEACHER', 'name_ar' => 'معلم', 'name_en' => 'Teacher'],
            ['code' => 'R10_HOD', 'name_ar' => 'رئيس قسم', 'name_en' => 'Head of Department'],
            ['code' => 'R11_ACCOUNTANT', 'name_ar' => 'محاسب', 'name_en' => 'Accountant'],
            ['code' => 'R12_FINANCE_MANAGER', 'name_ar' => 'المدير المالي', 'name_en' => 'Finance Manager'],
            ['code' => 'R13_HR_MANAGER', 'name_ar' => 'مدير الموارد البشرية', 'name_en' => 'HR Manager'],
            ['code' => 'R14_HR_OFFICER', 'name_ar' => 'أخصائي موارد بشرية', 'name_en' => 'HR Officer'],
            ['code' => 'R15_PARENT', 'name_ar' => 'ولي أمر', 'name_en' => 'Parent'],
            ['code' => 'R16_STUDENT', 'name_ar' => 'طالب', 'name_en' => 'Student'],
            ['code' => 'R17_COUNSELOR', 'name_ar' => 'المرشد الطلابي', 'name_en' => 'School Counselor'],
            ['code' => 'R18_NURSE', 'name_ar' => 'ممرض المدرسة', 'name_en' => 'School Nurse'],
            ['code' => 'R19_LIBRARIAN', 'name_ar' => 'أمين المكتبة', 'name_en' => 'Librarian'],
            ['code' => 'R20_TRANSPORT_MANAGER', 'name_ar' => 'مشرف النقل المدرسي', 'name_en' => 'Transport Manager'],
            ['code' => 'R21_BUS_DRIVER', 'name_ar' => 'سائق حافلة', 'name_en' => 'Bus Driver'],
            ['code' => 'R22_BUS_ATTENDANT', 'name_ar' => 'مشرفة حافلة', 'name_en' => 'Bus Attendant'],
            ['code' => 'R23_RECEPTIONIST', 'name_ar' => 'موظف استقبال', 'name_en' => 'Receptionist'],
            ['code' => 'R24_SECURITY_OFFICER', 'name_ar' => 'مسؤول أمن', 'name_en' => 'Security Officer'],
            ['code' => 'R25_INVENTORY_OFFICER', 'name_ar' => 'مسؤول المستودع والمشتريات', 'name_en' => 'Inventory / Procurement Officer'],
            ['code' => 'R26_SUPPORT_AGENT', 'name_ar' => 'موظف الدعم المدرسي', 'name_en' => 'School Support Agent'],
            ['code' => 'R27_EXTERNAL_AUDITOR', 'name_ar' => 'مراجع خارجي', 'name_en' => 'External Auditor'],
        ];

        $now = now();
        foreach ($roles as $role) {
            DB::table('roles')->updateOrInsert(
                ['tenant_id' => null, 'code' => $role['code']],
                ['name_ar' => $role['name_ar'], 'name_en' => $role['name_en'], 'is_system' => true, 'created_at' => $now, 'updated_at' => $now]
            );
        }

        $permissions = [
            ['platform', 'platform', 'manage', 'platform.manage', true],
            ['school', 'school', 'view', 'school.view', false],
            ['school', 'school', 'configure', 'school.configure', false],
            ['admission', 'admission', 'view', 'admission.view', false],
            ['admission', 'admission', 'create', 'admission.create', false],
            ['admission', 'admission', 'approve', 'admission.approve', false],
            ['admission', 'admission', 'manage', 'admission.manage', false],
            ['student', 'student', 'view', 'student.view', false],
            ['student', 'student', 'create', 'student.create', false],
            ['academic', 'academic', 'view', 'academic.view', false],
            ['academic', 'academic', 'manage', 'academic.manage', false],
            ['timetable', 'timetable', 'view', 'timetable.view', false],
            ['timetable', 'timetable', 'edit', 'timetable.edit', false],
            ['timetable', 'timetable', 'publish', 'timetable.publish', false],
            ['attendance', 'attendance', 'view', 'attendance.view', false],
            ['attendance', 'attendance', 'create', 'attendance.create', false],
            ['attendance', 'attendance', 'approve', 'attendance.approve', false],
            ['attendance', 'attendance', 'absence_request', 'attendance.absence_request', false],
            ['exam', 'exam', 'view', 'exam.view', false],
            ['exam', 'exam', 'create', 'exam.create', false],
            ['grade', 'grade', 'create', 'grade.create', false],
            ['grade', 'grade', 'approve', 'grade.approve', false],
            ['lms', 'lms', 'view', 'lms.view', false],
            ['lms', 'lms', 'manage', 'lms.manage', false],
            ['lms', 'lms', 'submit', 'lms.submit', false],
            ['ai', 'ai', 'review', 'ai.review', false],
            ['finance', 'finance', 'view', 'finance.view', true],
            ['finance', 'finance', 'create', 'finance.create', true],
            ['payroll', 'payroll', 'view', 'payroll.view', true],
            ['payroll', 'payroll', 'manage', 'payroll.manage', true],
            ['hr', 'hr', 'view', 'hr.view', false],
            ['hr', 'hr', 'manage', 'hr.manage', false],
            ['transport', 'transport', 'view', 'transport.view', false],
            ['transport', 'transport', 'confirm', 'transport.confirm', false],
            ['library', 'library', 'view', 'library.view', false],
            ['library', 'library', 'manage', 'library.manage', false],
            ['health', 'health', 'view', 'health.view', true],
            ['health', 'health', 'manage', 'health.manage', true],
            ['behavior', 'behavior', 'view', 'behavior.view', false],
            ['behavior', 'behavior', 'create', 'behavior.create', false],
            ['communication', 'communication', 'view', 'communication.view', false],
            ['communication', 'communication', 'send', 'communication.send', false],
            ['visitor', 'visitor', 'view', 'visitor.view', false],
            ['visitor', 'visitor', 'manage', 'visitor.manage', false],
            ['inventory', 'inventory', 'view', 'inventory.view', false],
            ['inventory', 'inventory', 'manage', 'inventory.manage', false],
            ['integration', 'integration', 'view', 'integration.view', true],
            ['analytics', 'analytics', 'view', 'analytics.view', false],
        ];

        foreach ($permissions as [$module, $resource, $action, $code, $sensitive]) {
            DB::table('permissions')->updateOrInsert(
                ['code' => $code],
                ['module' => $module, 'resource' => $resource, 'action' => $action, 'is_sensitive' => $sensitive, 'created_at' => $now, 'updated_at' => $now]
            );
        }

        // Grant School Admin all non-platform, non-medical-raw permissions; Super Admin gets platform + integration + analytics
        $roleMap = [
            'R01_SUPER_ADMIN' => ['platform.manage', 'integration.view', 'analytics.view'],
            'R03_SCHOOL_ADMIN' => ['school.view', 'school.configure', 'admission.view', 'admission.create', 'admission.approve', 'admission.manage', 'student.view', 'student.create', 'academic.view', 'academic.manage', 'timetable.view', 'timetable.edit', 'timetable.publish', 'attendance.view', 'attendance.create', 'attendance.approve', 'exam.view', 'exam.create', 'grade.approve', 'lms.view', 'lms.manage', 'finance.view', 'finance.create', 'hr.view', 'payroll.view', 'transport.view', 'transport.confirm', 'library.view', 'behavior.view', 'communication.view', 'communication.send', 'visitor.view', 'visitor.manage', 'inventory.view', 'integration.view', 'analytics.view', 'ai.review'],
            'R09_TEACHER' => ['student.view', 'academic.view', 'timetable.view', 'attendance.view', 'attendance.create', 'exam.view', 'grade.create', 'lms.view', 'lms.manage', 'behavior.view', 'behavior.create', 'communication.view', 'communication.send', 'ai.review'],
            'R15_PARENT' => ['student.view', 'timetable.view', 'attendance.view', 'attendance.absence_request', 'exam.view', 'finance.view', 'transport.view', 'communication.view'],
            'R16_STUDENT' => ['timetable.view', 'attendance.view', 'exam.view', 'lms.view', 'lms.submit', 'library.view', 'communication.view'],
            'R13_HR_MANAGER' => ['hr.view', 'hr.manage', 'payroll.view', 'payroll.manage', 'student.view'],
            'R14_HR_OFFICER' => ['hr.view', 'hr.manage', 'payroll.view'],
            'R18_NURSE' => ['student.view', 'health.view', 'health.manage', 'communication.send'],
            'R19_LIBRARIAN' => ['library.view', 'library.manage'],
            'R20_TRANSPORT_MANAGER' => ['transport.view', 'transport.confirm'],
            'R21_BUS_DRIVER' => ['transport.view', 'transport.confirm'],
            'R25_INVENTORY_OFFICER' => ['inventory.view', 'inventory.manage'],
        ];

        foreach ($roleMap as $roleCode => $permCodes) {
            $roleId = DB::table('roles')->where('code', $roleCode)->value('id');
            if (!$roleId) {
                continue;
            }
            $permIds = DB::table('permissions')->whereIn('code', $permCodes)->pluck('id');
            foreach ($permIds as $permId) {
                DB::table('role_permissions')->updateOrInsert(['role_id' => $roleId, 'permission_id' => $permId]);
            }
        }
    }
}
