package com.peakkineticspt.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Defense-in-depth headers for user-uploaded media served from /uploads/**.
 *
 * <p>Uploads are validated server-side (UploadValidator), but if anything
 * scriptable ever slipped through, {@code Content-Security-Policy: sandbox}
 * neutralizes it: the response is treated as an opaque origin with scripts
 * disabled. Non-image/video types are forced to download.
 */
@Component
public class UploadsSecurityHeadersFilter extends OncePerRequestFilter {

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        return !request.getRequestURI().startsWith("/uploads/");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain chain) throws ServletException, IOException {
        response.setHeader("Content-Security-Policy", "sandbox");
        response.setHeader("X-Content-Type-Options", "nosniff");
        String uri = request.getRequestURI().toLowerCase();
        boolean inlineSafe = uri.endsWith(".jpg") || uri.endsWith(".jpeg") || uri.endsWith(".png")
                || uri.endsWith(".webp") || uri.endsWith(".gif") || uri.endsWith(".avif")
                || uri.endsWith(".mp4") || uri.endsWith(".webm");
        if (!inlineSafe) {
            response.setHeader("Content-Disposition", "attachment");
        }
        chain.doFilter(request, response);
    }
}
