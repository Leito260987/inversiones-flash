package com.inversionesflash.api.util;

import com.inversionesflash.api.entity.CronogramaPago;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

/**
 * RF6 - Interes moratorio sobre cuotas vencidas.
 *
 *   mora = saldo_pendiente * (tasa_diaria / 100) * dias_efectivos
 *   dias_efectivos = max(0, dias_atraso - dias_gracia)
 *
 * La tasa diaria y los dias de gracia son parametros de negocio configurables
 * en application.yml (app.mora.tasa-diaria, app.mora.dias-gracia): al cambiar
 * la politica comercial no hace falta recompilar.
 *
 * Una cuota ya pagada nunca genera mora, aunque se haya pagado tarde: la mora
 * se cobra y se congela en el momento del pago (queda en pago.mora_aplicada).
 */
public final class MoraCalculator {

    public static final int ESCALA = 2;
    public static final RoundingMode REDONDEO = RoundingMode.HALF_UP;
    private static final BigDecimal CIEN = new BigDecimal("100");

    private MoraCalculator() {
        throw new UnsupportedOperationException("Clase de utilidad");
    }

    /** Dias transcurridos desde el vencimiento. Cero si aun no vence. */
    public static int diasAtraso(LocalDate fechaVencimiento, LocalDate fechaEvaluacion) {
        if (fechaVencimiento == null || fechaEvaluacion == null
                || !fechaEvaluacion.isAfter(fechaVencimiento)) {
            return 0;
        }
        return (int) ChronoUnit.DAYS.between(fechaVencimiento, fechaEvaluacion);
    }

    /** Dias que efectivamente generan mora, descontando el periodo de gracia. */
    public static int diasEfectivos(LocalDate fechaVencimiento, LocalDate fechaEvaluacion, int diasGracia) {
        return Math.max(0, diasAtraso(fechaVencimiento, fechaEvaluacion) - Math.max(0, diasGracia));
    }

    /**
     * Mora acumulada de una cuota a la fecha indicada.
     *
     * @param cuota            cuota evaluada
     * @param fechaEvaluacion  normalmente LocalDate.now()
     * @param tasaDiaria       porcentaje diario, ej. 0.10 significa 0.10% por dia
     * @param diasGracia       dias posteriores al vencimiento sin recargo
     */
    public static BigDecimal calcular(CronogramaPago cuota, LocalDate fechaEvaluacion,
                                      BigDecimal tasaDiaria, int diasGracia) {
        if (cuota == null || cuota.estaPagada()) {
            return cero();
        }
        BigDecimal saldo = cuota.getSaldoPendiente();
        if (saldo == null || saldo.compareTo(BigDecimal.ZERO) <= 0) {
            return cero();
        }
        int dias = diasEfectivos(cuota.getFechaVenc(), fechaEvaluacion, diasGracia);
        if (dias == 0 || tasaDiaria == null || tasaDiaria.compareTo(BigDecimal.ZERO) <= 0) {
            return cero();
        }
        return saldo
                .multiply(tasaDiaria)
                .divide(CIEN, 10, REDONDEO)
                .multiply(BigDecimal.valueOf(dias))
                .setScale(ESCALA, REDONDEO);
    }

    private static BigDecimal cero() {
        return BigDecimal.ZERO.setScale(ESCALA, REDONDEO);
    }
}
