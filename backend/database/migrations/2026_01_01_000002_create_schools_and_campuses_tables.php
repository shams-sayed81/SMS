<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('school_groups', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->string('name_ar');
            $table->string('name_en');
            $table->string('commercial_reg_no', 50)->nullable();
            $table->timestamps();
            $table->softDeletes();
            $table->index('tenant_id');
        });

        Schema::create('schools', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('school_group_id')->nullable()->constrained('school_groups')->nullOnDelete();
            $table->string('name_ar');
            $table->string('name_en');
            $table->string('moe_license_no', 50)->nullable();
            $table->enum('curriculum_type', ['national', 'international', 'american', 'british', 'ib', 'custom'])->default('national');
            $table->enum('default_calendar', ['hijri', 'gregorian'])->default('hijri');
            $table->string('currency', 3)->default('SAR');
            $table->string('tax_number', 30)->nullable();
            $table->string('logo_path')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();
            $table->index(['tenant_id', 'is_active']);
        });

        Schema::create('campuses', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->string('name_ar');
            $table->string('name_en');
            $table->enum('gender_type', ['boys', 'girls', 'mixed_kg'])->default('boys');
            $table->string('city', 100);
            $table->string('district', 100)->nullable();
            $table->string('national_address', 255)->nullable();
            $table->string('phone', 20)->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();
            $table->index(['tenant_id', 'school_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('campuses');
        Schema::dropIfExists('schools');
        Schema::dropIfExists('school_groups');
    }
};
