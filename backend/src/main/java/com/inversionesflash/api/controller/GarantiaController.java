package com.inversionesflash.api.controller;

import com.inversionesflash.api.dto.request.GarantiaRequest;
import com.inversionesflash.api.dto.response.GarantiaResponse;
import com.inversionesflash.api.dto.response.PageResponse;
import com.inversionesflash.api.service.GarantiaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** CU003 - RF2 */
@RestController
@RequestMapping("/garantias")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ANALISTA','ADMINISTRADOR')")
@Tag(name = "3. Garantias", description = "CU003 - RF2: registro y custodia de garantias")
public class GarantiaController {

    private final GarantiaService garantiaService;

    @GetMapping
    @Operation(summary = "Lista paginada, filtrable por cliente y estado")
    public ResponseEntity<PageResponse<GarantiaResponse>> listar(
            @RequestParam(required = false) Integer idCliente,
            @RequestParam(required = false) String estado,
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(garantiaService.listar(idCliente, estado, pageable));
    }

    @GetMapping("/disponibles")
    @Operation(summary = "Garantias en custodia, aptas para respaldar un contrato nuevo")
    public ResponseEntity<List<GarantiaResponse>> disponibles() {
        return ResponseEntity.ok(garantiaService.disponibles());
    }

    @GetMapping("/cliente/{idCliente}")
    @Operation(summary = "Garantias registradas a nombre de un cliente")
    public ResponseEntity<List<GarantiaResponse>> porCliente(@PathVariable Integer idCliente) {
        return ResponseEntity.ok(garantiaService.listarPorCliente(idCliente));
    }

    @GetMapping("/{id}")
    public ResponseEntity<GarantiaResponse> obtener(@PathVariable Integer id) {
        return ResponseEntity.ok(garantiaService.obtener(id));
    }

    @PostMapping
    @Operation(summary = "Registra una garantia en custodia")
    public ResponseEntity<GarantiaResponse> registrar(@Valid @RequestBody GarantiaRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(garantiaService.registrar(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualiza una garantia que aun no respalda ningun contrato")
    public ResponseEntity<GarantiaResponse> actualizar(@PathVariable Integer id,
                                                       @Valid @RequestBody GarantiaRequest request) {
        return ResponseEntity.ok(garantiaService.actualizar(id, request));
    }

    @PatchMapping("/{id}/estado")
    @Operation(summary = "Cambia el estado de la garantia respetando las transiciones validas")
    public ResponseEntity<GarantiaResponse> cambiarEstado(@PathVariable Integer id,
                                                          @RequestParam String estado) {
        return ResponseEntity.ok(garantiaService.cambiarEstado(id, estado));
    }
}
