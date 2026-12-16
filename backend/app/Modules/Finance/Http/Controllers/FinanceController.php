<?php

declare(strict_types=1);

namespace App\Modules\Finance\Http\Controllers;

use App\Modules\Finance\Services\ZatcaQrService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

final class FinanceController extends Controller
{
    public function __construct(private readonly ZatcaQrService $zatca) {}

    public function invoices(Request $request): JsonResponse
    {
        $rows = DB::table('invoices')
            ->where('tenant_id', $request->user()->tenant_id)
            ->orderByDesc('id')
            ->paginate(25);

        return response()->json(['success' => true, 'data' => $rows]);
    }

    public function recordPayment(Request $request, string $invoiceUuid): JsonResponse
    {
        $validated = $request->validate([
            'amount' => ['required', 'numeric', 'min:0.01'],
            'method' => ['required', 'in:cash,bank_transfer,card'],
        ]);

        $tenantId = $request->user()->tenant_id;

        DB::transaction(function () use ($tenantId, $invoiceUuid, $validated, $request): void {
            $invoice = DB::table('invoices')
                ->where('tenant_id', $tenantId)
                ->where('uuid', $invoiceUuid)
                ->lockForUpdate()
                ->firstOrFail();

            $newPaid = (float) $invoice->paid_amount + (float) $validated['amount'];
            $status = $newPaid >= (float) $invoice->total_amount ? 'paid' : 'partial';

            DB::table('payments')->insert([
                'uuid' => (string) Str::uuid(),
                'tenant_id' => $tenantId,
                'invoice_id' => $invoice->id,
                'receipt_no' => 'RCP-' . now()->format('Ymd') . '-' . strtoupper(Str::random(5)),
                'amount' => $validated['amount'],
                'method' => $validated['method'],
                'status' => 'succeeded',
                'paid_at' => now(),
                'recorded_by' => $request->user()->id,
                'created_at' => now(),
                'updated_at' => now(),
            ]);

            DB::table('invoices')->where('id', $invoice->id)->update([
                'paid_amount' => $newPaid,
                'status' => $status,
                'updated_at' => now(),
            ]);
        });

        return response()->json(['success' => true]);
    }
}
