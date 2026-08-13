package com.inversionesflash.api.repository;

import com.inversionesflash.api.entity.Pago;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;

/** RF5, RF7 */
public interface PagoRepository extends JpaRepository<Pago, Integer> {

    List<Pago> findByCuotaIdCuota(Integer idCuota);

    boolean existsByNumeroRecibo(String numeroRecibo);

    @Query("SELECT COUNT(p) FROM Pago p WHERE YEAR(p.fechaPago) = :anio")
    long contarPorAnio(@Param("anio") int anio);

    @Query("""
           SELECT p FROM Pago p
           WHERE p.cuota.contrato.idContrato = :idContrato
           ORDER BY p.fechaPago DESC
           """)
    List<Pago> findByContrato(@Param("idContrato") Integer idContrato);

    /** RF7 - recaudacion en un rango, opcionalmente filtrada por sede. */
    @Query("""
           SELECT p FROM Pago p
           WHERE p.fechaPago BETWEEN :desde AND :hasta
             AND (:idSede IS NULL OR p.cuota.contrato.sede.idSede = :idSede)
           ORDER BY p.fechaPago
           """)
    List<Pago> reportePorRango(@Param("desde") LocalDateTime desde,
                               @Param("hasta") LocalDateTime hasta,
                               @Param("idSede") Integer idSede);
}
