package com.inversionesflash.api.dto.response;

import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data @Builder
public class ClienteResponse {
    private Integer idCliente;
    private String dni;
    private String nombres;
    private String apellidos;
    private String nombreCompleto;
    private String telefono;
    private String email;
    private String direccion;
    private String estado;
    private LocalDateTime fechaRegistro;
}
