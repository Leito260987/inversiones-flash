package com.inversionesflash.api.entity;

import com.inversionesflash.api.entity.enums.EstadoGarantia;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** RF2 - Bien entregado en custodia como respaldo del prestamo. */
@Entity
@Table(name = "garantia")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Garantia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_garantia")
    private Integer idGarantia;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "id_cliente", nullable = false)
    private Cliente cliente;

    @Column(name = "tipo", nullable = false, length = 50)
    private String tipo;

    @Column(name = "descripcion", length = 255)
    private String descripcion;

    @Column(name = "valor", nullable = false, precision = 12, scale = 2)
    private BigDecimal valor;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado", nullable = false, length = 10)
    @Builder.Default
    private EstadoGarantia estado = EstadoGarantia.CUSTODIA;

    @CreationTimestamp
    @Column(name = "fecha_ingreso", nullable = false, updatable = false)
    private LocalDateTime fechaIngreso;

    public boolean disponibleParaContrato() {
        return EstadoGarantia.CUSTODIA.equals(estado);
    }
}
