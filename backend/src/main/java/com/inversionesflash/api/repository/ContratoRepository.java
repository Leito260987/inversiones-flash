package com.inversionesflash.api.repository;

import com.inversionesflash.api.entity.Contrato;
import com.inversionesflash.api.entity.enums.EstadoContrato;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

/** RF3, RF9 */
public interface ContratoRepository extends JpaRepository<Contrato, Integer> {

    Optional<Contrato> findByNumeroContrato(String numeroContrato);

    boolean existsByGarantiaIdGarantiaAndEstado(Integer idGarantia, EstadoContrato estado);

    List<Contrato> findByClienteIdCliente(Integer idCliente);

    /** Ultimo correlativo emitido en el anio, para generar numero_contrato. */
    @Query("SELECT COUNT(c) FROM Contrato c WHERE YEAR(c.fechaEmision) = :anio")
    long contarPorAnio(@Param("anio") int anio);

    /** RF9 / CU006 - busqueda por numero de contrato, DNI o nombre del cliente. */
    @Query("""
           SELECT c FROM Contrato c
           WHERE c.numeroContrato LIKE CONCAT('%', :q, '%')
              OR c.cliente.dni    LIKE CONCAT('%', :q, '%')
              OR LOWER(c.cliente.nombres)   LIKE LOWER(CONCAT('%', :q, '%'))
              OR LOWER(c.cliente.apellidos) LIKE LOWER(CONCAT('%', :q, '%'))
           ORDER BY c.fechaEmision DESC
           """)
    List<Contrato> buscar(@Param("q") String q);

    @Query("""
           SELECT c FROM Contrato c
           WHERE (:idSede IS NULL OR c.sede.idSede = :idSede)
             AND (:estado IS NULL OR c.estado = :estado)
           """)
    Page<Contrato> filtrar(@Param("idSede") Integer idSede,
                           @Param("estado") EstadoContrato estado,
                           Pageable pageable);

    /** RF7 - contratos emitidos en un rango, opcionalmente por sede. */
    @Query("""
           SELECT c FROM Contrato c
           WHERE c.fechaEmision BETWEEN :desde AND :hasta
             AND (:idSede IS NULL OR c.sede.idSede = :idSede)
           ORDER BY c.fechaEmision
           """)
    List<Contrato> reportePorRango(@Param("desde") LocalDate desde,
                                   @Param("hasta") LocalDate hasta,
                                   @Param("idSede") Integer idSede);
}
