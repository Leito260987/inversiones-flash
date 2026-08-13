package com.inversionesflash.api.util;

import com.inversionesflash.api.entity.CronogramaPago;
import com.inversionesflash.api.entity.enums.EstadoCuota;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.*;

/** RF6 - Pruebas del interes moratorio. */
class MoraCalculatorTest {

    private static final BigDecimal TASA_DIARIA = new BigDecimal("0.10");   // 0.10% por dia
    private static final int DIAS_GRACIA = 3;

    private CronogramaPago cuota(String saldo, LocalDate vencimiento, EstadoCuota estado) {
        return CronogramaPago.builder()
                .idCuota(1)
                .numCuota(1)
                .fechaVenc(vencimiento)
                .montoCuota(new BigDecimal(saldo))
                .amortizacion(new BigDecimal(saldo))
                .interes(BigDecimal.ZERO)
                .saldoCapital(BigDecimal.ZERO)
                .saldoPendiente(new BigDecimal(saldo))
                .estado(estado)
                .build();
    }

    @Test
    @DisplayName("Una cuota que aun no vence no genera mora")
    void sinMoraAntesDelVencimiento() {
        CronogramaPago c = cuota("300.00", LocalDate.of(2026, 8, 20), EstadoCuota.PENDIENTE);
        BigDecimal mora = MoraCalculator.calcular(c, LocalDate.of(2026, 8, 10), TASA_DIARIA, DIAS_GRACIA);

        assertEquals(0, BigDecimal.ZERO.compareTo(mora));
        assertEquals(0, MoraCalculator.diasAtraso(c.getFechaVenc(), LocalDate.of(2026, 8, 10)));
    }

    @Test
    @DisplayName("Dentro del periodo de gracia todavia no se cobra mora")
    void sinMoraDentroDeLaGracia() {
        CronogramaPago c = cuota("300.00", LocalDate.of(2026, 8, 8), EstadoCuota.VENCIDA);
        BigDecimal mora = MoraCalculator.calcular(c, LocalDate.of(2026, 8, 10), TASA_DIARIA, DIAS_GRACIA);

        assertEquals(2, MoraCalculator.diasAtraso(c.getFechaVenc(), LocalDate.of(2026, 8, 10)));
        assertEquals(0, BigDecimal.ZERO.compareTo(mora));
    }

    @Test
    @DisplayName("Superada la gracia, la mora se cobra solo por los dias efectivos")
    void moraPorDiasEfectivos() {
        // 10 dias de atraso - 3 de gracia = 7 dias efectivos
        // 300.00 * 0.10% * 7 = 2.10
        CronogramaPago c = cuota("300.00", LocalDate.of(2026, 7, 31), EstadoCuota.VENCIDA);
        BigDecimal mora = MoraCalculator.calcular(c, LocalDate.of(2026, 8, 10), TASA_DIARIA, DIAS_GRACIA);

        assertEquals(10, MoraCalculator.diasAtraso(c.getFechaVenc(), LocalDate.of(2026, 8, 10)));
        assertEquals(7, MoraCalculator.diasEfectivos(c.getFechaVenc(), LocalDate.of(2026, 8, 10), DIAS_GRACIA));
        assertEquals(0, new BigDecimal("2.10").compareTo(mora));
    }

    @Test
    @DisplayName("La mora crece proporcionalmente a los dias de atraso")
    void moraProporcionalAlAtraso() {
        CronogramaPago c = cuota("1000.00", LocalDate.of(2026, 7, 1), EstadoCuota.VENCIDA);

        BigDecimal a10 = MoraCalculator.calcular(c, LocalDate.of(2026, 7, 14), TASA_DIARIA, DIAS_GRACIA);
        BigDecimal a20 = MoraCalculator.calcular(c, LocalDate.of(2026, 7, 24), TASA_DIARIA, DIAS_GRACIA);

        assertEquals(0, new BigDecimal("10.00").compareTo(a10));   // 1000 * 0.001 * 10
        assertEquals(0, new BigDecimal("20.00").compareTo(a20));   // 1000 * 0.001 * 20
    }

    @Test
    @DisplayName("Una cuota ya pagada nunca genera mora")
    void cuotaPagadaSinMora() {
        CronogramaPago c = cuota("300.00", LocalDate.of(2026, 1, 10), EstadoCuota.PAGADA);
        c.setSaldoPendiente(BigDecimal.ZERO);

        assertEquals(0, BigDecimal.ZERO.compareTo(
                MoraCalculator.calcular(c, LocalDate.of(2026, 8, 10), TASA_DIARIA, DIAS_GRACIA)));
    }

    @Test
    @DisplayName("Con saldo cero o tasa cero no hay recargo")
    void sinRecargoSiNoHaySaldoOTasa() {
        CronogramaPago sinSaldo = cuota("0.00", LocalDate.of(2026, 1, 10), EstadoCuota.VENCIDA);
        assertEquals(0, BigDecimal.ZERO.compareTo(
                MoraCalculator.calcular(sinSaldo, LocalDate.of(2026, 8, 10), TASA_DIARIA, DIAS_GRACIA)));

        CronogramaPago conSaldo = cuota("500.00", LocalDate.of(2026, 1, 10), EstadoCuota.VENCIDA);
        assertEquals(0, BigDecimal.ZERO.compareTo(
                MoraCalculator.calcular(conSaldo, LocalDate.of(2026, 8, 10), BigDecimal.ZERO, DIAS_GRACIA)));
    }

    @Test
    @DisplayName("La mora se calcula sobre el saldo pendiente, no sobre el monto original")
    void moraSobreSaldoPendiente() {
        CronogramaPago c = cuota("500.00", LocalDate.of(2026, 7, 31), EstadoCuota.VENCIDA);
        c.setSaldoPendiente(new BigDecimal("200.00"));   // ya se abono una parte

        // 200.00 * 0.10% * 7 dias = 1.40
        BigDecimal mora = MoraCalculator.calcular(c, LocalDate.of(2026, 8, 10), TASA_DIARIA, DIAS_GRACIA);
        assertEquals(0, new BigDecimal("1.40").compareTo(mora));
    }

    @Test
    @DisplayName("Sin cuota o sin fechas devuelve cero de forma segura")
    void entradasNulas() {
        assertEquals(0, BigDecimal.ZERO.compareTo(
                MoraCalculator.calcular(null, LocalDate.now(), TASA_DIARIA, DIAS_GRACIA)));
        assertEquals(0, MoraCalculator.diasAtraso(null, LocalDate.now()));
        assertEquals(0, MoraCalculator.diasAtraso(LocalDate.now(), null));
    }
}
