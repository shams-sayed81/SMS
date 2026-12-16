<?php

declare(strict_types=1);

namespace App\Modules\Timetable\Services;

use App\Modules\Timetable\Models\Timetable;
use Illuminate\Support\Facades\DB;

final class TimetableConflictService
{
    /**
     * Detects teacher double-booking, room double-booking, and section overlap.
     *
     * @return array<int, array<string, mixed>>
     */
    public function detectConflicts(Timetable $timetable): array
    {
        $conflicts = [];

        $teacherConflicts = DB::table('timetable_slots')
            ->select('teacher_id', 'day_of_week', 'period_number', DB::raw('COUNT(*) as total'))
            ->where('timetable_id', $timetable->id)
            ->groupBy('teacher_id', 'day_of_week', 'period_number')
            ->having('total', '>', 1)
            ->get();

        foreach ($teacherConflicts as $row) {
            $conflicts[] = [
                'type' => 'teacher_double_booking',
                'teacher_id' => $row->teacher_id,
                'day_of_week' => $row->day_of_week,
                'period_number' => $row->period_number,
            ];
        }

        $roomConflicts = DB::table('timetable_slots')
            ->select('room_id', 'day_of_week', 'period_number', DB::raw('COUNT(*) as total'))
            ->where('timetable_id', $timetable->id)
            ->whereNotNull('room_id')
            ->groupBy('room_id', 'day_of_week', 'period_number')
            ->having('total', '>', 1)
            ->get();

        foreach ($roomConflicts as $row) {
            $conflicts[] = [
                'type' => 'room_double_booking',
                'room_id' => $row->room_id,
                'day_of_week' => $row->day_of_week,
                'period_number' => $row->period_number,
            ];
        }

        $sectionConflicts = DB::table('timetable_slots')
            ->select('section_id', 'day_of_week', 'period_number', DB::raw('COUNT(*) as total'))
            ->where('timetable_id', $timetable->id)
            ->groupBy('section_id', 'day_of_week', 'period_number')
            ->having('total', '>', 1)
            ->get();

        foreach ($sectionConflicts as $row) {
            $conflicts[] = [
                'type' => 'section_overlap',
                'section_id' => $row->section_id,
                'day_of_week' => $row->day_of_week,
                'period_number' => $row->period_number,
            ];
        }

        return $conflicts;
    }

    /**
     * Publishes a timetable only if zero critical conflicts remain.
     */
    public function publish(Timetable $timetable): array
    {
        $conflicts = $this->detectConflicts($timetable);
        if ($conflicts !== []) {
            return ['published' => false, 'conflicts' => $conflicts];
        }

        $timetable->update([
            'status' => 'published',
            'published_at' => now(),
        ]);

        return ['published' => true, 'conflicts' => []];
    }
}
