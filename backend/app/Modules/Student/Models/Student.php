<?php

declare(strict_types=1);

namespace App\Modules\Student\Models;

use App\Core\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Student extends Model
{
    use BelongsToTenant, SoftDeletes;

    protected $fillable = [
        'uuid', 'tenant_id', 'user_id', 'student_number',
        'first_name_ar', 'family_name_ar', 'first_name_en', 'family_name_en',
        'dob', 'gender', 'nationality', 'national_id_or_iqama', 'status',
    ];

    public function guardians(): BelongsToMany
    {
        return $this->belongsToMany(Guardian::class, 'student_guardians')
            ->withPivot(['relationship', 'is_primary', 'is_financial_responsible', 'can_pickup']);
    }

    public function enrollments(): HasMany
    {
        return $this->hasMany(Enrollment::class);
    }
}

class Guardian extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'uuid', 'tenant_id', 'user_id', 'name_ar', 'name_en',
        'national_id_or_iqama', 'phone', 'email',
    ];
}

class Enrollment extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'tenant_id', 'student_id', 'campus_id', 'academic_year_id',
        'grade_level_id', 'section_id', 'status', 'enrolled_at',
    ];
}
