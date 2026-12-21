package com.peakkineticspt.service.impl;

import com.peakkineticspt.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.util.Map;

/**
 * Server-side upload validation shared by every upload path (multipart,
 * R2 direct, R2 presigned, blog images).
 *
 * <p>Rules:
 * <ul>
 *   <li>Allowlist only: JPEG/PNG/WebP/GIF/AVIF images, MP4/WebM video, PDF.
 *       SVG is deliberately excluded — it is scriptable XML and a stored-XSS
 *       vector when served from the site origin.</li>
 *   <li>The stored extension and content type are derived from the detected
 *       type, never from the client-supplied filename or Content-Type.</li>
 *   <li>For byte-carrying uploads the file's magic bytes must match the
 *       declared type, so an HTML file renamed to .png is rejected.</li>
 * </ul>
 */
public final class UploadValidator {

    public record ValidatedUpload(String extension, String contentType) {}

    private static final Map<String, String> IMAGE_TYPES = Map.of(
            "image/jpeg", "jpg",
            "image/png", "png",
            "image/webp", "webp",
            "image/gif", "gif",
            "image/avif", "avif");

    private static final Map<String, String> OTHER_TYPES = Map.of(
            "video/mp4", "mp4",
            "video/webm", "webm",
            "application/pdf", "pdf");

    private static final Map<String, String> EXTENSION_TO_TYPE = Map.of(
            "jpg", "image/jpeg", "jpeg", "image/jpeg",
            "png", "image/png", "webp", "image/webp",
            "gif", "image/gif", "avif", "image/avif",
            "mp4", "video/mp4", "webm", "video/webm",
            "pdf", "application/pdf");

    private UploadValidator() {}

    /** Validate an uploaded file's bytes, declared type, and filename extension. */
    public static ValidatedUpload validate(MultipartFile file, boolean imagesOnly) {
        if (file == null || file.isEmpty()) {
            throw new ApiException("File is empty");
        }
        String detected = detectType(readHead(file));
        if (detected == null) {
            throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                    "Unsupported file type. Allowed: JPG, PNG, WebP, GIF, AVIF"
                            + (imagesOnly ? " images." : ", MP4, WebM, PDF."));
        }
        if (imagesOnly && !IMAGE_TYPES.containsKey(detected)) {
            throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "File must be an image");
        }
        String declared = normalize(file.getContentType());
        if (declared != null && !declared.equals(detected)
                && !("image/jpeg".equals(detected) && "image/jpg".equals(declared))) {
            throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                    "File content does not match its declared type");
        }
        return new ValidatedUpload(extensionFor(detected), detected);
    }

    /**
     * Validate a presigned-upload request, where the bytes go straight to
     * object storage and cannot be sniffed. The declared content type must
     * be on the allowlist and consistent with the filename extension; the
     * stored object gets the allowlisted content type regardless of what
     * the client later sends (R2 serves the type bound into the signature).
     */
    public static ValidatedUpload validateDeclared(String filename, String contentType, boolean imagesOnly) {
        String declared = normalize(contentType);
        String ext = extensionOf(filename);
        String byExtension = ext == null ? null : EXTENSION_TO_TYPE.get(ext);
        String resolved = declared != null && isAllowed(declared, imagesOnly) ? declared : byExtension;
        if (resolved == null || !isAllowed(resolved, imagesOnly)
                || (declared != null && byExtension != null && !declared.equals(byExtension))) {
            throw new ApiException(HttpStatus.UNSUPPORTED_MEDIA_TYPE,
                    "Unsupported file type. Allowed: JPG, PNG, WebP, GIF, AVIF"
                            + (imagesOnly ? " images." : ", MP4, WebM, PDF."));
        }
        return new ValidatedUpload(extensionFor(resolved), resolved);
    }

    private static boolean isAllowed(String contentType, boolean imagesOnly) {
        return IMAGE_TYPES.containsKey(contentType)
                || (!imagesOnly && OTHER_TYPES.containsKey(contentType));
    }

    private static String extensionFor(String contentType) {
        String ext = IMAGE_TYPES.get(contentType);
        return ext != null ? ext : OTHER_TYPES.get(contentType);
    }

    private static String normalize(String contentType) {
        if (contentType == null) return null;
        String base = contentType.split(";")[0].trim().toLowerCase();
        return base.isBlank() ? null : base;
    }

    private static String extensionOf(String filename) {
        if (filename == null) return null;
        int dot = filename.lastIndexOf('.');
        if (dot < 0 || dot == filename.length() - 1) return null;
        return filename.substring(dot + 1).toLowerCase();
    }

    private static byte[] readHead(MultipartFile file) {
        try (InputStream in = file.getInputStream()) {
            return in.readNBytes(16);
        } catch (IOException e) {
            throw new ApiException("Could not read uploaded file");
        }
    }

    private static String detectType(byte[] b) {
        if (b.length >= 3 && (b[0] & 0xFF) == 0xFF && (b[1] & 0xFF) == 0xD8 && (b[2] & 0xFF) == 0xFF) {
            return "image/jpeg";
        }
        if (b.length >= 8 && (b[0] & 0xFF) == 0x89 && b[1] == 'P' && b[2] == 'N' && b[3] == 'G'
                && (b[4] & 0xFF) == 0x0D && (b[5] & 0xFF) == 0x0A) {
            return "image/png";
        }
        if (b.length >= 6 && b[0] == 'G' && b[1] == 'I' && b[2] == 'F' && b[3] == '8') {
            return "image/gif";
        }
        if (b.length >= 12 && b[0] == 'R' && b[1] == 'I' && b[2] == 'F' && b[3] == 'F'
                && b[8] == 'W' && b[9] == 'E' && b[10] == 'B' && b[11] == 'P') {
            return "image/webp";
        }
        if (b.length >= 12 && b[4] == 'f' && b[5] == 't' && b[6] == 'y' && b[7] == 'p') {
            String brand = new String(b, 8, 4);
            if (brand.startsWith("avif") || brand.startsWith("avis") || brand.startsWith("mif")) {
                return "image/avif";
            }
            return "video/mp4";
        }
        if (b.length >= 4 && (b[0] & 0xFF) == 0x1A && (b[1] & 0xFF) == 0x45
                && (b[2] & 0xFF) == 0xDF && (b[3] & 0xFF) == 0xA3) {
            return "video/webm";
        }
        if (b.length >= 4 && b[0] == '%' && b[1] == 'P' && b[2] == 'D' && b[3] == 'F') {
            return "application/pdf";
        }
        return null;
    }
}
