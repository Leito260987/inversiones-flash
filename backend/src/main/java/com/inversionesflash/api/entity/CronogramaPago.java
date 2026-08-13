package com.inversionesflash.api.entity;

import com.inversionesflash.api.entity.enums.EstadoCuota;
import jakarta.persistence.*;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

/** RF4, RF5, RF6 - Cuota del cronograma. saldoPendiente soporta pagos parciales. */
@Entity
@Table(name = "cronograma_pago")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CronogramaPago {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_cuota")
    private Integer idCuota;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "id_contrato", nullable = false)
    private Contrato contrato;

    @Column(name = "num_cuota", nullable = false)
    private Integer numCuota;

    @Column(name = "fecha_venc", nullable = false)
    private LocalDate fechaVenc;

    @Column(name = "monto_cuota", nullable = false, precision = 12, scale = 2)
    private BigDecimal montoCuota;

    @Column(name = "amortizacion", nullable = false, precision = 12, scale = 2)
    private BigDecimal amortizacion;

    @Column(name = "interes", nullable = false, precision = 12, scale = 2)
    private BigDecimal interes;

    @Column(name = "saldo_capital", nullable = false, precision = 12, scale = 2)
    private BigDecimal saldoCapital;

    @Column(name = "saldo_pendiente", nullable = false, precision = 12, scale = 2)
    private BigDecimal saldoPendiente;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado", nullable = false, length = 10)
    @Builder.Default
    private EstadoCuota estado = EstadoCuota.PENDIENTE;

    /**
     * RF5 - Descuenta del saldo la porcion del pago que corresponde a capital+interes
     * (la mora se cobra aparte) y actualiza el estado de la cuota.
     */
    public void aplicarPago(BigDecimal montoAplicadoACuota) {
        BigDecimal nuevoSaldo = saldoPendiente.subtract(montoAplicadoACuota);
        if (nuevoSaldo.compareTo(BigDecimal.ZERO) <= 0) {
            this.saldoPendiente = BigDecimal.ZERO.setScale(2);
            this.estado = EstadoCuota.PAGADA;
        } else {
            this.saldoPendiente = nuevoSaldo;
            this.estado = fechaVenc.isBefore(LocalDate.now()) ? EstadoCuota.VENCIDA : EstadoCuota.PENDIENTE;
        }
    }

    public boolean estaPagada() {
        return EstadoCuota.PAGADA.equals(estado);
    }
}
