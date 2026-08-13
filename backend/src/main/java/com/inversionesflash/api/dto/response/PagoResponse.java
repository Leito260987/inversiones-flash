package com.inversionesflash.api.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** RF5, RF6 - constancia que el frontend imprime como recibo. */
@Data @Builder
public class PagoResponse {
    private Integer idPago;
    private String numeroRecibo;
    private Integer idCuota;
    private Integer numCuota;
    private String numeroContrato;
    private String nombreCliente;
    private BigDecimal montoCuota;
    private BigDecimal montoPagado;
    private BigDecimal moraAplicada;
    private Integer diasAtraso;
    private BigDecimal saldoCuota;
    private String estadoCuota;
    private String estadoContrato;
    private String cajero;
    private LocalDateTime fechaPago;
}
