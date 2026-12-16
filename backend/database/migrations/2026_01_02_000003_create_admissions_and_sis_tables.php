<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('admission_campaigns', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->string('title_ar');
            $table->string('title_en');
            $table->date('opens_at');
            $table->date('closes_at');
            $table->decimal('application_fee', 10, 2)->default(0);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->index(['tenant_id', 'school_id', 'is_active']);
        });

        Schema::create('applications', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('campaign_id')->constrained('admission_campaigns')->cascadeOnDelete();
            $table->foreignId('campus_id')->constrained('campuses')->cascadeOnDelete();
            $table->foreignId('grade_level_id')->constrained('grade_levels')->cascadeOnDelete();
            $table->string('application_no', 40);
            $table->string('student_name_ar');
            $table->string('student_name_en');
            $table->date('dob');
            $table->enum('gender', ['male', 'female']);
            $table->string('nationality', 60)->default('SA');
            $table->string('national_id_or_iqama', 20)->nullable();
            $table->string('guardian_name_ar');
            $table->string('guardian_name_en')->nullable();
            $table->string('guardian_phone', 20);
            $table->string('guardian_email')->nullable();
            $table->enum('status', [
                'inquiry', 'submitted', 'review', 'interview',
                'approved', 'rejected', 'waitlisted', 'offer_sent', 'enrolled'
            ])->default('submitted');
            $table->text('rejection_reason')->nullable();
            $table->boolean('possible_sibling')->default(false);
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['tenant_id', 'application_no']);
            $table->index(['tenant_id', 'status']);
            $table->index(['tenant_id', 'national_id_or_iqama']);
        });

        Schema::create('students', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('student_number', 40);
            $table->string('first_name_ar');
            $table->string('family_name_ar');
            $table->string('first_name_en');
            $table->string('family_name_en');
            $table->date('dob');
            $table->enum('gender', ['male', 'female']);
            $table->string('nationality', 60)->default('SA');
            $table->string('national_id_or_iqama', 20)->nullable();
            $table->enum('status', ['active', 'pending', 'suspended', 'transferred', 'graduated', 'withdrawn'])->default('active');
            $table->timestamps();
            $table->softDeletes();

            $table->unique(['tenant_id', 'student_number']);
            $table->index(['tenant_id', 'national_id_or_iqama']);
            $table->index(['tenant_id', 'status']);
        });

        Schema::create('guardians', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('name_ar');
            $table->string('name_en')->nullable();
            $table->string('national_id_or_iqama', 20)->nullable();
            $table->string('phone', 20);
            $table->string('email')->nullable();
            $table->timestamps();
            $table->index(['tenant_id', 'phone']);
        });

        Schema::create('student_guardians', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('guardian_id')->constrained('guardians')->cascadeOnDelete();
            $table->enum('relationship', ['father', 'mother', 'brother', 'sister', 'legal_guardian'])->default('father');
            $table->boolean('is_primary')->default(false);
            $table->boolean('is_financial_responsible')->default(true);
            $table->boolean('can_pickup')->default(true);
            $table->unique(['student_id', 'guardian_id']);
        });

        Schema::create('enrollments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('campus_id')->constrained('campuses')->cascadeOnDelete();
            $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->foreignId('grade_level_id')->constrained('grade_levels')->cascadeOnDelete();
            $table->foreignId('section_id')->nullable()->constrained('sections')->nullOnDelete();
            $table->enum('status', ['active', 'promoted', 'retained', 'transferred', 'withdrawn', 'graduated'])->default('active');
            $table->timestamp('enrolled_at')->useCurrent();
            $table->timestamps();
            $table->index(['tenant_id', 'academic_year_id', 'section_id']);
        });

        Schema::create('transfers', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('student_id')->constrained('students')->cascadeOnDelete();
            $table->foreignId('from_campus_id')->constrained('campuses')->cascadeOnDelete();
            $table->foreignId('to_campus_id')->nullable()->constrained('campuses')->nullOnDelete();
            $table->string('external_school_name')->nullable();
            $table->enum('clearance_status', ['pending', 'cleared', 'blocked'])->default('pending');
            $table->enum('status', ['requested', 'approved', 'rejected', 'completed'])->default('requested');
            $table->foreignId('approved_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->index(['tenant_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transfers');
        Schema::dropIfExists('enrollments');
        Schema::dropIfExists('student_guardians');
        Schema::dropIfExists('guardians');
        Schema::dropIfExists('students');
        Schema::dropIfExists('applications');
        Schema::dropIfExists('admission_campaigns');
    }
};
