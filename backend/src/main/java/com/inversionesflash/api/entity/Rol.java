package com.inversionesflash.api.entity;

import jakarta.persistence.*;
import lombok.*;

/** RF8 - Catalogo de roles: ADMINISTRADOR, ANALISTA, CAJERO. */
@Entity
@Table(name = "rol")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Rol {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id_rol")
    private Integer idRol;

    @Column(name = "nombre_rol", nullable = false, length = 30, unique = true)
    private String nombreRol;

    @Column(name = "descripcion", length = 150)
    private String descripcion;
}
