package com.peakkineticspt.service.impl;

import com.peakkineticspt.dto.SiteSettingsDTOs;
import com.peakkineticspt.entity.SiteSettings;
import com.peakkineticspt.repository.SiteSettingsRepository;
import com.peakkineticspt.service.ISiteSettingsService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SiteSettingsServiceImpl implements ISiteSettingsService {

    private final SiteSettingsRepository siteSettingsRepository;

    @Override
    @Transactional
    public SiteSettingsDTOs.SiteSettingsResponse getSiteSettings() {
        return toResponse(loadOrSeed());
    }

    @Override
    @Transactional
    public SiteSettingsDTOs.SiteSettingsResponse updateSiteSettings(
            SiteSettingsDTOs.UpdateSiteSettingsRequest request) {
        SiteSettings settings = loadOrSeed();
        settings.setName(request.getName());
        settings.setShortName(request.getShortName());
        settings.setTagline(request.getTagline());
        settings.setPractitionerName(request.getPractitionerName());
        settings.setSpecialties(joinSpecialties(request.getSpecialties()));
        settings.setStreetAddress(request.getStreetAddress());
        settings.setCity(request.getCity());
        settings.setRegion(request.getRegion());
        settings.setPostalCode(request.getPostalCode());
        settings.setCountry(request.getCountry());
        settings.setPhoneDisplay(request.getPhoneDisplay());
        settings.setPhoneE164(request.getPhoneE164());
        settings.setWhatsappNumber(request.getWhatsappNumber());
        settings.setEmail(request.getEmail());
        settings.setGoogleReviewUrl(blankToNull(request.getGoogleReviewUrl()));
        settings.setGoogleBusinessUrl(blankToNull(request.getGoogleBusinessUrl()));
        settings.setHoursWeekday(request.getHoursWeekday());
        settings.setHoursSaturday(request.getHoursSaturday());
        settings.setHoursSunday(request.getHoursSunday());
        settings.setHoursWeekdayOpens(request.getHoursWeekdayOpens());
        settings.setHoursWeekdayCloses(request.getHoursWeekdayCloses());
        // Mobile fields: null from an older client keeps the stored value.
        if (request.getMobileEnabled() != null) {
            settings.setMobileEnabled(request.getMobileEnabled());
        }
        if (request.getMobileServiceAreas() != null) {
            settings.setMobileServiceAreas(joinSpecialties(request.getMobileServiceAreas()));
        }
        if (request.getMobileHomeVisitNote() != null) {
            settings.setMobileHomeVisitNote(blankToNull(request.getMobileHomeVisitNote()));
        }
        if (request.getFacebookUrl() != null) settings.setFacebookUrl(blankToNull(request.getFacebookUrl()));
        if (request.getInstagramUrl() != null) settings.setInstagramUrl(blankToNull(request.getInstagramUrl()));
        if (request.getLinkedinUrl() != null) settings.setLinkedinUrl(blankToNull(request.getLinkedinUrl()));
        if (request.getXUrl() != null) settings.setXUrl(blankToNull(request.getXUrl()));
        if (request.getYoutubeUrl() != null) settings.setYoutubeUrl(blankToNull(request.getYoutubeUrl()));
        if (request.getTiktokUrl() != null) settings.setTiktokUrl(blankToNull(request.getTiktokUrl()));
        if (request.getBookingUrl() != null) settings.setBookingUrl(blankToNull(request.getBookingUrl()));
        if (request.getTherapistPhotoUrl() != null) settings.setTherapistPhotoUrl(blankToNull(request.getTherapistPhotoUrl()));
        if (request.getAnnouncementEnabled() != null) settings.setAnnouncementEnabled(request.getAnnouncementEnabled());
        if (request.getAnnouncementText() != null) settings.setAnnouncementText(blankToNull(request.getAnnouncementText()));
        if (request.getHeroHeadline() != null) settings.setHeroHeadline(blankToNull(request.getHeroHeadline()));
        if (request.getHeroSubheadline() != null) settings.setHeroSubheadline(blankToNull(request.getHeroSubheadline()));
        if (request.getTherapistBio() != null) settings.setTherapistBio(blankToNull(request.getTherapistBio()));
        if (request.getSeoTitle() != null) settings.setSeoTitle(blankToNull(request.getSeoTitle()));
        if (request.getSeoDescription() != null) settings.setSeoDescription(blankToNull(request.getSeoDescription()));
        if (request.getInsurancePlans() != null) settings.setInsurancePlans(joinSpecialties(request.getInsurancePlans()));
        return toResponse(siteSettingsRepository.save(settings));
    }

    /** Returns the singleton row, seeding defaults if the table is empty. */
    private SiteSettings loadOrSeed() {
        return siteSettingsRepository.findById(SiteSettings.SINGLETON_ID)
                .orElseGet(() -> siteSettingsRepository.save(defaultSettings()));
    }

    private SiteSettings defaultSettings() {
        return SiteSettings.builder()
                .id(SiteSettings.SINGLETON_ID)
                .name("Peak Kinetics Physical Therapy")
                .shortName("Peak Kinetics")
                .tagline("Move | Recover | Thrive")
                .practitionerName("Dr. Kayode Ojetola PT, DPT")
                .specialties("Orthopedics,Vestibular,Sports")
                .streetAddress("2261 Gattis Rd, Suite 125")
                .city("Round Rock")
                .region("TX")
                .postalCode("78664")
                .country("US")
                .phoneDisplay("737-368-2653")
                .phoneE164("+17373682653")
                .whatsappNumber("17373682653")
                .email("info@peakkineticspt.com")
                .hoursWeekday("9:00 AM - 6:00 PM")
                .hoursSaturday("By Appointment Only")
                .hoursSunday("Closed")
                .hoursWeekdayOpens("09:00")
                .hoursWeekdayCloses("18:00")
                .mobileEnabled(true)
                .mobileServiceAreas("Round Rock,Georgetown,Pflugerville,Cedar Park,Austin")
                .mobileHomeVisitNote("Home visits bring the same evaluation-led care to your door — we bring the treatment table and equipment, you provide a clear, well-lit space.")
                .build();
    }

    private SiteSettingsDTOs.SiteSettingsResponse toResponse(SiteSettings s) {
        return SiteSettingsDTOs.SiteSettingsResponse.builder()
                .name(s.getName())
                .shortName(s.getShortName())
                .tagline(s.getTagline())
                .practitionerName(s.getPractitionerName())
                .specialties(splitSpecialties(s.getSpecialties()))
                .streetAddress(s.getStreetAddress())
                .city(s.getCity())
                .region(s.getRegion())
                .postalCode(s.getPostalCode())
                .country(s.getCountry())
                .phoneDisplay(s.getPhoneDisplay())
                .phoneE164(s.getPhoneE164())
                .whatsappNumber(s.getWhatsappNumber())
                .email(s.getEmail())
                .googleReviewUrl(s.getGoogleReviewUrl() == null ? "" : s.getGoogleReviewUrl())
                .googleBusinessUrl(s.getGoogleBusinessUrl() == null ? "" : s.getGoogleBusinessUrl())
                .facebookUrl(s.getFacebookUrl() == null ? "" : s.getFacebookUrl())
                .instagramUrl(s.getInstagramUrl() == null ? "" : s.getInstagramUrl())
                .linkedinUrl(s.getLinkedinUrl() == null ? "" : s.getLinkedinUrl())
                .xUrl(s.getXUrl() == null ? "" : s.getXUrl())
                .youtubeUrl(s.getYoutubeUrl() == null ? "" : s.getYoutubeUrl())
                .tiktokUrl(s.getTiktokUrl() == null ? "" : s.getTiktokUrl())
                .bookingUrl(s.getBookingUrl() == null ? "" : s.getBookingUrl())
                .therapistPhotoUrl(s.getTherapistPhotoUrl() == null ? "" : s.getTherapistPhotoUrl())
                .announcementEnabled(Boolean.TRUE.equals(s.getAnnouncementEnabled()))
                .announcementText(s.getAnnouncementText() == null ? "" : s.getAnnouncementText())
                .heroHeadline(s.getHeroHeadline() == null ? "" : s.getHeroHeadline())
                .heroSubheadline(s.getHeroSubheadline() == null ? "" : s.getHeroSubheadline())
                .therapistBio(s.getTherapistBio() == null ? "" : s.getTherapistBio())
                .seoTitle(s.getSeoTitle() == null ? "" : s.getSeoTitle())
                .seoDescription(s.getSeoDescription() == null ? "" : s.getSeoDescription())
                .insurancePlans(splitSpecialties(s.getInsurancePlans()))
                .hours(SiteSettingsDTOs.Hours.builder()
                        .weekday(s.getHoursWeekday())
                        .saturday(s.getHoursSaturday())
                        .sunday(s.getHoursSunday())
                        .weekdayOpens(s.getHoursWeekdayOpens())
                        .weekdayCloses(s.getHoursWeekdayCloses())
                        .build())
                .mobile(SiteSettingsDTOs.Mobile.builder()
                        .enabled(s.getMobileEnabled() == null || s.getMobileEnabled())
                        .serviceAreas(splitSpecialties(s.getMobileServiceAreas()))
                        .homeVisitNote(s.getMobileHomeVisitNote() == null ? "" : s.getMobileHomeVisitNote())
                        .build())
                .build();
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }

    private List<String> splitSpecialties(String specialties) {
        if (specialties == null || specialties.isBlank()) {
            return List.of();
        }
        return Arrays.stream(specialties.split(","))
                .map(String::trim)
                .filter(v -> !v.isEmpty())
                .collect(Collectors.toList());
    }

    private String joinSpecialties(List<String> specialties) {
        if (specialties == null) {
            return "";
        }
        return specialties.stream()
                .map(String::trim)
                .filter(v -> !v.isEmpty())
                .collect(Collectors.joining(","));
    }
}
