package com.vishwasresort.vishwas_resort_backend.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class WebConfig implements WebMvcConfigurer {

    private final AuthInterceptor authInterceptor;

    // Comma-separated list of allowed frontend origins. Defaults to the
    // local Vite dev server; set CORS_ALLOWED_ORIGINS in production to your
    // real frontend domain(s), e.g.
    // CORS_ALLOWED_ORIGINS=https://www.vishwasresort.com,https://vishwasresort.com
    @Value("${app.cors.allowed-origins:http://localhost:5173}")
    private String allowedOrigins;

    public WebConfig(AuthInterceptor authInterceptor) {
        this.authInterceptor = authInterceptor;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins(allowedOrigins.split("\\s*,\\s*"))
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        // Only review media is exposed publicly (needed so <img>/<video> tags
        // on the review wall and admin queue can load it). Deliberately do
        // NOT add a mapping for uploads/identity-documents - those must stay
        // private, guest ID documents should never be reachable by URL.
        registry.addResourceHandler("/uploads/reviews/**")
                .addResourceLocations("file:uploads/reviews/");
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        // Guards every request - see AuthInterceptor for the public/admin/
        // authenticated-only rules.
        registry.addInterceptor(authInterceptor).addPathPatterns("/**");
    }
}
