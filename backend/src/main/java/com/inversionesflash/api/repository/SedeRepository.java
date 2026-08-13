package com.inversionesflash.api.repository;

import com.inversionesflash.api.entity.Sede;
import com.inversionesflash.api.entity.enums.EstadoSede;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface SedeRepository extends JpaRepository<Sede, Integer> {
    List<Sede> findByEstado(EstadoSede estado);
}
