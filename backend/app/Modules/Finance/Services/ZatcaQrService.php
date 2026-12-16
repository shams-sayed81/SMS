<?php

declare(strict_types=1);

namespace App\Modules\Finance\Services;

/**
 * Generates ZATCA Phase 1 compliant TLV (Tag-Length-Value) Base64 QR payloads.
 */
final class ZatcaQrService
{
    public function generateBase64Tlv(
        string $sellerName,
        string $vatNumber,
        string $isoTimestamp,
        string $invoiceTotal,
        string $vatTotal
    ): string {
        $tlv = $this->encodeTag(1, $sellerName)
            . $this->encodeTag(2, $vatNumber)
            . $this->encodeTag(3, $isoTimestamp)
            . $this->encodeTag(4, $invoiceTotal)
            . $this->encodeTag(5, $vatTotal);

        return base64_encode($tlv);
    }

    private function encodeTag(int $tag, string $value): string
    {
        return chr($tag) . chr(strlen($value)) . $value;
    }
}
