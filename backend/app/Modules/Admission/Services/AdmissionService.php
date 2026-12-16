<?php

declare(strict_types=1);

namespace App\Modules\Admission\Services;

use App\Modules\Admission\Models\Application;
use App\Modules\Student\Models\Enrollment;
use App\Modules\Student\Models\Guardian;
use App\Modules\Student\Models\Student;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use InvalidArgumentException;

final class AdmissionService
{
    /**
     * Submit a new application and check for duplicate National ID or sibling phone match.
     */
    public function submit(array $data): Application
    {
        $possibleSibling = Student::query()
            ->where('national_id_or_iqama', $data['national_id_or_iqama'] ?? '')
            ->orWhereHas('guardians', fn ($q) => $q->where('phone', $data['guardian_phone']))
            ->exists();

        return Application::create([
            ...$data,
            'uuid' => (string) Str::uuid(),
            'application_no' => 'APP-' . now()->format('Y') . '-' . strtoupper(Str::random(6)),
            'status' => 'submitted',
            'possible_sibling' => $possibleSibling,
        ]);
    }

    /**
     * Transition an approved application into an enrolled Student + Guardian + Enrollment record atomically.
     */
    public function enroll(Application $application, int $sectionId): Student
    {
        if ($application->status !== 'approved' && $application->status !== 'offer_sent') {
            throw new InvalidArgumentException('Application must be approved before enrollment.');
        }

        return DB::transaction(function () use ($application, $sectionId): Student {
            $namesAr = explode(' ', trim($application->student_name_ar), 2);
            $namesEn = explode(' ', trim($application->student_name_en), 2);

            $student = Student::create([
                'uuid' => (string) Str::uuid(),
                'student_number' => 'STU-' . now()->format('Y') . '-' . random_int(10000, 99999),
                'first_name_ar' => $namesAr[0],
                'family_name_ar' => $namesAr[1] ?? $namesAr[0],
                'first_name_en' => $namesEn[0],
                'family_name_en' => $namesEn[1] ?? $namesEn[0],
                'dob' => $application->dob,
                'gender' => $application->gender,
                'nationality' => $application->nationality,
                'national_id_or_iqama' => $application->national_id_or_iqama,
                'status' => 'active',
            ]);

            $guardian = Guardian::firstOrCreate(
                ['phone' => $application->guardian_phone],
                [
                    'uuid' => (string) Str::uuid(),
                    'name_ar' => $application->guardian_name_ar,
                    'name_en' => $application->guardian_name_en,
                    'email' => $application->guardian_email,
                ]
            );

            $student->guardians()->attach($guardian->id, [
                'tenant_id' => $application->tenant_id,
                'relationship' => 'father',
                'is_primary' => true,
                'is_financial_responsible' => true,
                'can_pickup' => true,
            ]);

            Enrollment::create([
                'student_id' => $student->id,
                'campus_id' => $application->campus_id,
                'academic_year_id' => $application->campaign->academic_year_id,
                'grade_level_id' => $application->grade_level_id,
                'section_id' => $sectionId,
                'status' => 'active',
            ]);

            $application->update(['status' => 'enrolled']);

            return $student;
        });
    }
}
