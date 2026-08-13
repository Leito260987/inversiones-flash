package com.inversionesflash.api.repository;

import com.inversionesflash.api.entity.CronogramaPago;
import com.inversionesflash.api.entity.enums.EstadoCuota;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;

/** RF4, RF5, RF6 */
public interface CronogramaPagoRepository extends JpaRepository<CronogramaPago, Integer> {

    List<CronogramaPago> findByContratoIdContratoOrderByNumCuotaAsc(Integer idContrato);

    List<CronogramaPago> findByContratoIdContratoAndEstadoNot(Integer idContrato, EstadoCuota estado);

    long countByContratoIdContratoAndEstadoNot(Integer idContrato, EstadoCuota estado);

    /** Siguiente cuota exigible de un contrato (la mas antigua no pagada). */
    @Query("""
           SELECT cp FROM CronogramaPago cp
           WHERE cp.contrato.idContrato = :idContrato
             AND cp.estado <> com.inversionesflash.api.entity.enums.EstadoCuota.PAGADA
           ORDER BY cp.numCuota ASC
           """)
    List<CronogramaPago> cuotasPendientes(@Param("idContrato") Integer idContrato);

    /** RF6 / RF7 - cuotas vencidas y no pagadas a una fecha dada. */
    @Query("""
           SELECT cp FROM CronogramaPago cp
           WHERE cp.fechaVenc < :fecha
             AND cp.estado <> com.inversionesflash.api.entity.enums.EstadoCuota.PAGADA
             AND (:idSede IS NULL OR cp.contrato.sede.idSede = :idSede)
           ORDER BY cp.fechaVenc
           """)
    List<CronogramaPago> cuotasEnMora(@Param("fecha") LocalDate fecha,
                                      @Param("idSede") Integer idSede);

    /** Marca como VENCIDAS las cuotas pendientes cuya fecha ya paso (RF6). */
    @Modifying
    @Query("""
           UPDATE CronogramaPago cp
              SET cp.estado = com.inversionesflash.api.entity.enums.EstadoCuota.VENCIDA
            WHERE cp.estado = com.inversionesflash.api.entity.enums.EstadoCuota.PENDIENTE
              AND cp.fechaVenc < :fecha
           """)
    int marcarVencidas(@Param("fecha") LocalDate fecha);
}
