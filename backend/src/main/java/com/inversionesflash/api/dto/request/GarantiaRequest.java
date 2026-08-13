package com.inversionesflash.api.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;

/** RF2, CU003 */
@Data
public class GarantiaRequest {

    @NotNull(message = "Debe seleccionar el cliente propietario de la garantia")
    private Integer idCliente;

    @NotBlank(message = "El tipo de garantia es obligatorio")
    @Size(max = 50, message = "El tipo admite maximo 50 caracteres")
    private String tipo;

    @Size(max = 255, message = "La descripcion admite maximo 255 caracteres")
    private String descripcion;

    @NotNull(message = "El valor de tasacion es obligatorio")
    @DecimalMin(value = "0.01", message = "El valor debe ser mayor que cero")
    @Digits(integer = 10, fraction = 2, message = "El valor admite maximo 2 decimales")
    private BigDecimal valor;
}
