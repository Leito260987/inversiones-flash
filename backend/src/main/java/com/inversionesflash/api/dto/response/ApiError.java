package com.inversionesflash.api.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.http.HttpStatus;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

/**
 * RNF5 - Cuerpo de error uniforme. El interceptor de Angular lo lee para mostrar
 * el mensaje con SweetAlert2 sin tener que interpretar formatos distintos por endpoint.
 */
@Getter @Builder @NoArgsConstructor @AllArgsConstructor
public class ApiError {

    private LocalDateTime timestamp;
    private int status;
    private String error;
    private String mensaje;
    private String ruta;
    /** Errores de validacion campo -> descripcion (Bean Validation). */
    private Map<String, String> campos;
    private List<String> detalles;

    public static ApiError de(HttpStatus status, String mensaje, String ruta) {
        return ApiError.builder()
                .timestamp(LocalDateTime.now())
                .status(status.value())
                .error(status.getReasonPhrase())
                .mensaje(mensaje)
                .ruta(ruta)
                .build();
    }
}
