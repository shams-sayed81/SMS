<?php

declare(strict_types=1);

namespace App\Modules\User\Models;

use App\Core\Traits\BelongsToTenant;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use BelongsToTenant, HasApiTokens, HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'uuid',
        'tenant_id',
        'name_ar',
        'name_en',
        'email',
        'phone',
        'national_id_or_iqama',
        'password',
        'preferred_lang',
        'preferred_calendar',
        'mfa_enabled',
        'status',
    ];

    protected $hidden = [
        'password',
        'remember_token',
        'mfa_secret',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
            'mfa_enabled' => 'boolean',
        ];
    }

    protected static function newFactory(): UserFactory
    {
        return UserFactory::new();
    }

    protected static function booted(): void
    {
        static::creating(function (User $user): void {
            if (empty($user->uuid)) {
                $user->uuid = (string) Str::uuid();
            }
        });
    }

    public function roles(): BelongsToMany
    {
        return $this->belongsToMany(Role::class, 'user_roles')
            ->withPivot(['school_id', 'campus_id'])
            ->withTimestamps();
    }

    /**
     * Checks whether the user has a given permission code across any assigned role.
     */
    public function hasPermission(string $permissionCode): bool
    {
        return DB::table('user_roles')
            ->join('role_permissions', 'user_roles.role_id', '=', 'role_permissions.role_id')
            ->join('permissions', 'role_permissions.permission_id', '=', 'permissions.id')
            ->where('user_roles.user_id', $this->id)
            ->where('permissions.code', $permissionCode)
            ->exists();
    }

    /**
     * Resolves an authorized campus ID from a requested campus UUID.
     * Returns null if the user does not have a role scoped to that campus (or tenant-wide).
     */
    public function resolveAuthorizedCampusId(string $campusUuid): ?int
    {
        $campus = DB::table('campuses')
            ->where('uuid', $campusUuid)
            ->where('tenant_id', $this->tenant_id)
            ->first(['id']);

        if ($campus === null) {
            return null;
        }

        $hasAccess = DB::table('user_roles')
            ->where('user_id', $this->id)
            ->where(function ($q) use ($campus): void {
                $q->whereNull('campus_id')->orWhere('campus_id', $campus->id);
            })
            ->exists();

        return $hasAccess ? (int) $campus->id : null;
    }
}
