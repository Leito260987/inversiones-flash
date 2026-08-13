package com.inversionesflash.api.controller;

import com.inversionesflash.api.dto.response.ResultadoBusqueda;
import com.inversionesflash.api.service.ConsultaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** CU006 - RF9 */
@RestController
@RequestMapping("/consultas")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ANALISTA','CAJERO','ADMINISTRADOR')")
@Tag(name = "6. Consultas", description = "CU006 - RF9: buscador global")
public class ConsultaController {

    private final ConsultaService consultaService;

    @GetMapping
    @Operation(summary = "Busca clientes y contratos con un unico criterio")
    public ResponseEntity<ResultadoBusqueda> buscar(@RequestParam("criterio") String criterio) {
        return ResponseEntity.ok(consultaService.buscar(criterio));
    }
}
