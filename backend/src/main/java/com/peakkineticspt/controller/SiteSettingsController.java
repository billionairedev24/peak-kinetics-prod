package com.peakkineticspt.controller;

import com.peakkineticspt.dto.SiteSettingsDTOs;
import com.peakkineticspt.service.ISiteSettingsService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.concurrent.TimeUnit;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class SiteSettingsController {

    private final ISiteSettingsService siteSettingsService;

    /** Public, cache-friendly: the frontend revalidates every 5 minutes. */
    @GetMapping("/site-settings")
    public ResponseEntity<Map<String, Object>> getSiteSettings() {
        return ResponseEntity.ok()
                .cacheControl(CacheControl.maxAge(300, TimeUnit.SECONDS).cachePublic())
                .body(Map.of(
                        "success", true,
                        "data", siteSettingsService.getSiteSettings()));
    }

    /** Guarded by the existing /api/admin/** authenticated rule in SecurityConfig. */
    @PutMapping("/admin/site-settings")
    public ResponseEntity<Map<String, Object>> updateSiteSettings(
            @Valid @RequestBody SiteSettingsDTOs.UpdateSiteSettingsRequest request) {
        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Site settings updated successfully",
                "data", siteSettingsService.updateSiteSettings(request)));
    }
}
