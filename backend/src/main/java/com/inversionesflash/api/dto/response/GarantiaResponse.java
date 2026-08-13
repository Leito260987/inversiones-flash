package com.inversionesflash.api.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder
public class GarantiaResponse {
    private Integer idGarantia;
    private Integer idCliente;
    private String dniCliente;
    private String nombreCliente;
    private String tipo;
    private String descripcion;
    private BigDecimal valor;
    private String estado;
    private LocalDateTime fechaIngreso;
}
