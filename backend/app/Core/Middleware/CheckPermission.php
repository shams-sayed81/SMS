<?php

declare(strict_types=1);

namespace App\Core\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Enforces fine-grained RBAC permissions (e.g., permission:student.view).
 */
final class CheckPermission
{
    public function handle(Request $request, Closure $next, string $permission): Response
    {
        $user = $request->user();

        if ($user === null || !$user->hasPermission($permission)) {
            return response()->json([
                'success' => false,
                'message' => __('auth.forbidden'),
                'error_code' => 'FORBIDDEN_PERMISSION',
            ], Response::HTTP_FORBIDDEN);
        }

        return $next($request);
    }
}
