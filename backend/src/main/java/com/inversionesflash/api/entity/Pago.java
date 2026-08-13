package com.inversionesflash.api.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

/** RF5, RF6 - Pago registrado por el cajero, con la mora calculada al momento. */
@Entity
@Table(name = "pago")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Pago {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_pago")
    private Integer idPago;

    @Column(name = "numero_recibo", nullable = false, length = 20, unique = true)
    private String numeroRecibo;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "id_cuota", nullable = false)
    private CronogramaPago cuota;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "id_usuario", nullable = false)
    private Usuario usuario;

    @Column(name = "monto_pagado", nullable = false, precision = 12, scale = 2)
    private BigDecimal montoPagado;

    @Column(name = "mora_aplicada", nullable = false, precision = 12, scale = 2)
    @Builder.Default
    private BigDecimal moraAplicada = BigDecimal.ZERO;

    @Column(name = "dias_atraso", nullable = false)
    @Builder.Default
    private Integer diasAtraso = 0;

    @CreationTimestamp
    @Column(name = "fecha_pago", nullable = false, updatable = false)
    private LocalDateTime fechaPago;
}
