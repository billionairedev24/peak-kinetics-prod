package com.peakkineticspt.exception;

import org.springframework.http.HttpStatus;

/**
 * An error whose message is safe to show to API clients (validation-style
 * feedback, "registration closed", "invalid reset token", ...). Anything
 * that is NOT an ApiException/ResourceNotFoundException is treated as an
 * internal error by GlobalExceptionHandler and returned with a generic
 * message so internals never leak in responses.
 */
public class ApiException extends RuntimeException {

    private final HttpStatus status;

    public ApiException(HttpStatus status, String message) {
        super(message);
        this.status = status;
    }

    public ApiException(String message) {
        this(HttpStatus.BAD_REQUEST, message);
    }

    public HttpStatus getStatus() {
        return status;
    }
}
