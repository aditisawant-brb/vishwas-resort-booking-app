package com.vishwasresort.vishwas_resort_backend.config;

import java.util.List;
import java.util.Set;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

import com.vishwasresort.vishwas_resort_backend.service.SimpleTokenService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Backend-enforced authentication/authorization for every /api/** request.
 *
 * This is the actual security boundary - React route guards only control
 * what's shown in the browser, they can't stop someone from calling the API
 * directly. Every request is checked here regardless of how it was made.
 *
 * Three buckets, checked in order:
 *   1. PUBLIC        - no token required (login, public read-only pages, etc).
 *   2. ADMIN-only     - requires a valid, non-expired admin token.
 *   3. Everything else under /api/** - requires at least a valid guest or
 *      admin token. Fine-grained "is this YOUR booking/review/profile"
 *      ownership checks happen inside the relevant controller/service,
 *      since only they know which record is being requested.
 */
@Component
public class AuthInterceptor implements HandlerInterceptor {

    private final SimpleTokenService tokenService;

    public AuthInterceptor(SimpleTokenService tokenService) {
        this.tokenService = tokenService;
    }

    // Exact paths (any case, method-specific where noted) that never require a token.
    private static final Set<String> PUBLIC_EXACT_GET = Set.of(
            "/api/gallery",
            "/api/dining/packages",
            "/api/reviews/approved",
            "/api/rooms/maintenance",
            "/api/bookings/availability",
            "/api/settings/rates"
    );

    // Path prefixes that never require a token, any method.
    private static final List<String> PUBLIC_PREFIXES = List.of(
            "/api/auth/",
            "/api/v1/verification/"
    );

    // Path prefixes that always require a valid ADMIN token.
    private static final List<String> ADMIN_PREFIXES = List.of(
            "/api/admin/"
    );

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) throws Exception {
        String path = request.getRequestURI();
        String method = request.getMethod();

        // CORS preflight requests carry no Authorization header - always allow.
        if ("OPTIONS".equalsIgnoreCase(method)) return true;

        // Only /api/** is guarded here; static assets etc. pass through untouched.
        if (!path.startsWith("/api/")) return true;

        if (isPublic(path, method)) return true;

        String authorization = request.getHeader("Authorization");

        if (requiresAdmin(path, method)) {
            if (!tokenService.isAdmin(authorization)) {
                deny(response, HttpServletResponse.SC_FORBIDDEN, "Admin access required.");
                return false;
            }
            return true;
        }

        if (!tokenService.isValid(authorization)) {
            deny(response, HttpServletResponse.SC_UNAUTHORIZED, "Authentication required.");
            return false;
        }

        return true;
    }

    private boolean isPublic(String path, String method) {
        if ("GET".equalsIgnoreCase(method) && PUBLIC_EXACT_GET.contains(path)) return true;
        for (String prefix : PUBLIC_PREFIXES) {
            if (path.startsWith(prefix)) return true;
        }
        return false;
    }

    private boolean requiresAdmin(String path, String method) {
        for (String prefix : ADMIN_PREFIXES) {
            if (path.startsWith(prefix)) return true;
        }

        // Booking management endpoints live under /api/bookings alongside
        // guest-facing ones, so they're listed individually here instead of
        // by a shared prefix.
        if (path.equals("/api/bookings") && "GET".equalsIgnoreCase(method)) return true;
        if (path.matches("^/api/bookings/\\d+/(status|approve|payment-status)$")) return true;
        if (path.matches("^/api/bookings/\\d+$") && "DELETE".equalsIgnoreCase(method)) return true;

        // Live room status (includes current guest names) and room admin actions.
        if (path.equals("/api/rooms") && "GET".equalsIgnoreCase(method)) return true;
        if (path.matches("^/api/rooms/[^/]+/(housekeeping|maintenance)$")) return true;

        // Legacy/unused-by-frontend review admin paths - restrict defensively.
        if (path.equals("/api/reviews") && "GET".equalsIgnoreCase(method)) return true;
        if (path.matches("^/api/reviews/\\d+/status$")) return true;

        return false;
    }

    private void deny(HttpServletResponse response, int status, String message) throws java.io.IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.getWriter().write("{\"message\":\"" + message + "\"}");
    }
}
