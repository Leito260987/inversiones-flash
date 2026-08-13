package com.inversionesflash.api.controller;

import com.inversionesflash.api.dto.request.ContratoRequest;
import com.inversionesflash.api.dto.response.ContratoResponse;
import com.inversionesflash.api.dto.response.CuotaResponse;
import com.inversionesflash.api.dto.response.PageResponse;
import com.inversionesflash.api.service.ContratoService;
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

/**
 * CU004 - RF3, RF4.
 * Los GET los comparte con el CAJERO, que necesita ver el cronograma para cobrar;
 * la emision y la anulacion quedan restringidas al ANALISTA.
 */
@RestController
@RequestMapping("/contratos")
@RequiredArgsConstructor
@Tag(name = "4. Contratos", description = "CU004 - RF3, RF4: emision de contratos y cronograma")
public class ContratoController {

    private final ContratoService contratoService;

    @PostMapping
    @PreAuthorize("hasAnyRole('ANALISTA','ADMINISTRADOR')")
    @Operation(summary = "Genera el contrato y su cronograma en una sola transaccion")
    public ResponseEntity<ContratoResponse> generar(@Valid @RequestBody ContratoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(contratoService.generar(request));
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ANALISTA','CAJERO','ADMINISTRADOR')")
    @Operation(summary = "Lista paginada de contratos por sede y estado")
    public ResponseEntity<PageResponse<ContratoResponse>> listar(
            @RequestParam(required = false) Integer idSede,
            @RequestParam(required = false) String estado,
            @PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(contratoService.listar(idSede, estado, pageable));
    }

    @GetMapping("/buscar")
    @PreAuthorize("hasAnyRole('ANALISTA','CAJERO','ADMINISTRADOR')")
    @Operation(summary = "RF9 - busca por numero de contrato, DNI o nombre del cliente")
    public ResponseEntity<List<ContratoResponse>> buscar(@RequestParam("q") String criterio) {
        return ResponseEntity.ok(contratoService.buscar(criterio));
    }

    @GetMapping("/numero/{numeroContrato}")
    @PreAuthorize("hasAnyRole('ANALISTA','CAJERO','ADMINISTRADOR')")
    public ResponseEntity<ContratoResponse> porNumero(@PathVariable String numeroContrato) {
        return ResponseEntity.ok(contratoService.obtenerPorNumero(numeroContrato));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ANALISTA','CAJERO','ADMINISTRADOR')")
    public ResponseEntity<ContratoResponse> obtener(@PathVariable Integer id) {
        return ResponseEntity.ok(contratoService.obtener(id));
    }

    @GetMapping("/{id}/cronograma")
    @PreAuthorize("hasAnyRole('ANALISTA','CAJERO','ADMINISTRADOR')")
    @Operation(summary = "RF4 - cronograma de cuotas del contrato")
    public ResponseEntity<List<CuotaResponse>> cronograma(@PathVariable Integer id) {
        return ResponseEntity.ok(contratoService.cronograma(id));
    }

    @PatchMapping("/{id}/insoluto")
    @PreAuthorize("hasAnyRole('ANALISTA','ADMINISTRADOR')")
    @Operation(summary = "Declara insoluto el contrato y envia la garantia a remate")
    public ResponseEntity<ContratoResponse> declararInsoluto(@PathVariable Integer id,
                                                             @RequestParam(required = false) String motivo) {
        return ResponseEntity.ok(contratoService.anular(id, motivo));
    }
}
