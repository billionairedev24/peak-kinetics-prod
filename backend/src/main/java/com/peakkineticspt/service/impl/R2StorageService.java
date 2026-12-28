package com.peakkineticspt.service.impl;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.S3Configuration;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.PresignedPutObjectRequest;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.PreDestroy;
import java.io.IOException;
import java.net.URI;
import java.time.Duration;
import java.util.Map;
import java.util.UUID;

/**
 * Cloudflare R2 storage. R2 speaks the S3 API; we use the AWS SDK pointed at
 * the R2 endpoint. Active in profiles where R2 secrets are provided. The
 * controller decides whether to use this or the local fallback.
 */
@Slf4j
@Service
@Profile("!test")
public class R2StorageService {

    @Value("${r2.endpoint:}")
    private String endpoint;

    @Value("${r2.access-key-id:}")
    private String accessKeyId;

    @Value("${r2.secret-access-key:}")
    private String secretAccessKey;

    @Value("${r2.bucket:}")
    private String bucket;

    @Value("${r2.public-base-url:}")
    private String publicBaseUrl;

    private S3Client client;
    private S3Presigner presigner;

    @PostConstruct
    void init() {
        if (!isConfigured()) {
            log.info("R2 not configured (r2.endpoint blank). Using local storage fallback.");
            return;
        }
        AwsBasicCredentials creds = AwsBasicCredentials.create(accessKeyId, secretAccessKey);
        S3Configuration s3Cfg = S3Configuration.builder().pathStyleAccessEnabled(true).build();
        this.client = S3Client.builder()
                .endpointOverride(URI.create(endpoint))
                .region(Region.of("auto"))
                .credentialsProvider(StaticCredentialsProvider.create(creds))
                .serviceConfiguration(s3Cfg)
                .build();
        this.presigner = S3Presigner.builder()
                .endpointOverride(URI.create(endpoint))
                .region(Region.of("auto"))
                .credentialsProvider(StaticCredentialsProvider.create(creds))
                .serviceConfiguration(s3Cfg)
                .build();
        log.info("R2 storage configured for bucket={}", bucket);
    }

    @PreDestroy
    void shutdown() {
        if (client != null) client.close();
        if (presigner != null) presigner.close();
    }

    public boolean isConfigured() {
        // All five settings are required: a blank secret fails credential
        // creation at upload time, and a blank public base URL would mint
        // broken file URLs. Partial config must fall back to local storage.
        return endpoint != null && !endpoint.isBlank()
                && accessKeyId != null && !accessKeyId.isBlank()
                && secretAccessKey != null && !secretAccessKey.isBlank()
                && bucket != null && !bucket.isBlank()
                && publicBaseUrl != null && !publicBaseUrl.isBlank();
    }

    /** Direct upload from server (small admin uploads). Returns the public URL. */
    public String storeFile(MultipartFile file) throws IOException {
        return store(file, false, "");
    }

    /** Blog image upload (images only), stored under the blog/images/ prefix. */
    public String storeBlogImage(MultipartFile file) throws IOException {
        return store(file, true, "blog/images/");
    }

    private String store(MultipartFile file, boolean imagesOnly, String prefix) throws IOException {
        UploadValidator.ValidatedUpload validated = UploadValidator.validate(file, imagesOnly);
        String key = prefix + UUID.randomUUID() + "." + validated.extension();
        PutObjectRequest req = PutObjectRequest.builder()
                .bucket(bucket)
                .key(key)
                .contentType(validated.contentType())
                .build();
        client.putObject(req, RequestBody.fromInputStream(file.getInputStream(), file.getSize()));
        return toPublicUrl(key);
    }

    /**
     * Issue a presigned PUT URL the browser can upload to directly.
     * Returns { uploadUrl, publicUrl, key }.
     *
     * <p>The declared type must be on the upload allowlist and consistent
     * with the filename extension; the object is stored under a UUID key
     * with the allowlisted content type. When the client declares a size,
     * it is bound into the signature so R2 rejects larger bodies.
     */
    public Map<String, String> presignPut(String filename, String contentType, Long sizeBytes, Duration ttl) {
        UploadValidator.ValidatedUpload validated = UploadValidator.validateDeclared(filename, contentType, false);
        if (sizeBytes != null && (sizeBytes <= 0 || sizeBytes > MAX_PRESIGN_BYTES)) {
            throw new com.peakkineticspt.exception.ApiException(
                    org.springframework.http.HttpStatus.PAYLOAD_TOO_LARGE,
                    "File exceeds the 25MB upload limit");
        }
        String key = UUID.randomUUID() + "." + validated.extension();
        PutObjectRequest.Builder reqBuilder = PutObjectRequest.builder()
                .bucket(bucket)
                .key(key)
                .contentType(validated.contentType());
        if (sizeBytes != null) {
            reqBuilder.contentLength(sizeBytes);
        }
        PutObjectRequest req = reqBuilder.build();
        PresignedPutObjectRequest signed = presigner.presignPutObject(b -> b
                .signatureDuration(ttl)
                .putObjectRequest(req));
        return Map.of(
                "uploadUrl", signed.url().toString(),
                "publicUrl", toPublicUrl(key),
                "key", key);
    }

    private static final long MAX_PRESIGN_BYTES = 25L * 1024 * 1024;

    private String toPublicUrl(String key) {
        if (publicBaseUrl != null && !publicBaseUrl.isBlank()) {
            return publicBaseUrl.replaceAll("/$", "") + "/" + key;
        }
        return endpoint + "/" + bucket + "/" + key;
    }
}
