package com.inversionesflash.api.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

/** RF3, RF4, CU004 */
@Data
public class ContratoRequest {

    @NotNull(message = "Debe seleccionar el cliente")
    private Integer idCliente;

    @NotNull(message = "Debe seleccionar la garantia que respalda el prestamo")
    private Integer idGarantia;

    @NotNull(message = "Debe indicar la sede que emite el contrato")
    private Integer idSede;

    @NotNull(message = "El monto del prestamo es obligatorio")
    @DecimalMin(value = "0.01", message = "El monto debe ser mayor que cero")
    @Digits(integer = 10, fraction = 2, message = "El monto admite maximo 2 decimales")
    private BigDecimal monto;

    @NotNull(message = "La tasa de interes es obligatoria")
    @DecimalMin(value = "0.00", message = "La tasa no puede ser negativa")
    @DecimalMax(value = "100.00", message = "La tasa no puede superar el 100%")
    @Digits(integer = 3, fraction = 2, message = "La tasa admite maximo 2 decimales")
    private BigDecimal tasa;

    @NotNull(message = "El plazo es obligatorio")
    @Min(value = 1, message = "El plazo minimo es 1 mes")
    @Max(value = 60, message = "El plazo maximo es 60 meses")
    private Integer plazoMeses;

    /** Opcional: si no se envia, se usa la fecha del dia. */
    private LocalDate fechaEmision;
}
