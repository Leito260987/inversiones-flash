package com.inversionesflash.api.controller;

import com.inversionesflash.api.dto.request.ClienteRequest;
import com.inversionesflash.api.dto.response.ClienteResponse;
import com.inversionesflash.api.dto.response.PageResponse;
import com.inversionesflash.api.service.ClienteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

/** CU002 - RF1 */
@RestController
@RequestMapping("/clientes")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ANALISTA','ADMINISTRADOR')")
@Tag(name = "2. Clientes", description = "CU002 - RF1: registro y actualizacion de clientes")
public class ClienteController {

    private final ClienteService clienteService;

    @GetMapping
    @Operation(summary = "Lista paginada con filtro por texto y estado")
    public ResponseEntity<PageResponse<ClienteResponse>> listar(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String estado,
            @PageableDefault(size = 10, sort = "apellidos", direction = Sort.Direction.ASC) Pageable pageable) {
        return ResponseEntity.ok(clienteService.listar(q, estado, pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Obtiene un cliente por su identificador")
    public ResponseEntity<ClienteResponse> obtener(@PathVariable Integer id) {
        return ResponseEntity.ok(clienteService.obtener(id));
    }

    @GetMapping("/dni/{dni}")
    @Operation(summary = "Obtiene un cliente por DNI (RF9)")
    public ResponseEntity<ClienteResponse> porDni(@PathVariable String dni) {
        return ResponseEntity.ok(clienteService.obtenerPorDni(dni));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Registra un cliente nuevo")
    public ResponseEntity<ClienteResponse> crear(@Valid @RequestBody ClienteRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(clienteService.crear(request));
    }

    @PutMapping("/{id}")
    @Operation(summary = "Actualiza los datos de un cliente")
    public ResponseEntity<ClienteResponse> actualizar(@PathVariable Integer id,
                                                      @Valid @RequestBody ClienteRequest request) {
        return ResponseEntity.ok(clienteService.actualizar(id, request));
    }

    /** Baja logica: preserva la trazabilidad exigida por RF10. */
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Da de baja al cliente (baja logica, no borrado fisico)")
    public void darDeBaja(@PathVariable Integer id) {
        clienteService.darDeBaja(id);
    }

    @PatchMapping("/{id}/reactivar")
    @Operation(summary = "Reactiva un cliente dado de baja")
    public ResponseEntity<ClienteResponse> reactivar(@PathVariable Integer id) {
        return ResponseEntity.ok(clienteService.reactivar(id));
    }
}
