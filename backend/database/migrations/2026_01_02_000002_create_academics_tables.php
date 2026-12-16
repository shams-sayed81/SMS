<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('academic_years', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->string('name_ar');
            $table->string('name_en');
            $table->date('start_date');
            $table->date('end_date');
            $table->enum('status', ['draft', 'configured', 'active', 'closed'])->default('draft');
            $table->timestamps();
            $table->index(['tenant_id', 'school_id', 'status']);
        });

        Schema::create('terms', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->string('name_ar');
            $table->string('name_en');
            $table->unsignedTinyInteger('term_order');
            $table->date('start_date');
            $table->date('end_date');
            $table->decimal('weight_percent', 5, 2)->default(33.33);
            $table->timestamps();
            $table->index(['tenant_id', 'academic_year_id']);
        });

        Schema::create('grade_levels', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->enum('stage', ['kg', 'primary', 'intermediate', 'secondary']);
            $table->enum('track', ['none', 'general', 'cs_eng', 'health', 'business', 'sharia'])->default('none');
            $table->string('name_ar');
            $table->string('name_en');
            $table->unsignedSmallInteger('sort_order')->default(1);
            $table->unsignedSmallInteger('capacity')->default(120);
            $table->timestamps();
            $table->index(['tenant_id', 'school_id', 'stage']);
        });

        Schema::create('sections', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('campus_id')->constrained('campuses')->cascadeOnDelete();
            $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->foreignId('grade_level_id')->constrained('grade_levels')->cascadeOnDelete();
            $table->foreignId('room_id')->nullable()->constrained('rooms')->nullOnDelete();
            $table->foreignId('homeroom_teacher_id')->nullable()->constrained('users')->nullOnDelete();
            $table->string('name_ar', 60);
            $table->string('name_en', 60);
            $table->unsignedSmallInteger('capacity')->default(30);
            $table->timestamps();
            $table->index(['tenant_id', 'campus_id', 'academic_year_id']);
        });

        Schema::create('subjects', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->foreignId('department_id')->nullable()->constrained('departments')->nullOnDelete();
            $table->string('code', 30);
            $table->string('name_ar');
            $table->string('name_en');
            $table->unsignedTinyInteger('credit_hours')->default(2);
            $table->timestamps();
            $table->unique(['tenant_id', 'school_id', 'code']);
        });

        Schema::create('teacher_assignments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('teacher_id')->constrained('users')->cascadeOnDelete();
            $table->foreignId('section_id')->constrained('sections')->cascadeOnDelete();
            $table->foreignId('subject_id')->constrained('subjects')->cascadeOnDelete();
            $table->foreignId('academic_year_id')->constrained('academic_years')->cascadeOnDelete();
            $table->unsignedTinyInteger('weekly_periods')->default(4);
            $table->timestamps();
            $table->unique(['teacher_id', 'section_id', 'subject_id', 'academic_year_id'], 'ta_unique_slot');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('teacher_assignments');
        Schema::dropIfExists('subjects');
        Schema::dropIfExists('sections');
        Schema::dropIfExists('grade_levels');
        Schema::dropIfExists('terms');
        Schema::dropIfExists('academic_years');
    }
};
