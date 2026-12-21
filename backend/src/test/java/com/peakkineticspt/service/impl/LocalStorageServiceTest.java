package com.peakkineticspt.service.impl;

import com.peakkineticspt.exception.ApiException;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class LocalStorageServiceTest {

    @TempDir
    Path tmp;

    LocalStorageService service;

    /** Minimal PNG signature + padding; enough for magic-byte detection. */
    private static final byte[] PNG_BYTES = new byte[]{
            (byte) 0x89, 'P', 'N', 'G', 0x0D, 0x0A, 0x1A, 0x0A, 0, 0, 0, 0};

    private static final byte[] PDF_BYTES = "%PDF-1.7\n%test".getBytes();

    @BeforeEach
    void init() {
        service = new LocalStorageService();
        ReflectionTestUtils.setField(service, "uploadDir", tmp.toString());

        MockHttpServletRequest req = new MockHttpServletRequest();
        req.setScheme("https");
        req.setServerName("api.peakkineticspt.com");
        req.setServerPort(443);
        RequestContextHolder.setRequestAttributes(new ServletRequestAttributes(req));
    }

    @Test
    void storeFile_writesToDiskAndReturnsUrl() throws Exception {
        MockMultipartFile file = new MockMultipartFile(
                "file", "report.pdf", "application/pdf", PDF_BYTES);

        String url = service.storeFile(file);

        assertThat(url).startsWith("https://api.peakkineticspt.com/uploads/");
        assertThat(url).endsWith(".pdf");

        Path stored = Files.list(tmp).findFirst().orElseThrow();
        assertThat(Files.readAllBytes(stored)).isEqualTo(PDF_BYTES);
    }

    @Test
    void traversalFilename_cannotEscapeUploadDir() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "../../etc/passwd.png", "image/png", PNG_BYTES);

        String url = service.storeFile(file);

        // Stored name is a server-generated UUID; the client filename is discarded.
        assertThat(url).matches(".*/uploads/[0-9a-f-]{36}\\.png");
        assertThat(tmp.resolve(Path.of(url).getFileName().toString())).exists();
    }

    @Test
    void htmlDisguisedAsImage_isRejected() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "evil.png", "image/png", "<script>alert(1)</script>".getBytes());

        assertThatThrownBy(() -> service.storeFile(file))
                .isInstanceOf(ApiException.class);
    }

    @Test
    void svgUpload_isRejected() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "icon.svg", "image/svg+xml",
                "<svg xmlns='http://www.w3.org/2000/svg'><script>alert(1)</script></svg>".getBytes());

        assertThatThrownBy(() -> service.storeFile(file))
                .isInstanceOf(ApiException.class);
    }

    @Test
    void mismatchedDeclaredType_isRejected() {
        MockMultipartFile file = new MockMultipartFile(
                "file", "photo.png", "image/jpeg", PNG_BYTES);

        assertThatThrownBy(() -> service.storeFile(file))
                .isInstanceOf(ApiException.class);
    }

    @Test
    void multipleUploadsSameName_yieldDifferentFiles() throws Exception {
        MockMultipartFile a = new MockMultipartFile("file", "x.png", "image/png", PNG_BYTES);
        MockMultipartFile b = new MockMultipartFile("file", "x.png", "image/png", PNG_BYTES);

        String urlA = service.storeFile(a);
        String urlB = service.storeFile(b);

        assertThat(urlA).isNotEqualTo(urlB);
        assertThat(Files.list(tmp).count()).isEqualTo(2);
    }
}
