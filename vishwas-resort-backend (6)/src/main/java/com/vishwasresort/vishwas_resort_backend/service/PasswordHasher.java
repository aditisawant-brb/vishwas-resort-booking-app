package com.vishwasresort.vishwas_resort_backend.service;

import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.security.spec.InvalidKeySpecException;
import java.util.Base64;

import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

import org.springframework.stereotype.Component;

/**
 * Minimal, dependency-free password hashing using PBKDF2WithHmacSHA256
 * (part of the JDK itself - javax.crypto - so no new Maven dependency like
 * spring-security-crypto/BCrypt is required).
 *
 * Stored format: "pbkdf2:<iterations>:<saltBase64>:<hashBase64>"
 * The iteration count is stored alongside the hash so it can be safely
 * increased later without breaking verification of older hashes.
 *
 * Anything that does NOT start with "pbkdf2:" is treated as a legacy
 * plaintext password (see UserService/AdminService for the transparent
 * migrate-on-next-login logic).
 */
@Component
public class PasswordHasher {

    private static final String PREFIX = "pbkdf2";
    private static final String ALGORITHM = "PBKDF2WithHmacSHA256";
    private static final int ITERATIONS = 120_000;
    private static final int KEY_LENGTH_BITS = 256;
    private static final int SALT_LENGTH_BYTES = 16;

    private final SecureRandom secureRandom = new SecureRandom();

    /** True if this string is already in our hashed format (as opposed to a legacy plaintext password). */
    public boolean isHashed(String stored) {
        return stored != null && stored.startsWith(PREFIX + ":");
    }

    public String hash(String rawPassword) {
        byte[] salt = new byte[SALT_LENGTH_BYTES];
        secureRandom.nextBytes(salt);
        byte[] hash = pbkdf2(rawPassword.toCharArray(), salt, ITERATIONS);
        return PREFIX + ":" + ITERATIONS + ":" + encode(salt) + ":" + encode(hash);
    }

    /** Verifies a raw password against a value produced by hash(). Returns false (never throws) for malformed/legacy values. */
    public boolean matches(String rawPassword, String storedHash) {
        if (rawPassword == null || !isHashed(storedHash)) return false;
        try {
            String[] parts = storedHash.split(":");
            if (parts.length != 4) return false;
            int iterations = Integer.parseInt(parts[1]);
            byte[] salt = decode(parts[2]);
            byte[] expected = decode(parts[3]);
            byte[] actual = pbkdf2(rawPassword.toCharArray(), salt, iterations);
            return constantTimeEquals(expected, actual);
        } catch (Exception e) {
            return false;
        }
    }

    private byte[] pbkdf2(char[] password, byte[] salt, int iterations) {
        try {
            PBEKeySpec spec = new PBEKeySpec(password, salt, iterations, KEY_LENGTH_BITS);
            SecretKeyFactory factory = SecretKeyFactory.getInstance(ALGORITHM);
            return factory.generateSecret(spec).getEncoded();
        } catch (NoSuchAlgorithmException | InvalidKeySpecException e) {
            // PBKDF2WithHmacSHA256 is guaranteed present on every standard JDK - this should never happen.
            throw new IllegalStateException("Password hashing algorithm unavailable", e);
        }
    }

    private boolean constantTimeEquals(byte[] a, byte[] b) {
        if (a.length != b.length) return false;
        int diff = 0;
        for (int i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
        return diff == 0;
    }

    private String encode(byte[] bytes) {
        return Base64.getEncoder().encodeToString(bytes);
    }

    private byte[] decode(String value) {
        return Base64.getDecoder().decode(value);
    }
}
