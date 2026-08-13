package com.inversionesflash.api.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

/** RF8 - nunca expone el hash de la contrasena. */
@Data @Builder
public class UsuarioResponse {
    private Integer idUsuario;
    private String usuario;
    private String nombreCompleto;
    private Integer idRol;
    private String rol;
    private Integer idSede;
    private String sede;
    private String estado;
    private LocalDateTime fechaCreacion;
}
