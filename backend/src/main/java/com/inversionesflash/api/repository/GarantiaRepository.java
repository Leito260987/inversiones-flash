package com.inversionesflash.api.repository;

import com.inversionesflash.api.entity.Garantia;
import com.inversionesflash.api.entity.enums.EstadoGarantia;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

/** RF2 */
public interface GarantiaRepository extends JpaRepository<Garantia, Integer> {

    List<Garantia> findByClienteIdCliente(Integer idCliente);

    List<Garantia> findByEstado(EstadoGarantia estado);

    @Query("""
           SELECT g FROM Garantia g
           WHERE (:idCliente IS NULL OR g.cliente.idCliente = :idCliente)
             AND (:estado    IS NULL OR g.estado = :estado)
           """)
    Page<Garantia> filtrar(@Param("idCliente") Integer idCliente,
                           @Param("estado") EstadoGarantia estado,
                           Pageable pageable);
}
