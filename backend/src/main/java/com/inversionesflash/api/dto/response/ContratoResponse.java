package com.inversionesflash.api.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/** RF3, RF4 - CU004 */
@Data @Builder
public class ContratoResponse {
    private Integer idContrato;
    private String numeroContrato;
    private Integer idCliente;
    private String dniCliente;
    private String nombreCliente;
    private Integer idGarantia;
    private String descripcionGarantia;
    private BigDecimal valorGarantia;
    private Integer idSede;
    private String sede;
    private String analista;
    private BigDecimal monto;
    private BigDecimal tasa;
    private Integer plazoMeses;
    private LocalDate fechaEmision;
    private String estado;
    private BigDecimal totalInteres;
    private BigDecimal totalAPagar;
    private BigDecimal saldoPendiente;
    private List<CuotaResponse> cronograma;
}
