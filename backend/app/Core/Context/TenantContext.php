<?php

declare(strict_types=1);

namespace App\Core\Context;

/**
 * Holds the resolved tenant, school, and campus scope for the current request.
 * Never populated from untrusted client payloads without server-side authorization.
 */
final class TenantContext
{
    private ?int $tenantId = null;
    private ?int $schoolId = null;
    private ?int $campusId = null;

    public function setTenantId(?int $tenantId): void
    {
        $this->tenantId = $tenantId;
    }

    public function getTenantId(): ?int
    {
        return $this->tenantId;
    }

    public function setSchoolId(?int $schoolId): void
    {
        $this->schoolId = $schoolId;
    }

    public function getSchoolId(): ?int
    {
        return $this->schoolId;
    }

    public function setCampusId(?int $campusId): void
    {
        $this->campusId = $campusId;
    }

    public function getCampusId(): ?int
    {
        return $this->campusId;
    }

    public function reset(): void
    {
        $this->tenantId = null;
        $this->schoolId = null;
        $this->campusId = null;
    }
}
