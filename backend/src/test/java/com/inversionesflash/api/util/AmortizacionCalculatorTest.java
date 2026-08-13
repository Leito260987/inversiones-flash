package com.inversionesflash.api.util;

import com.inversionesflash.api.entity.Contrato;
import com.inversionesflash.api.entity.CronogramaPago;
import com.inversionesflash.api.entity.enums.EstadoCuota;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

/** RF4 - Pruebas del sistema frances de amortizacion, sin base de datos. */
class AmortizacionCalculatorTest {

    private Contrato contrato(String monto, String tasa, int plazo, LocalDate emision) {
        return Contrato.builder()
                .idContrato(1)
                .monto(new BigDecimal(monto))
                .tasa(new BigDecimal(tasa))
                .plazoMeses(plazo)
                .fechaEmision(emision)
                .build();
    }

    @Test
    @DisplayName("Genera exactamente tantas cuotas como meses tiene el plazo")
    void generaNumeroDeCuotasCorrecto() {
        List<CronogramaPago> cuotas = AmortizacionCalculator.generar(
                contrato("1500.00", "5.00", 6, LocalDate.of(2026, 2, 10)));

        assertEquals(6, cuotas.size());
        assertEquals(1, cuotas.get(0).getNumCuota());
        assertEquals(6, cuotas.get(5).getNumCuota());
    }

    @Test
    @DisplayName("Los vencimientos son mensuales y consecutivos desde la emision")
    void vencimientosMensuales() {
        List<CronogramaPago> cuotas = AmortizacionCalculator.generar(
                contrato("1500.00", "5.00", 3, LocalDate.of(2026, 2, 10)));

        assertEquals(LocalDate.of(2026, 3, 10), cuotas.get(0).getFechaVenc());
        assertEquals(LocalDate.of(2026, 4, 10), cuotas.get(1).getFechaVenc());
        assertEquals(LocalDate.of(2026, 5, 10), cuotas.get(2).getFechaVenc());
    }

    @Test
    @DisplayName("La suma de amortizaciones equivale exactamente al capital prestado")
    void sumaDeAmortizacionesIgualAlCapital() {
        BigDecimal capital = new BigDecimal("1500.00");
        List<CronogramaPago> cuotas = AmortizacionCalculator.generar(
                contrato(capital.toPlainString(), "5.00", 6, LocalDate.of(2026, 2, 10)));

        BigDecimal suma = cuotas.stream()
                .map(CronogramaPago::getAmortizacion)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        assertEquals(0, capital.compareTo(suma),
                "El redondeo de la ultima cuota debe absorber cualquier residuo");
    }

    @Test
    @DisplayName("El saldo de capital de la ultima cuota queda en cero")
    void saldoFinalEnCero() {
        List<CronogramaPago> cuotas = AmortizacionCalculator.generar(
                contrato("3000.00", "4.50", 12, LocalDate.of(2026, 3, 5)));

        assertEquals(0, BigDecimal.ZERO.compareTo(cuotas.get(11).getSaldoCapital()));
    }

    @Test
    @DisplayName("Con tasa 0 el prestamo se reparte en cuotas iguales sin intereses")
    void tasaCeroSinIntereses() {
        List<CronogramaPago> cuotas = AmortizacionCalculator.generar(
                contrato("1200.00", "0.00", 4, LocalDate.of(2026, 1, 15)));

        assertEquals(4, cuotas.size());
        cuotas.forEach(c -> assertEquals(0, BigDecimal.ZERO.compareTo(c.getInteres())));
        assertEquals(0, new BigDecimal("300.00").compareTo(cuotas.get(0).getMontoCuota()));
        assertEquals(0, new BigDecimal("1200.00").compareTo(AmortizacionCalculator.totalAPagar(cuotas)));
    }

    @Test
    @DisplayName("El interes decrece cuota a cuota mientras la amortizacion crece")
    void interesDecrecienteYAmortizacionCreciente() {
        List<CronogramaPago> cuotas = AmortizacionCalculator.generar(
                contrato("5000.00", "4.00", 12, LocalDate.of(2026, 1, 15)));

        for (int i = 1; i < cuotas.size(); i++) {
            assertTrue(cuotas.get(i).getInteres().compareTo(cuotas.get(i - 1).getInteres()) < 0,
                    "El interes de la cuota " + (i + 1) + " deberia ser menor que el de la anterior");
            assertTrue(cuotas.get(i).getAmortizacion().compareTo(cuotas.get(i - 1).getAmortizacion()) > 0,
                    "La amortizacion de la cuota " + (i + 1) + " deberia ser mayor que la anterior");
        }
    }

    @Test
    @DisplayName("El total a pagar equivale al capital mas el total de intereses")
    void totalAPagarCoherente() {
        List<CronogramaPago> cuotas = AmortizacionCalculator.generar(
                contrato("2200.00", "5.50", 6, LocalDate.of(2026, 1, 20)));

        BigDecimal esperado = new BigDecimal("2200.00").add(AmortizacionCalculator.totalInteres(cuotas));
        assertEquals(0, esperado.compareTo(AmortizacionCalculator.totalAPagar(cuotas)));
    }

    @Test
    @DisplayName("Toda cuota nace PENDIENTE y con el saldo igual al monto de la cuota")
    void estadoInicialDeLasCuotas() {
        List<CronogramaPago> cuotas = AmortizacionCalculator.generar(
                contrato("800.00", "6.00", 3, LocalDate.of(2026, 6, 20)));

        cuotas.forEach(c -> {
            assertEquals(EstadoCuota.PENDIENTE, c.getEstado());
            assertEquals(0, c.getMontoCuota().compareTo(c.getSaldoPendiente()));
        });
    }

    @ParameterizedTest(name = "capital={0} tasa={1}% plazo={2} -> cuota={3}")
    @DisplayName("Cuota constante calculada con la formula francesa")
    @CsvSource({
            "1500.00, 5.00,  6, 295.53",
            "3000.00, 4.50, 12, 329.00",
            "800.00,  6.00,  3, 299.29",
            "5000.00, 4.00, 12, 532.76"
    })
    void cuotaConstante(String capital, String tasa, int plazo, String esperada) {
        BigDecimal cuota = AmortizacionCalculator.calcularCuota(
                new BigDecimal(capital),
                AmortizacionCalculator.tasaMensual(new BigDecimal(tasa)),
                plazo);
        assertEquals(0, new BigDecimal(esperada).compareTo(cuota),
                "Se esperaba " + esperada + " y se obtuvo " + cuota);
    }

    @Test
    @DisplayName("Rechaza plazos y montos no validos")
    void rechazaParametrosInvalidos() {
        BigDecimal tasa = AmortizacionCalculator.tasaMensual(new BigDecimal("5.00"));

        assertThrows(IllegalArgumentException.class,
                () -> AmortizacionCalculator.calcularCuota(new BigDecimal("1000"), tasa, 0));
        assertThrows(IllegalArgumentException.class,
                () -> AmortizacionCalculator.calcularCuota(BigDecimal.ZERO, tasa, 6));
    }
}
