package com.peakkineticspt.config;

import org.springframework.boot.autoconfigure.condition.ConditionalOnMissingBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.client.RestClient;

@Configuration
public class RestClientConfig {

    /**
     * Explicit builder bean. Spring Boot 4's modular layout keeps the
     * {@code RestClient.Builder} auto-configuration in the
     * {@code spring-boot-restclient} module, which is not on this
     * classpath (only {@code spring-boot-starter-webmvc} is), so relying
     * on auto-configuration leaves every {@code RestClient.Builder}
     * injection unsatisfied and the application context fails to load.
     * {@code @ConditionalOnMissingBean} lets Boot's auto-configuration
     * take over unchanged if that module is ever added.
     */
    @Bean
    @ConditionalOnMissingBean(RestClient.Builder.class)
    public RestClient.Builder restClientBuilder() {
        return RestClient.builder();
    }

    @Bean
    public RestClient restClient(RestClient.Builder builder) {
        return builder.build();
    }
}
