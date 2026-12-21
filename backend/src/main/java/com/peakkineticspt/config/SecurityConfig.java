package com.peakkineticspt.config;

import com.peakkineticspt.security.CloudflareAccessFilter;
import com.peakkineticspt.security.DevAuthFilter;
import com.peakkineticspt.security.JwtAuthenticationFilter;
import com.peakkineticspt.security.RateLimitFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final CloudflareAccessFilter cloudflareAccessFilter;
    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final RateLimitFilter rateLimitFilter;
    private final ObjectProvider<DevAuthFilter> devAuthFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                // CSRF: auth cookie is SameSite=Strict + HttpOnly and CORS is an
                // explicit origin allowlist, so cross-site requests never carry
                // credentials. Bearer-token clients are not CSRF-able either.
                .csrf(AbstractHttpConfigurer::disable)
                .cors(Customizer.withDefaults())
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                .logout(AbstractHttpConfigurer::disable)

                .headers(headers -> headers
                        .httpStrictTransportSecurity(hsts -> hsts
                                .includeSubDomains(true)
                                .maxAgeInSeconds(31536000))
                        .contentTypeOptions(Customizer.withDefaults())
                        .frameOptions(frame -> frame.deny()))

                // Default-deny: only the explicit public surface below is
                // reachable without authentication. Everything else — admin
                // APIs, uploads, message threads, blog/video writes, actuator
                // beyond health — requires a valid CF Access assertion or
                // app JWT. (Previously this defaulted to permitAll, which
                // silently exposed every endpoint not listed by name.)
                .authorizeHttpRequests(auth -> auth
                        // Public read surface for the marketing site.
                        // Single-segment wildcards only: /api/reviews/admin/**
                        // and friends stay authenticated via the default below.
                        .requestMatchers(HttpMethod.GET,
                                "/api/reviews", "/api/reviews/*",
                                "/api/blog", "/api/blog/*",
                                "/api/videos", "/api/videos/*",
                                "/api/site-settings").permitAll()

                        // Public form submissions (Turnstile-verified in the
                        // controllers, rate-limited by RateLimitFilter).
                        .requestMatchers(HttpMethod.POST, "/api/reviews", "/api/messages").permitAll()

                        // Auth bootstrap. Registration is additionally gated
                        // in AuthServiceImpl (first-user bootstrap or an
                        // already-authenticated admin only).
                        .requestMatchers(HttpMethod.POST,
                                "/api/admin/auth/login",
                                "/api/admin/auth/logout",
                                "/api/admin/auth/register",
                                "/api/admin/auth/forgot-password",
                                "/api/admin/auth/reset-password").permitAll()

                        // Uploaded clinic media is public by design; the
                        // upload endpoints themselves stay authenticated.
                        .requestMatchers(HttpMethod.GET, "/uploads/**").permitAll()

                        // Fly.io health checks.
                        .requestMatchers("/actuator/health").permitAll()

                        .anyRequest().authenticated())

                .addFilterBefore(rateLimitFilter, UsernamePasswordAuthenticationFilter.class)
                .addFilterBefore(cloudflareAccessFilter, UsernamePasswordAuthenticationFilter.class)
                .addFilterAfter(jwtAuthenticationFilter, CloudflareAccessFilter.class)

                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)));

        // Local-dev only: if DevAuthFilter bean is present, run it before everything else
        // so requests arrive pre-authenticated. Bean is conditional on dev.auto-auth.enabled=true.
        DevAuthFilter dev = devAuthFilter.getIfAvailable();
        if (dev != null) {
            http.addFilterBefore(dev, CloudflareAccessFilter.class);
        }

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(12);
    }
}
