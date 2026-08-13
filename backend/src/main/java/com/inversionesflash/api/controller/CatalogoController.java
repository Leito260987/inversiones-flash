package com.inversionesflash.api.controller;

import com.inversionesflash.api.entity.enums.EstadoSede;
import com.inversionesflash.api.repository.RolRepository;
import com.inversionesflash.api.repository.SedeRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

/** Catalogos que alimentan los combos de los formularios de Angular. */
@RestController
@RequestMapping("/catalogos")
@RequiredArgsConstructor
@Tag(name = "0. Catalogos", description = "Listas maestras para los formularios")
public class CatalogoController {

    private final RolRepository rolRepository;
    private final SedeRepository sedeRepository;

    @GetMapping("/roles")
    @Operation(summary = "Roles disponibles del sistema")
    public ResponseEntity<List<Map<String, Object>>> roles() {
        return ResponseEntity.ok(rolRepository.findAll().stream()
                .map(r -> Map.<String, Object>of(
                        "idRol", r.getIdRol(),
                        "nombreRol", r.getNombreRol(),
                        "descripcion", r.getDescripcion() == null ? "" : r.getDescripcion()))
                .toList());
    }

    @GetMapping("/sedes")
    @Operation(summary = "Sedes activas")
    public ResponseEntity<List<Map<String, Object>>> sedes() {
        return ResponseEntity.ok(sedeRepository.findByEstado(EstadoSede.ACTIVA).stream()
                .map(s -> Map.<String, Object>of(
                        "idSede", s.getIdSede(),
                        "nombreSede", s.getNombreSede(),
                        "direccion", s.getDireccion() == null ? "" : s.getDireccion()))
                .toList());
    }

    @GetMapping("/estados-garantia")
    @Operation(summary = "Estados posibles de una garantia")
    public ResponseEntity<List<String>> estadosGarantia() {
        return ResponseEntity.ok(List.of("CUSTODIA", "VINCULADA", "DEVUELTA", "REMATADA"));
    }
}
