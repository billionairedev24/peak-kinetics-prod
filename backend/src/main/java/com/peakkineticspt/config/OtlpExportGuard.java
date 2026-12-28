package com.peakkineticspt.config;

import org.springframework.boot.EnvironmentPostProcessor;
import org.springframework.boot.SpringApplication;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.util.Map;

/**
 * Keeps Grafana OTLP exporters off unless they are fully configured.
 *
 * <p>Dec 27, 2026: production logs filled with OTLP 401s
 * ("authentication error: no credentials provided") because
 * GRAFANA_OTLP_ENABLED was true while GRAFANA_OTLP_AUTH was blank.
 * Exporters now require all three: enabled=true, a non-blank endpoint,
 * and a non-blank Authorization value. Anything less disables metrics,
 * tracing, and log export instead of erroring every publish cycle.
 */
public class OtlpExportGuard implements EnvironmentPostProcessor {

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        boolean enabled = environment.getProperty("GRAFANA_OTLP_ENABLED", Boolean.class, false);
        String endpoint = environment.getProperty("GRAFANA_OTLP_ENDPOINT", "");
        String auth = environment.getProperty("GRAFANA_OTLP_AUTH", "");
        boolean configured = enabled && !endpoint.isBlank() && !auth.isBlank();
        if (!configured) {
            environment.getPropertySources().addFirst(new MapPropertySource(
                    "otlpExportGuard",
                    Map.of(
                            "management.tracing.export.otlp.enabled", false,
                            "management.logging.export.otlp.enabled", false,
                            "management.otlp.metrics.export.enabled", false)));
        }
    }
}
