<?php

declare(strict_types=1);

namespace App\Modules\Admission\Models;

use App\Core\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class AdmissionCampaign extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'uuid', 'tenant_id', 'school_id', 'academic_year_id',
        'title_ar', 'title_en', 'opens_at', 'closes_at', 'application_fee', 'is_active',
    ];
}

class Application extends Model
{
    use BelongsToTenant, SoftDeletes;

    protected $fillable = [
        'uuid', 'tenant_id', 'campaign_id', 'campus_id', 'grade_level_id',
        'application_no', 'student_name_ar', 'student_name_en', 'dob', 'gender',
        'nationality', 'national_id_or_iqama', 'guardian_name_ar', 'guardian_name_en',
        'guardian_phone', 'guardian_email', 'status', 'rejection_reason', 'possible_sibling',
    ];

    protected function casts(): array
    {
        return ['possible_sibling' => 'boolean', 'dob' => 'date'];
    }

    public function campaign(): BelongsTo
    {
        return $this->belongsTo(AdmissionCampaign::class, 'campaign_id');
    }
}
