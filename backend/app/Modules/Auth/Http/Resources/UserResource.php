<?php

declare(strict_types=1);

namespace App\Modules\Auth\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

final class UserResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'uuid' => $this->uuid,
            'name_ar' => $this->name_ar,
            'name_en' => $this->name_en,
            'email' => $this->email,
            'phone' => $this->phone,
            'preferred_lang' => $this->preferred_lang,
            'preferred_calendar' => $this->preferred_calendar,
            'mfa_enabled' => $this->mfa_enabled,
            'status' => $this->status,
            'roles' => $this->whenLoaded('roles', fn () => $this->roles->map(fn ($role) => [
                'code' => $role->code,
                'name_ar' => $role->name_ar,
                'name_en' => $role->name_en,
                'school_id' => $role->pivot?->school_id,
                'campus_id' => $role->pivot?->campus_id,
            ])),
        ];
    }
}
