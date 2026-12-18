package com.vishwasresort.vishwas_resort_backend.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;

/**
 * Central place to translate service-layer exceptions into proper HTTP
 * status codes. Without this, every RuntimeException thrown in a service
 * (e.g. "Booking not found", "Invalid password") bubbles up as a generic
 * 500 Internal Server Error, which is misleading to API consumers.
 *
 * NOTE: this is a simple stopgap using RuntimeException message-sniffing.
 * If the project grows, replace RuntimeException("...") in the services
 * with dedicated exception classes (e.g. BookingNotFoundException,
 * InvalidCredentialsException) and handle each type explicitly below.
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(RuntimeException.class)
    public ResponseEntity<Map<String, Object>> handleRuntimeException(RuntimeException ex) {

        String message = ex.getMessage() == null ? "" : ex.getMessage();

        HttpStatus status;

        if (message.toLowerCase().contains("not found")) {
            status = HttpStatus.NOT_FOUND;
        } else if (message.toLowerCase().contains("invalid password")
                || message.toLowerCase().contains("invalid credentials")) {
            status = HttpStatus.UNAUTHORIZED;
        } else if (message.toLowerCase().contains("you cannot")
                || message.toLowerCase().contains("access required")) {
            status = HttpStatus.FORBIDDEN;
        } else if (message.toLowerCase().contains("already registered")
                || message.toLowerCase().contains("already registered to another account")) {
            status = HttpStatus.CONFLICT;
        } else {
            status = HttpStatus.BAD_REQUEST;
        }

        Map<String, Object> body = new HashMap<>();
        body.put("status", status.value());
        body.put("error", status.getReasonPhrase());
        body.put("message", message);

        return ResponseEntity.status(status).body(body);
    }

    // Fires when a single file or the whole request exceeds
    // spring.servlet.multipart.max-file-size / max-request-size, before the
    // request even reaches the controller.
    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<Map<String, Object>> handleMaxUploadSizeExceeded(MaxUploadSizeExceededException ex) {
        Map<String, Object> body = new HashMap<>();
        body.put("status", HttpStatus.PAYLOAD_TOO_LARGE.value());
        body.put("error", "Payload Too Large");
        body.put("message", "One or more files are too large. Each file must be under 10MB and the total request under 50MB.");
        return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE).body(body);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidationException(MethodArgumentNotValidException ex) {

        Map<String, Object> body = new HashMap<>();
        Map<String, String> fieldErrors = new HashMap<>();

        ex.getBindingResult().getFieldErrors().forEach(fieldError ->
                fieldErrors.put(fieldError.getField(), fieldError.getDefaultMessage())
        );

        body.put("status", HttpStatus.BAD_REQUEST.value());
        body.put("error", "Validation Failed");
        body.put("fieldErrors", fieldErrors);

        return ResponseEntity.badRequest().body(body);
    }
}
