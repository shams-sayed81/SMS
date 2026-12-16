<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('buildings', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('campus_id')->constrained('campuses')->cascadeOnDelete();
            $table->string('name_ar');
            $table->string('name_en');
            $table->timestamps();
            $table->index(['tenant_id', 'campus_id']);
        });

        Schema::create('rooms', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('campus_id')->constrained('campuses')->cascadeOnDelete();
            $table->foreignId('building_id')->nullable()->constrained('buildings')->nullOnDelete();
            $table->string('code', 30);
            $table->string('name_ar');
            $table->string('name_en');
            $table->enum('room_type', ['classroom', 'lab', 'computer_lab', 'library', 'hall', 'clinic'])->default('classroom');
            $table->unsignedSmallInteger('capacity')->default(30);
            $table->timestamps();
            $table->unique(['tenant_id', 'campus_id', 'code']);
        });

        Schema::create('departments', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->string('name_ar');
            $table->string('name_en');
            $table->unsignedBigInteger('head_user_id')->nullable();
            $table->timestamps();
            $table->index(['tenant_id', 'school_id']);
        });

        Schema::create('holidays', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->foreignId('school_id')->constrained('schools')->cascadeOnDelete();
            $table->string('title_ar');
            $table->string('title_en');
            $table->date('start_date');
            $table->date('end_date');
            $table->timestamps();
            $table->index(['tenant_id', 'school_id', 'start_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('holidays');
        Schema::dropIfExists('departments');
        Schema::dropIfExists('rooms');
        Schema::dropIfExists('buildings');
    }
};
