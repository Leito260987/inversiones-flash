package com.inversionesflash.api.entity;

import com.inversionesflash.api.entity.enums.EstadoSede;
import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "sede")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Sede {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_sede")
    private Integer idSede;

    @Column(name = "nombre_sede", nullable = false, length = 50, unique = true)
    private String nombreSede;

    @Column(name = "direccion", length = 150)
    private String direccion;

    @Column(name = "telefono", length = 20)
    private String telefono;

    @Enumerated(EnumType.STRING)
    @Column(name = "estado", nullable = false, length = 8)
    @Builder.Default
    private EstadoSede estado = EstadoSede.ACTIVA;
}
