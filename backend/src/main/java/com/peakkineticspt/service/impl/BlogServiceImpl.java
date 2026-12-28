package com.peakkineticspt.service.impl;

import com.peakkineticspt.dto.BlogDTOs;
import com.peakkineticspt.entity.BlogPost;
import com.peakkineticspt.entity.User;
import com.peakkineticspt.exception.ApiException;
import com.peakkineticspt.exception.ResourceNotFoundException;
import com.peakkineticspt.repository.BlogPostRepository;
import com.peakkineticspt.repository.UserRepository;
import com.peakkineticspt.service.IBlogService;
import io.opentelemetry.api.trace.Span;
import io.opentelemetry.api.trace.Tracer;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@Service
@Slf4j
public class BlogServiceImpl implements IBlogService {

    private final BlogPostRepository blogRepository;
    private final UserRepository userRepository;
    private final Tracer tracer;

    public BlogServiceImpl(BlogPostRepository blogRepository, UserRepository userRepository, Tracer tracer) {
        this.blogRepository = blogRepository;
        this.userRepository = userRepository;
        this.tracer = tracer;
    }

    @Value("${storage.upload-dir}")
    private String uploadDir;

    // Blog images go to R2 whenever it is configured (always, in prod —
    // ProdConfigGuard fails startup without all five R2_* secrets). The
    // local-disk path below is a dev-only fallback; it must never be the
    // production path, or uploads would land on ephemeral disk / a volume
    // we no longer mount.
    @Autowired(required = false)
    private R2StorageService r2Storage;

    @Override
    public Page<BlogDTOs.BlogResponse> getAllPosts(String status, String slug, Integer limit, Integer offset,
            String tags) {
        Span span = tracer.spanBuilder("blog.getAllPosts").startSpan();
        try {
            int page = Math.max(0, offset != null ? offset : 0);
            int size = Math.min(50, Math.max(1, limit != null ? limit : 10));
            PageRequest pageRequest = PageRequest.of(page, size);

            // Unauthenticated callers only ever see published posts, no
            // matter which status filter they pass. Drafts are admin-only.
            boolean authenticated = callerIsAuthenticated();
            String effectiveStatus = authenticated ? status : "published";

            Page<BlogPost> posts;

            if (slug != null && !slug.isBlank()) {
                BlogPost post = blogRepository.findBySlug(slug)
                        .orElseThrow(() -> new ResourceNotFoundException("Blog post not found"));
                if (!authenticated && !"published".equalsIgnoreCase(post.getStatus())) {
                    throw new ResourceNotFoundException("Blog post not found");
                }
                return Page.empty();
            } else if (tags != null && !tags.isBlank()) {
                List<String> tagList = Arrays.asList(tags.split(","));
                posts = authenticated && effectiveStatus != null && !"all".equalsIgnoreCase(effectiveStatus)
                        ? blogRepository.findByStatusAndTagsIn(effectiveStatus, tagList, pageRequest)
                        : authenticated
                                ? blogRepository.findByTagsIn(tagList, pageRequest)
                                : blogRepository.findByStatusAndTagsIn("published", tagList, pageRequest);
            } else if (effectiveStatus != null && !"all".equalsIgnoreCase(effectiveStatus)) {
                posts = blogRepository.findByStatus(effectiveStatus, pageRequest);
            } else {
                posts = blogRepository.findAll(pageRequest);
            }

            return posts.map(this::toResponse);
        } finally {
            span.end();
        }
    }

    @Override
    public BlogDTOs.BlogResponse getPostById(long id) {
        Span span = tracer.spanBuilder("blog.getById").startSpan();
        try {
            BlogPost post = blogRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Blog post not found"));
            if (!callerIsAuthenticated() && !"published".equalsIgnoreCase(post.getStatus())) {
                // Drafts are indistinguishable from missing posts publicly.
                throw new ResourceNotFoundException("Blog post not found");
            }
            return toResponse(post);
        } finally {
            span.end();
        }
    }

    @Override
    public BlogDTOs.BlogResponse getPostBySlug(String slug) {
        Span span = tracer.spanBuilder("blog.getBySlug").startSpan();
        try {
            BlogPost post = blogRepository.findBySlug(slug)
                    .orElseThrow(() -> new ResourceNotFoundException("Blog post not found"));
            if (!callerIsAuthenticated() && !"published".equalsIgnoreCase(post.getStatus())) {
                throw new ResourceNotFoundException("Blog post not found");
            }
            return toResponse(post);
        } finally {
            span.end();
        }
    }

    @Override
    @Transactional
    public BlogDTOs.BlogResponse createPost(BlogDTOs.CreateBlogRequest request, long authorId) {
        Span span = tracer.spanBuilder("blog.create").startSpan();
        try {
            if (blogRepository.existsBySlug(request.getSlug())) {
                throw new ApiException(HttpStatus.CONFLICT, "Slug already exists");
            }

            // Author is always the authenticated caller; the path authorId
            // is kept for API compatibility but never trusted (it would let
            // any admin publish under another admin's name).
            User author = currentUser()
                    .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Author not found"));

            String excerpt = request.getExcerpt();
            if (excerpt == null || excerpt.isBlank()) {
                excerpt = generateExcerpt(request.getContent());
            }

            BlogPost post = BlogPost.builder()
                    .title(request.getTitle())
                    .slug(request.getSlug())
                    .excerpt(excerpt)
                    .content(request.getContent())
                    .featuredImage(request.getFeaturedImage())
                    .status(request.getStatus())
                    .tags(String.join(",", request.getTags()))
                    .author(author)
                    .publishedAt("published".equals(request.getStatus()) ? LocalDateTime.now() : null)
                    .build();

            post = blogRepository.save(post);

            span.setAttribute("blog.id", post.getId());
            span.setAttribute("blog.slug", post.getSlug());

            return toResponse(post);
        } finally {
            span.end();
        }
    }

