package com.inversionesflash.api.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

/** RF4 - fila del cronograma que consume el modal de Angular. */
@Data @Builder
public class CuotaResponse {
    private Integer idCuota;
    private Integer idContrato;
    private Integer numCuota;
    private LocalDate fechaVenc;
    private BigDecimal montoCuota;
    private BigDecimal amortizacion;
    private BigDecimal interes;
    private BigDecimal saldoCapital;
    private BigDecimal saldoPendiente;
    private String estado;
    private Integer diasAtraso;
    private BigDecimal moraEstimada;
}
