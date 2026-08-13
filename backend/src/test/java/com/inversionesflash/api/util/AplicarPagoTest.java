package com.inversionesflash.api.util;

import com.inversionesflash.api.entity.CronogramaPago;
import com.inversionesflash.api.entity.enums.EstadoCuota;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertEquals;

/** RF5 - Actualizacion del saldo de la cuota en tiempo real. */
class AplicarPagoTest {

    private CronogramaPago cuota(String monto, LocalDate vencimiento) {
        return CronogramaPago.builder()
                .idCuota(1).numCuota(1)
                .fechaVenc(vencimiento)
                .montoCuota(new BigDecimal(monto))
                .amortizacion(new BigDecimal(monto))
                .interes(BigDecimal.ZERO)
                .saldoCapital(BigDecimal.ZERO)
                .saldoPendiente(new BigDecimal(monto))
                .estado(EstadoCuota.PENDIENTE)
                .build();
    }

    @Test
    @DisplayName("Un pago total deja la cuota PAGADA y sin saldo")
    void pagoTotal() {
        CronogramaPago c = cuota("295.53", LocalDate.now().plusDays(5));
        c.aplicarPago(new BigDecimal("295.53"));

        assertEquals(EstadoCuota.PAGADA, c.getEstado());
        assertEquals(0, BigDecimal.ZERO.compareTo(c.getSaldoPendiente()));
    }

    @Test
    @DisplayName("Un pago parcial reduce el saldo y mantiene la cuota PENDIENTE")
    void pagoParcial() {
        CronogramaPago c = cuota("300.00", LocalDate.now().plusDays(5));
        c.aplicarPago(new BigDecimal("100.00"));

        assertEquals(EstadoCuota.PENDIENTE, c.getEstado());
        assertEquals(0, new BigDecimal("200.00").compareTo(c.getSaldoPendiente()));
    }

    @Test
    @DisplayName("Un pago parcial sobre una cuota ya vencida la mantiene VENCIDA")
    void pagoParcialDeCuotaVencida() {
        CronogramaPago c = cuota("300.00", LocalDate.now().minusDays(20));
        c.setEstado(EstadoCuota.VENCIDA);
        c.aplicarPago(new BigDecimal("50.00"));

        assertEquals(EstadoCuota.VENCIDA, c.getEstado());
        assertEquals(0, new BigDecimal("250.00").compareTo(c.getSaldoPendiente()));
    }

    @Test
    @DisplayName("Dos pagos parciales que suman la cuota la dejan PAGADA")
    void pagosParcialesAcumulados() {
        CronogramaPago c = cuota("300.00", LocalDate.now().plusDays(5));
        c.aplicarPago(new BigDecimal("120.00"));
        c.aplicarPago(new BigDecimal("180.00"));

        assertEquals(EstadoCuota.PAGADA, c.getEstado());
        assertEquals(0, BigDecimal.ZERO.compareTo(c.getSaldoPendiente()));
    }
}
