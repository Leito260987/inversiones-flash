package com.inversionesflash.api.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

/** Enlaza el bloque "app" de application.yml. */
@Component
@ConfigurationProperties(prefix = "app")
@Getter @Setter
public class AppProperties {

    private Jwt jwt = new Jwt();
    private Cors cors = new Cors();
    private Mora mora = new Mora();

    @Getter @Setter
    public static class Jwt {
        private String secret;
        private long expirationMinutes = 60;
        private String issuer = "inversiones-flash";
    }

    @Getter @Setter
    public static class Cors {
        private String allowedOrigins = "http://localhost:4200";
    }

    /** RF6 - parametros del calculo de mora. */
    @Getter @Setter
    public static class Mora {
        private BigDecimal tasaDiaria = new BigDecimal("0.10");
        private int diasGracia = 3;
    }
}
