package com.inversionesflash.api.repository;

import com.inversionesflash.api.entity.Cliente;
import com.inversionesflash.api.entity.enums.EstadoGeneral;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

/** RF1, RF9 */
public interface ClienteRepository extends JpaRepository<Cliente, Integer> {

    Optional<Cliente> findByDni(String dni);

    boolean existsByDni(String dni);

    boolean existsByDniAndIdClienteNot(String dni, Integer idCliente);

    Page<Cliente> findByEstado(EstadoGeneral estado, Pageable pageable);

    /** RF9 - busqueda global por DNI, nombres o apellidos. */
    @Query("""
           SELECT c FROM Cliente c
           WHERE c.dni LIKE CONCAT('%', :q, '%')
              OR LOWER(c.nombres)   LIKE LOWER(CONCAT('%', :q, '%'))
              OR LOWER(c.apellidos) LIKE LOWER(CONCAT('%', :q, '%'))
           ORDER BY c.apellidos, c.nombres
           """)
    List<Cliente> buscar(@Param("q") String q);

    @Query("""
           SELECT c FROM Cliente c
           WHERE (:q IS NULL OR :q = ''
                  OR c.dni LIKE CONCAT('%', :q, '%')
                  OR LOWER(c.nombres)   LIKE LOWER(CONCAT('%', :q, '%'))
                  OR LOWER(c.apellidos) LIKE LOWER(CONCAT('%', :q, '%')))
             AND (:estado IS NULL OR c.estado = :estado)
           """)
    Page<Cliente> filtrar(@Param("q") String q,
                          @Param("estado") EstadoGeneral estado,
                          Pageable pageable);
}
