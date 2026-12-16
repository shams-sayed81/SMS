<?php

declare(strict_types=1);

use App\Modules\Finance\Services\ZatcaQrService;

it('encodes ZATCA Phase 1 TLV tags 1 through 5 into valid base64', function (): void {
    $service = new ZatcaQrService();
    $encoded = $service->generateBase64Tlv(
        'Al-Noor International School',
        '300000000000003',
        '2026-09-01T08:00:00Z',
        '1150.00',
        '150.00'
    );

    $decoded = base64_decode($encoded, true);
    expect($decoded)->not->toBeFalse();
    expect($decoded)->toContain('Al-Noor International School');
    expect($decoded)->toContain('300000000000003');
    expect($decoded)->toContain('1150.00');
});
