package com.inversionesflash.api.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

/** RF5, RF6, CU005 */
@Data
public class PagoRequest {

    @NotNull(message = "Debe seleccionar la cuota a pagar")
    private Integer idCuota;

    @NotNull(message = "El monto a pagar es obligatorio")
    @DecimalMin(value = "0.01", message = "El monto debe ser mayor que cero")
    @Digits(integer = 10, fraction = 2, message = "El monto admite maximo 2 decimales")
    private BigDecimal montoPagado;
}
