<?php

declare(strict_types=1);

namespace App\Modules\Timetable\Models;

use App\Core\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Timetable extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'uuid', 'tenant_id', 'campus_id', 'academic_year_id', 'term_id',
        'title_ar', 'title_en', 'status', 'published_at',
    ];

    public function slots(): HasMany
    {
        return $this->hasMany(TimetableSlot::class);
    }
}

class TimetableSlot extends Model
{
    use BelongsToTenant;

    protected $fillable = [
        'tenant_id', 'timetable_id', 'section_id', 'subject_id',
        'teacher_id', 'room_id', 'day_of_week', 'period_number', 'start_time', 'end_time',
    ];
}
