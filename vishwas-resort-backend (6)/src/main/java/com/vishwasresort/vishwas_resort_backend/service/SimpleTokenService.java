package com.vishwasresort.vishwas_resort_backend.service;

import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Service;

/**
 * Minimal in-memory bearer-token store for the current single-server app.
 *
 * Deliberately simple by design (no JWT signing, no external session store):
 * a random, unguessable token is issued at login and mapped server-side to
 * who it belongs to (a guest user or an admin) and when it expires. This is
 * enough to properly enforce authentication/authorization for a
 * single-instance project like this one, without the complexity of a full
 * JWT/Spring Security setup.
 *
 * Note: because this is in-memory, all sessions are cleared on server
 * restart (everyone has to log in again) and it only works for a single
 * backend instance. That's an accepted trade-off for this project's scale -
 * see the production readiness report for details.
 */
@Service
public class SimpleTokenService {

    public enum Role { USER, ADMIN }

    private record TokenInfo(Long principalId, Role role, Instant expiresAt) {}

    private static final Duration TOKEN_TTL = Duration.ofHours(24);

    private final Map<String, TokenInfo> tokens = new ConcurrentHashMap<>();

    // ===========================================
    // ISSUE
    // ===========================================

    /** Issues a guest/user session token. Signature preserved for existing callers. */
    public String issue(Long userId) {
        return issue(userId, Role.USER);
    }

    /** Issues an admin session token. */
    public String issueAdminToken(Long adminId) {
        return issue(adminId, Role.ADMIN);
    }

    private String issue(Long principalId, Role role) {
        String token = UUID.randomUUID().toString();
        tokens.put(token, new TokenInfo(principalId, role, Instant.now().plus(TOKEN_TTL)));
        return token;
    }

    // ===========================================
    // READ
    // ===========================================

    /** Returns the user id if this is a valid, non-expired USER token, otherwise null. */
    public Long userIdFrom(String authorization) {
        TokenInfo info = infoFrom(authorization);
        return (info != null && info.role() == Role.USER) ? info.principalId() : null;
    }

    /** Returns the admin id if this is a valid, non-expired ADMIN token, otherwise null. */
    public Long adminIdFrom(String authorization) {
        TokenInfo info = infoFrom(authorization);
        return (info != null && info.role() == Role.ADMIN) ? info.principalId() : null;
    }

    /** True if this is any valid, non-expired token (guest or admin). */
    public boolean isValid(String authorization) {
        return infoFrom(authorization) != null;
    }

    /** True if this is a valid, non-expired ADMIN token. */
    public boolean isAdmin(String authorization) {
        TokenInfo info = infoFrom(authorization);
        return info != null && info.role() == Role.ADMIN;
    }

    private TokenInfo infoFrom(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            return null;
        }
        String token = authorization.substring(7);
        TokenInfo info = tokens.get(token);
        if (info == null) return null;
        if (Instant.now().isAfter(info.expiresAt())) {
            tokens.remove(token);
            return null;
        }
        return info;
    }

    // ===========================================
    // INVALIDATE
    // ===========================================

    public void invalidate(String authorization) {
        if (authorization != null && authorization.startsWith("Bearer ")) {
            tokens.remove(authorization.substring(7));
        }
    }
}