    @Override
    @Transactional
    public BlogDTOs.BlogResponse updatePost(long id, BlogDTOs.CreateBlogRequest request) {
        Span span = tracer.spanBuilder("blog.update").startSpan();
        try {
            BlogPost post = blogRepository.findById(id)
                    .orElseThrow(() -> new ResourceNotFoundException("Blog post not found"));

            if (!post.getSlug().equals(request.getSlug()) && blogRepository.existsBySlug(request.getSlug())) {
                throw new ApiException(HttpStatus.CONFLICT, "Slug already exists");
            }

            post.setTitle(request.getTitle());
            post.setSlug(request.getSlug());
            post.setExcerpt(
                    request.getExcerpt() != null ? request.getExcerpt() : generateExcerpt(request.getContent()));
            post.setContent(request.getContent());
            post.setFeaturedImage(request.getFeaturedImage());
            post.setStatus(request.getStatus());
            post.setTags(String.join(",", request.getTags()));

            if ("published".equals(request.getStatus()) && post.getPublishedAt() == null) {
                post.setPublishedAt(LocalDateTime.now());
            }

            post = blogRepository.save(post);

            span.setAttribute("blog.id", id);

            return toResponse(post);
        } finally {
            span.end();
        }
    }

    @Override
    @Transactional
    public void deletePost(long id) {
        Span span = tracer.spanBuilder("blog.delete").startSpan();
        try {
            if (!blogRepository.existsById(id)) {
                throw new ResourceNotFoundException("Blog post not found");
            }

            blogRepository.deleteById(id);
            span.setAttribute("blog.id", id);
        } finally {
            span.end();
        }
    }

    @Override
    public String uploadImage(MultipartFile file) {
        Span span = tracer.spanBuilder("blog.uploadImage").startSpan();
        try {
            if (file.getSize() > 5 * 1024 * 1024) { // 5MB
                throw new ApiException(HttpStatus.PAYLOAD_TOO_LARGE, "File size exceeds 5MB limit");
            }

            if (r2Storage != null && r2Storage.isConfigured()) {
                String url = r2Storage.storeFile(file, true);
                span.setAttribute("image.size", file.getSize());
                return url;
            }

            // Extension/content-type/magic-bytes allowlist; the stored
            // extension comes from the detected type, never the filename.
            UploadValidator.ValidatedUpload validated = UploadValidator.validate(file, true);
            String filename = UUID.randomUUID() + "." + validated.extension();

            // Save file
            Path uploadPath = Paths.get(uploadDir, "blog", "images");
            Files.createDirectories(uploadPath);

            Path filePath = uploadPath.resolve(filename).normalize();
            if (!filePath.startsWith(uploadPath.normalize())) {
                throw new ApiException("Invalid file path");
            }
            Files.copy(file.getInputStream(), filePath);

            String url = ServletUriComponentsBuilder
                    .fromCurrentContextPath()
                    .path("/uploads/blog/images/")
                    .path(filename)
                    .toUriString();

            span.setAttribute("image.filename", filename);
            span.setAttribute("image.size", file.getSize());

            return url;
        } catch (IOException e) {
            log.error("Failed to upload image", e);
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "Failed to upload image");
        } finally {
            span.end();
        }
    }

    private boolean callerIsAuthenticated() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null && auth.isAuthenticated()
                && !"anonymousUser".equals(auth.getPrincipal());
    }

    private java.util.Optional<User> currentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !auth.isAuthenticated()) {
            return java.util.Optional.empty();
        }
        String email = auth.getName();
        return email == null ? java.util.Optional.empty() : userRepository.findByEmail(email);
    }

    private String generateExcerpt(String content) {
        String plainText = content.replaceAll("#", "").replaceAll("\\*", "").trim();
        return plainText.length() > 300 ? plainText.substring(0, 297) + "..." : plainText;
    }

    private BlogDTOs.BlogResponse toResponse(BlogPost post) {
        return BlogDTOs.BlogResponse.builder()
                .id(post.getId())
                .title(post.getTitle())
                .slug(post.getSlug())
                .excerpt(post.getExcerpt())
                .content(post.getContent())
                .featuredImage(post.getFeaturedImage())
                .status(post.getStatus())
                .tags(Arrays.stream(post.getTags().split(",")).toList())
                .author(post.getAuthor() != null ? BlogDTOs.AuthorInfo.builder()
                        .id(post.getAuthor().getId())
                        .name(post.getAuthor().getFullName())
                        .build() : null)
                .publishedAt(post.getPublishedAt())
                .createdAt(post.getCreatedAt())
                .updatedAt(post.getUpdatedAt())
                .build();
    }

}