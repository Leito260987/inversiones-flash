package com.inversionesflash.api.util;

import com.inversionesflash.api.entity.Contrato;
import com.inversionesflash.api.entity.CronogramaPago;
import com.inversionesflash.api.entity.enums.EstadoCuota;

import java.math.BigDecimal;
import java.math.MathContext;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

/**
 * RF4 - Generacion del cronograma por el metodo frances (cuota constante).
 *
 *              P * i
 *   cuota = -------------- ,  con i = tasa mensual expresada en tanto por uno
 *           1 - (1 + i)^-n
 *
 * Reglas de redondeo:
 *  - Todos los importes se expresan con 2 decimales (HALF_UP), igual que DECIMAL(12,2).
 *  - La ultima cuota absorbe el residuo del redondeo para que la suma de las
 *    amortizaciones sea exactamente el capital prestado (RNF4 - exactitud).
 *  - Si la tasa es 0 el prestamo se reparte en n cuotas iguales de capital.
 *
 * La clase es de utilidad pura: no depende de Spring ni de la BD, por lo que se
 * prueba con JUnit sin levantar el contexto de la aplicacion.
 */
public final class AmortizacionCalculator {

    public static final int ESCALA = 2;
    public static final RoundingMode REDONDEO = RoundingMode.HALF_UP;
    private static final MathContext MC = new MathContext(20, RoundingMode.HALF_UP);
    private static final BigDecimal CIEN = new BigDecimal("100");

    private AmortizacionCalculator() {
        throw new UnsupportedOperationException("Clase de utilidad");
    }

    /** Genera y asocia el cronograma completo de un contrato ya persistido. */
    public static List<CronogramaPago> generar(Contrato contrato) {
        List<CronogramaPago> cuotas = new ArrayList<>();
        LocalDate emision = contrato.getFechaEmision();
        int n = contrato.getPlazoMeses();

        BigDecimal capital = escalar(contrato.getMonto());
        BigDecimal i = tasaMensual(contrato.getTasa());
        BigDecimal cuotaFija = calcularCuota(capital, i, n);

        BigDecimal saldo = capital;

        for (int k = 1; k <= n; k++) {
            BigDecimal interes = escalar(saldo.multiply(i, MC));
            BigDecimal amortizacion;
            BigDecimal montoCuota;

            if (k == n) {
                // La ultima cuota liquida el saldo exacto: evita residuos de centimos.
                amortizacion = saldo;
                montoCuota = escalar(amortizacion.add(interes));
            } else {
                amortizacion = escalar(cuotaFija.subtract(interes));
                montoCuota = cuotaFija;
            }

            saldo = escalar(saldo.subtract(amortizacion));

            cuotas.add(CronogramaPago.builder()
                    .contrato(contrato)
                    .numCuota(k)
                    .fechaVenc(emision.plusMonths(k))
                    .montoCuota(montoCuota)
                    .amortizacion(amortizacion)
                    .interes(interes)
                    .saldoCapital(saldo)
                    .saldoPendiente(montoCuota)
                    .estado(EstadoCuota.PENDIENTE)
                    .build());
        }
        return cuotas;
    }

    /** Cuota constante del sistema frances. Expuesta para simuladores y pruebas. */
    public static BigDecimal calcularCuota(BigDecimal capital, BigDecimal tasaMensual, int plazoMeses) {
        if (plazoMeses <= 0) {
            throw new IllegalArgumentException("El plazo debe ser mayor que cero");
        }
        if (capital.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("El monto debe ser mayor que cero");
        }
        if (tasaMensual.compareTo(BigDecimal.ZERO) == 0) {
            return escalar(capital.divide(BigDecimal.valueOf(plazoMeses), MC));
        }
        BigDecimal factor = BigDecimal.ONE.add(tasaMensual).pow(plazoMeses, MC);
        BigDecimal numerador = capital.multiply(tasaMensual, MC).multiply(factor, MC);
        BigDecimal denominador = factor.subtract(BigDecimal.ONE);
        return escalar(numerador.divide(denominador, MC));
    }

    /** Convierte la tasa porcentual del contrato (ej. 5.00) a tanto por uno (0.05). */
    public static BigDecimal tasaMensual(BigDecimal tasaPorcentual) {
        if (tasaPorcentual == null) {
            return BigDecimal.ZERO;
        }
        return tasaPorcentual.divide(CIEN, MC);
    }

    /** Interes total del credito = suma de intereses del cronograma. */
    public static BigDecimal totalInteres(List<CronogramaPago> cuotas) {
        return cuotas.stream()
                .map(CronogramaPago::getInteres)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(ESCALA, REDONDEO);
    }

    /** Total a pagar = suma de las cuotas del cronograma. */
    public static BigDecimal totalAPagar(List<CronogramaPago> cuotas) {
        return cuotas.stream()
                .map(CronogramaPago::getMontoCuota)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(ESCALA, REDONDEO);
    }

    private static BigDecimal escalar(BigDecimal valor) {
        return valor.setScale(ESCALA, REDONDEO);
    }
}
