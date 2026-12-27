package com.peakkineticspt.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

/**
 * Singleton row (id = 1) holding the clinic facts the public site renders:
 * name, address, phone, WhatsApp, email, and hours. Edited from
 * Admin → Site Settings; read by the frontend via GET /api/site-settings.
 */
@Entity
@Table(name = "site_settings")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SiteSettings {

    public static final Long SINGLETON_ID = 1L;

    @Id
    private Long id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(nullable = false, length = 100)
    private String shortName;

    @Column(nullable = false, length = 150)
    private String tagline;

    @Column(nullable = false, length = 150)
    private String practitionerName;

    /** Comma-separated specialty labels, e.g. "Orthopedics,Vestibular,Sports". */
    @Column(nullable = false, columnDefinition = "TEXT")
    private String specialties;

    @Column(nullable = false, length = 200)
    private String streetAddress;

    @Column(nullable = false, length = 100)
    private String city;

    @Column(nullable = false, length = 50)
    private String region;

    @Column(nullable = false, length = 20)
    private String postalCode;

    @Column(nullable = false, length = 10)
    private String country;

    @Column(nullable = false, length = 30)
    private String phoneDisplay;

    @Column(nullable = false, length = 20)
    private String phoneE164;

    @Column(nullable = false, length = 20)
    private String whatsappNumber;

    @Column(nullable = false, length = 150)
    private String email;

    /** Google "write a review" link; null until set in Admin → Site Settings. */
    @Column(length = 500)
    private String googleReviewUrl;

    /** Google Business Profile / Maps listing link; null until set in admin. */
    @Column(length = 500)
    private String googleBusinessUrl;

    @Column(nullable = false, length = 100)
    private String hoursWeekday;

    @Column(nullable = false, length = 100)
    private String hoursSaturday;

    @Column(nullable = false, length = 100)
    private String hoursSunday;

    /** 24h "HH:mm" values for schema.org openingHoursSpecification (Mon-Fri). */
    @Column(nullable = false, length = 5)
    private String hoursWeekdayOpens;

    @Column(nullable = false, length = 5)
    private String hoursWeekdayCloses;

    /** Mobile (home-visit) arm: when false the site hides all home-visit content. */
    @Column(name = "mobile_enabled", nullable = false)
    private Boolean mobileEnabled;

    /** Comma-separated home-visit towns, e.g. "Round Rock,Georgetown,Austin". */
    @Column(name = "mobile_service_areas", nullable = false, columnDefinition = "TEXT")
    private String mobileServiceAreas;

    /** Short patient-facing note shown with home-visit content. */
    @Column(name = "mobile_home_visit_note", length = 500)
    private String mobileHomeVisitNote;

    @Column(name="facebook_url", length=500)
    private String facebookUrl;

    @Column(name="instagram_url", length=500)
    private String instagramUrl;

    @Column(name="linkedin_url", length=500)
    private String linkedinUrl;

    @Column(name="x_url", length=500)
    private String xUrl;

    @Column(name="youtube_url", length=500)
    private String youtubeUrl;

    @Column(name="tiktok_url", length=500)
    private String tiktokUrl;

    @Column(name="booking_url", length=500)
    private String bookingUrl;

    @Column(name="therapist_photo_url", length=500)
    private String therapistPhotoUrl;

    @Column(name="announcement_enabled")
    private Boolean announcementEnabled;

    @Column(name="announcement_text", length=300)
    private String announcementText;

    @Column(name="hero_headline", length=150)
    private String heroHeadline;

    @Column(name="hero_subheadline", length=300)
    private String heroSubheadline;

    @Column(name="therapist_bio", length=2000)
    private String therapistBio;

    @Column(name="seo_title", length=150)
    private String seoTitle;

    @Column(name="seo_description", length=300)
    private String seoDescription;

    /** Comma-separated accepted insurance plans. */
    @Column(name="insurance_plans", columnDefinition="TEXT")
    private String insurancePlans;

    @UpdateTimestamp
    private LocalDateTime updatedAt;
}
