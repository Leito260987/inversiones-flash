package com.inversionesflash.api.repository;

import com.inversionesflash.api.entity.Auditoria;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;

/**
 * RF10, CU009 - solo consultas.
 * El rango de fechas siempre llega resuelto desde el servicio (nunca nulo),
 * de modo que Hibernate no tiene que inferir el tipo de un parametro nulo.
 */
public interface AuditoriaRepository extends JpaRepository<Auditoria, Integer> {

    @Query("""
           SELECT a FROM Auditoria a
           WHERE (:idUsuario IS NULL OR a.usuario.idUsuario = :idUsuario)
             AND (:tabla IS NULL OR :tabla = '' OR a.tablaAfectada = :tabla)
             AND a.fechaHora BETWEEN :desde AND :hasta
           ORDER BY a.fechaHora DESC
           """)
    Page<Auditoria> filtrar(@Param("idUsuario") Integer idUsuario,
                            @Param("tabla") String tabla,
                            @Param("desde") LocalDateTime desde,
                            @Param("hasta") LocalDateTime hasta,
                            Pageable pageable);
}
