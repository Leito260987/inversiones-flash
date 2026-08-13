package com.inversionesflash.api.entity;

import com.inversionesflash.api.entity.enums.AccionAuditoria;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.Immutable;

import java.time.LocalDateTime;

/**
 * RF10 - Bitacora alimentada por los triggers de MySQL.
 * La entidad es de SOLO LECTURA: no existe servicio ni endpoint que la modifique.
 */
@Entity
@Table(name = "auditoria")
@Immutable
@Getter @NoArgsConstructor
public class Auditoria {

    @Id
    @Column(name = "id_auditoria")
    private Integer idAuditoria;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "id_usuario")
    private Usuario usuario;

    @Enumerated(EnumType.STRING)
    @Column(name = "accion", nullable = false, length = 10)
    private AccionAuditoria accion;

    @Column(name = "tabla_afectada", nullable = false, length = 50)
    private String tablaAfectada;

    @Column(name = "id_registro")
    private Integer idRegistro;

    @Column(name = "detalle", length = 255)
    private String detalle;

    @Column(name = "fecha_hora", nullable = false)
    private LocalDateTime fechaHora;
}
