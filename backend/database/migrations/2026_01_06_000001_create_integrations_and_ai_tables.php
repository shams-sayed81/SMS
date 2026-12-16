<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('integration_configs', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->string('provider', 60); // zatca, noor, madrasati, nafath, moyasar, unifonic, whatsapp
            $table->boolean('is_enabled')->default(false);
            $table->enum('environment', ['sandbox', 'production'])->default('sandbox');
            $table->enum('connection_status', ['unconfigured', 'configured', 'connected', 'error'])->default('unconfigured');
            $table->text('encrypted_credentials')->nullable();
            $table->timestamp('last_synced_at')->nullable();
            $table->timestamps();
            $table->unique(['tenant_id', 'provider']);
        });

        Schema::create('integration_logs', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->string('provider', 60);
            $table->string('action', 80);
            $table->enum('status', ['success', 'failed']);
            $table->text('error_message')->nullable();
            $table->json('metadata')->nullable();
            $table->timestamp('created_at')->useCurrent();
            $table->index(['tenant_id', 'provider', 'created_at']);
        });

        Schema::create('ai_tasks', function (Blueprint $table): void {
            $table->id();
            $table->uuid('uuid')->unique();
            $table->foreignId('tenant_id')->constrained('tenants')->cascadeOnDelete();
            $table->string('task_type', 60); // timetable_suggestion, at_risk_alert, exam_question_draft
            $table->json('input_summary');
            $table->json('output_suggestion')->nullable();
            $table->enum('approval_status', ['pending_review', 'approved', 'rejected'])->default('pending_review');
            $table->foreignId('requested_by')->constrained('users');
            $table->foreignId('reviewed_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('ai_tasks');
        Schema::dropIfExists('integration_logs');
        Schema::dropIfExists('integration_configs');
    }
};
