package com.inversionesflash.api.dto.response;

import lombok.Builder;
import lombok.Data;

/** CU001 - Lo que el AuthService de Angular guarda tras el login. */
@Data @Builder
public class LoginResponse {
    private String token;
    private String tipo;
    private long expiraEnSegundos;
    private Integer idUsuario;
    private String usuario;
    private String nombreCompleto;
    private String rol;
    private Integer idSede;
    private String sede;
}
