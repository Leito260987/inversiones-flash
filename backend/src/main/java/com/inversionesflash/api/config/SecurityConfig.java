package com.inversionesflash.api.config;

import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;

/**
 * RNF1, RNF8 - Cadena de filtros sin estado (STATELESS) con autorizacion por rol.
 *
 * Mapa de acceso (seccion 2.2 de la especificacion):
 *   /auth/login              publico
 *   /clientes, /garantias    ANALISTA
 *   /contratos               ANALISTA (POST/PUT) - CAJERO puede leer el cronograma
 *   /pagos                   CAJERO
 *   /consultas               ANALISTA, CAJERO
 *   /reportes                ANALISTA, ADMINISTRADOR
 *   /usuarios, /auditoria    ADMINISTRADOR
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtAuthFilter jwtAuthFilter;
    private final RestAuthenticationEntryPoint authenticationEntryPoint;
    private final RestAccessDeniedHandler accessDeniedHandler;
    private final AppProperties props;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(AbstractHttpConfigurer::disable)          // API stateless: no hay cookies de sesion
            .cors(Customizer.withDefaults())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .exceptionHandling(e -> e
                    .authenticationEntryPoint(authenticationEntryPoint)   // 401 en JSON
                    .accessDeniedHandler(accessDeniedHandler))            // 403 en JSON
            .authorizeHttpRequests(auth -> auth
                    .requestMatchers("/auth/login", "/auth/refresh").permitAll()
                    .requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
                    .requestMatchers("/actuator/health").permitAll()

                    // CU008, CU009 - exclusivo del administrador
                    .requestMatchers("/usuarios/**").hasRole("ADMINISTRADOR")
                    .requestMatchers("/auditoria/**").hasRole("ADMINISTRADOR")

                    // CU007 - reportes
                    .requestMatchers("/reportes/**").hasAnyRole("ANALISTA", "ADMINISTRADOR")

                    // CU006 - busqueda global
                    .requestMatchers("/consultas/**").hasAnyRole("ANALISTA", "CAJERO", "ADMINISTRADOR")

                    // CU002, CU003
                    .requestMatchers("/clientes/**").hasAnyRole("ANALISTA", "ADMINISTRADOR")
                    .requestMatchers("/garantias/**").hasAnyRole("ANALISTA", "ADMINISTRADOR")

                    // CU004 - el cajero necesita leer el cronograma para cobrar
                    .requestMatchers(HttpMethod.GET, "/contratos/**")
                        .hasAnyRole("ANALISTA", "CAJERO", "ADMINISTRADOR")
                    .requestMatchers("/contratos/**").hasAnyRole("ANALISTA", "ADMINISTRADOR")

                    // CU005
                    .requestMatchers("/pagos/**").hasAnyRole("CAJERO", "ADMINISTRADOR")

                    .requestMatchers("/catalogos/**").authenticated()
                    .anyRequest().authenticated())
            .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    /** RF8 - las contrasenas se almacenan hasheadas con BCrypt, nunca en texto plano. */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(10);
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration cfg = new CorsConfiguration();
        cfg.setAllowedOrigins(Arrays.asList(props.getCors().getAllowedOrigins().split(",")));
        cfg.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"));
        cfg.setAllowedHeaders(List.of("*"));
        cfg.setExposedHeaders(List.of("Content-Disposition"));
        cfg.setAllowCredentials(true);
        cfg.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", cfg);
        return source;
    }
}
