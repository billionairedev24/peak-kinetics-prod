package com.peakkineticspt.service.impl;

import com.peakkineticspt.dto.AuthDTOs;
import com.peakkineticspt.entity.PasswordResetToken;
import com.peakkineticspt.entity.User;
import com.peakkineticspt.exception.ApiException;
import com.peakkineticspt.repository.PasswordResetTokenRepository;
import com.peakkineticspt.repository.UserRepository;
import com.peakkineticspt.service.IAuthService;
import com.peakkineticspt.service.IEmailNotificationService;
import io.opentelemetry.api.trace.Span;
import io.opentelemetry.api.trace.Tracer;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HexFormat;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuthServiceImpl implements IAuthService {

    private final UserRepository userRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final IEmailNotificationService emailService;
    private final Tracer tracer;

    @Override
    @Transactional
    public AuthDTOs.RegisterResponse register(AuthDTOs.RegisterRequest request) {
        Span span = tracer.spanBuilder("auth.register").startSpan();
        try {
            // Registration creates an Administrator account, so it is NOT
            // open to the public: allowed only for the very first account
            // (bootstrap) or when an already-authenticated admin creates
            // another admin. Everyone else gets a 403.
            boolean bootstrap = userRepository.count() == 0;
            if (!bootstrap && !callerIsAuthenticated()) {
                span.setAttribute("register.outcome", "closed");
                throw new ApiException(HttpStatus.FORBIDDEN,
                        "Registration is closed. Ask an existing administrator to create your account.");
            }

            if (userRepository.existsByEmail(request.getEmail())) {
                throw new ApiException(HttpStatus.CONFLICT, "Email already exists");
            }

            User admin = User.builder()
                    .title(request.getTitle())
                    .firstName(request.getFirstName())
                    .lastName(request.getLastName())
                    .email(request.getEmail())
                    .passwordHash(passwordEncoder.encode(request.getPassword()))
                    .passwordChangedAt(LocalDateTime.now())
                    .role("Administrator")
                    .build();

            admin = userRepository.save(admin);

            emailService.sendWelcomeEmail(admin.getEmail(), admin.getFullName());

            span.setAttribute("user.id", admin.getId());

            return new AuthDTOs.RegisterResponse(
                    true,
                    "Account created successfully"
            // new RegisterData(admin.getId(), admin.getEmail(), admin.getFullName())
            );
        } finally {
            span.end();
        }
    }

    @Override
    @Transactional
    public Optional<User> login(AuthDTOs.LoginRequest request) {
        Span span = tracer.spanBuilder("auth.login").startSpan();
        try {
            Optional<User> userOpt = userRepository.findByEmail(request.getEmail());
            if (userOpt.isEmpty()) {
                // Burn cycles on a dummy hash to keep timing comparable to
                // the real verify path — slows email-enumeration attacks.
                passwordEncoder.matches(request.getPassword(),
                        "$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5z3HxaT5w5eF.x3Xz0aB4Ck5xQ7iC");
                span.setAttribute("login.outcome", "unknown_email");
                return Optional.empty();
            }
            User user = userOpt.get();
            if (!passwordEncoder.matches(request.getPassword(), user.getPasswordHash())) {
                span.setAttribute("login.outcome", "bad_password");
                return Optional.empty();
            }
            user.setLastLogin(LocalDateTime.now());
            userRepository.save(user);
            span.setAttribute("login.outcome", "success");
            span.setAttribute("user.id", user.getId());
            return Optional.of(user);
        } finally {
            span.end();
        }
    }

    @Override
    @Transactional
    public void forgotPassword(AuthDTOs.ForgotPasswordRequest request, HttpServletRequest httpServletRequest) {
        Span span = tracer.spanBuilder("auth.forgotPassword").startSpan();
        try {
            // Always return success for security (don't reveal if email exists)
            userRepository.findByEmail(request.getEmail()).ifPresent(admin -> {
                String token = UUID.randomUUID().toString();

                // Store only the SHA-256 hash: a database leak must not
                // hand out usable reset tokens. The raw token exists only
                // in the email we send.
                PasswordResetToken resetToken = PasswordResetToken.builder()
                        .token(sha256Hex(token))
                        .user(admin)
                        .expiresAt(LocalDateTime.now().plusHours(1))
                        .used(false)
                        .build();

                tokenRepository.save(resetToken);
                try {
                    emailService.sendPasswordResetEmail(admin.getEmail(), token, httpServletRequest);
                } catch (RuntimeException e) {
                    // Never let a mail-provider failure (e.g. unverified
                    // sending domain) roll back the token or leak a 500:
                    // the response stays generic either way. Log loudly so
                    // the failure is visible in Fly logs.
                    log.error("Password reset email failed to send for user {}: {}",
                            admin.getId(), e.getMessage());
                }
            });

            span.setAttribute("email", request.getEmail());
        } finally {
            span.end();
        }
    }

    @Override
    @Transactional
    public void resetPassword(AuthDTOs.ResetPasswordRequest request) {
        Span span = tracer.spanBuilder("auth.resetPassword").startSpan();
        try {
            PasswordResetToken resetToken = tokenRepository.findByToken(sha256Hex(request.getToken()))
                    .orElseThrow(() -> new ApiException("Invalid or expired reset token"));

            if (resetToken.getUsed() || resetToken.getExpiresAt().isBefore(LocalDateTime.now())) {
                throw new ApiException("Invalid or expired reset token");
            }

            User admin = resetToken.getUser();
            admin.setPasswordHash(passwordEncoder.encode(request.getNewPassword()));
            // Kills every JWT issued before now (see JwtAuthenticationFilter).
            admin.setPasswordChangedAt(LocalDateTime.now());
            userRepository.save(admin);

            // Burn this token and every other outstanding token for the user.
            tokenRepository.findByUserAndUsedFalse(admin).forEach(t -> {
                t.setUsed(true);
                tokenRepository.save(t);
            });

            try {
                emailService.sendPasswordChangedEmail(admin.getEmail(), admin.getFullName());
            } catch (RuntimeException e) {
                // Password is already changed; a notification failure must
                // not roll it back.
                log.error("Password-changed email failed for user {}: {}", admin.getId(), e.getMessage());
            }

            span.setAttribute("user.id", admin.getId());
        } finally {
            span.end();
        }
    }

    @Override
    public AuthDTOs.UserInfo getUserInfoByEmail(String email) {
        return userRepository.findByEmail(email)
                .map(admin -> AuthDTOs.UserInfo.builder()
                        .id(admin.getId())
                        .name(admin.getFirstName() + " " + admin.getLastName())
                        .email(admin.getEmail())
                        .role(admin.getRole())
                        .lastLogin(LocalDateTime.now()
                                .format(DateTimeFormatter.ISO_DATE_TIME))
                        .build())
                .orElse(null);
    }

    private String formatDateTime(LocalDateTime dateTime) {
        return dateTime != null ? dateTime.format(DateTimeFormatter.ISO_DATE_TIME) : null;
    }

    private boolean callerIsAuthenticated() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.isAuthenticated()
                && !"anonymousUser".equals(auth.getPrincipal());
    }

    private static String sha256Hex(String value) {
        try {
            byte[] digest = MessageDigest.getInstance("SHA-256")
                    .digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(digest);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 unavailable", e);
        }
    }
}
