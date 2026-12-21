package com.peakkineticspt.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class RestClientConfig {

    /**
     * Built from Boot's auto-configured builder so the client picks up
     * observation (tracing) and any {@code RestClientCustomizer} beans
     * (e.g. the SSRF-hardening {@code InetAddressFilter} support added in
     * Boot 4.1) instead of a bare {@code RestClient.create()}.
     */
    @Bean
    public RestClient restClient(RestClient.Builder builder) {
        return builder.build();
    }
}
