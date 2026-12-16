<?php

declare(strict_types=1);

use App\Core\Context\TenantContext;
use App\Core\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;

it('scopes tenant models strictly to the active TenantContext', function (): void {
    $context = app(TenantContext::class);
    $context->setTenantId(42);

    $dummy = new class extends Model {
        use BelongsToTenant;
        protected $table = 'students';
        protected $fillable = ['tenant_id'];
    };

    $sql = $dummy->newQuery()->toSql();
    expect($sql)->toContain('students.tenant_id');
    expect($context->getTenantId())->toBe(42);

    $context->reset();
    expect($context->getTenantId())->toBeNull();
});
