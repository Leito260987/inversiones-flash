package com.inversionesflash.api.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

/** RF10, CU009 */
@Data @Builder
public class AuditoriaResponse {
    private Integer idAuditoria;
    private Integer idUsuario;
    private String usuario;
    private String rol;
    private String accion;
    private String tablaAfectada;
    private Integer idRegistro;
    private String detalle;
    private LocalDateTime fechaHora;
}
