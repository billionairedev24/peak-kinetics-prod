package com.peakkineticspt.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.List;

public class SiteSettingsDTOs {

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Hours {
        private String weekday;
        private String saturday;
        private String sunday;
        private String weekdayOpens;
        private String weekdayCloses;
    }

    /** Mobile (home-visit) arm settings, nested like Hours. */
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class Mobile {
        private Boolean enabled;
        private List<String> serviceAreas;
        private String homeVisitNote;
    }

    /** Public shape consumed by the frontend SiteSettings type. */
    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class SiteSettingsResponse {
        private String name;
        private String shortName;
        private String tagline;
        private String practitionerName;
        private List<String> specialties;
        private String streetAddress;
        private String city;
        private String region;
        private String postalCode;
        private String country;
        private String phoneDisplay;
        private String phoneE164;
        private String whatsappNumber;
        private String email;
        private String googleReviewUrl;
        private String googleBusinessUrl;
        private String facebookUrl;
        private String instagramUrl;
        private String linkedinUrl;
        private String xUrl;
        private String youtubeUrl;
        private String tiktokUrl;
        private String bookingUrl;
        private String therapistPhotoUrl;
        private Boolean announcementEnabled;
        private String announcementText;
        private String heroHeadline;
        private String heroSubheadline;
        private String therapistBio;
        private String seoTitle;
        private String seoDescription;
        private List<String> insurancePlans;
        private Hours hours;
        private Mobile mobile;
    }

    @Getter
    @Setter
    @NoArgsConstructor
    @AllArgsConstructor
    @Builder
    public static class UpdateSiteSettingsRequest {
        @NotBlank(message = "Clinic name is required")
        @Size(max = 150)
        private String name;

        @NotBlank(message = "Short name is required")
        @Size(max = 100)
        private String shortName;

        @Size(max = 150)
        private String tagline;

        @Size(max = 150)
        private String practitionerName;

        private List<String> specialties;

        @NotBlank(message = "Street address is required")
        @Size(max = 200)
        private String streetAddress;

        @NotBlank(message = "City is required")
        @Size(max = 100)
        private String city;

        @NotBlank(message = "State/region is required")
        @Size(max = 50)
        private String region;

        @NotBlank(message = "ZIP/postal code is required")
        @Size(max = 20)
        private String postalCode;

        @NotBlank(message = "Country is required")
        @Size(max = 10)
        private String country;

        @NotBlank(message = "Display phone is required")
        @Size(max = 30)
        private String phoneDisplay;

        @NotBlank(message = "Phone (E.164) is required")
        @Pattern(regexp = "^\\+[0-9]{7,15}$", message = "Phone must be E.164, e.g. +17373682653")
        private String phoneE164;

        @NotBlank(message = "WhatsApp number is required")
        @Pattern(regexp = "^[0-9]{7,15}$", message = "WhatsApp number must be digits only with country code")
        private String whatsappNumber;

        @NotBlank(message = "Email is required")
        @Email(message = "Email must be valid")
        @Size(max = 150)
        private String email;

        @Pattern(regexp = "^$|^https?://.+", message = "Google review URL must be a valid http(s) URL or empty")
        @Size(max = 500)
        private String googleReviewUrl;

        @Pattern(regexp = "^$|^https?://.+", message = "Google Business URL must be a valid http(s) URL or empty")
        @Size(max = 500)
        private String googleBusinessUrl;

        @NotBlank(message = "Weekday hours are required")
        @Size(max = 100)
        private String hoursWeekday;

        @NotBlank(message = "Saturday hours are required")
        @Size(max = 100)
        private String hoursSaturday;

        @NotBlank(message = "Sunday hours are required")
        @Size(max = 100)
        private String hoursSunday;

        @Pattern(regexp = "^([01][0-9]|2[0-3]):[0-5][0-9]$", message = "Opening time must be HH:mm (24h)")
        private String hoursWeekdayOpens;

        @Pattern(regexp = "^([01][0-9]|2[0-3]):[0-5][0-9]$", message = "Closing time must be HH:mm (24h)")
        private String hoursWeekdayCloses;

        /** Mobile (home-visit) arm toggle; null from older clients means "keep current". */
        private Boolean mobileEnabled;

        /** Home-visit towns; joined comma-separated for storage. */
        private List<String> mobileServiceAreas;

        @Size(max = 500)
        private String mobileHomeVisitNote;

        @Pattern(regexp = "^$|^https?://.+", message = "URL must be a valid http(s) URL or empty")
        @Size(max = 500)
        private String facebookUrl;

        @Pattern(regexp = "^$|^https?://.+", message = "URL must be a valid http(s) URL or empty")
        @Size(max = 500)
        private String instagramUrl;

        @Pattern(regexp = "^$|^https?://.+", message = "URL must be a valid http(s) URL or empty")
        @Size(max = 500)
        private String linkedinUrl;

        @Pattern(regexp = "^$|^https?://.+", message = "URL must be a valid http(s) URL or empty")
        @Size(max = 500)
        private String xUrl;

        @Pattern(regexp = "^$|^https?://.+", message = "URL must be a valid http(s) URL or empty")
        @Size(max = 500)
        private String youtubeUrl;

        @Pattern(regexp = "^$|^https?://.+", message = "URL must be a valid http(s) URL or empty")
        @Size(max = 500)
        private String tiktokUrl;

        @Pattern(regexp = "^$|^https?://.+", message = "URL must be a valid http(s) URL or empty")
        @Size(max = 500)
        private String bookingUrl;

        @Pattern(regexp = "^$|^https?://.+", message = "URL must be a valid http(s) URL or empty")
        @Size(max = 500)
        private String therapistPhotoUrl;

        private Boolean announcementEnabled;

        @Size(max = 300)
        private String announcementText;

        @Size(max = 150)
        private String heroHeadline;

        @Size(max = 300)
        private String heroSubheadline;

        @Size(max = 2000)
        private String therapistBio;

        @Size(max = 150)
        private String seoTitle;

        @Size(max = 300)
        private String seoDescription;

        private List<String> insurancePlans;
    }
}
