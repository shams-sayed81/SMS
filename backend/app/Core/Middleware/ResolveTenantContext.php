<?php

declare(strict_types=1);

namespace App\Core\Middleware;

use App\Core\Context\TenantContext;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Resolves tenant and campus context from the authenticated user and validates
 * any requested X-Campus-ID header against the user's assigned role scopes.
 */
final class ResolveTenantContext
{
    public function __construct(private readonly TenantContext $context) {}

    public function handle(Request $request, Closure $next): Response
    {
        $this->context->reset();
        $user = $request->user();

        if ($user !== null) {
            $this->context->setTenantId($user->tenant_id);

            $requestedCampusUuid = $request->header('X-Campus-ID');
            if ($requestedCampusUuid !== null && $requestedCampusUuid !== '') {
                $campusId = $user->resolveAuthorizedCampusId($requestedCampusUuid);
                if ($campusId === null) {
                    return response()->json([
                        'success' => false,
                        'message' => __('auth.unauthorized_campus'),
                        'error_code' => 'UNAUTHORIZED_CAMPUS_SCOPE',
                    ], Response::HTTP_FORBIDDEN);
                }
                $this->context->setCampusId($campusId);
            }
        }

        return $next($request);
    }
}
