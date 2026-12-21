package com.peakkineticspt.service;

import com.peakkineticspt.dto.SiteSettingsDTOs;

public interface ISiteSettingsService {
    SiteSettingsDTOs.SiteSettingsResponse getSiteSettings();

    SiteSettingsDTOs.SiteSettingsResponse updateSiteSettings(SiteSettingsDTOs.UpdateSiteSettingsRequest request);
}
