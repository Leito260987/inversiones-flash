package com.inversionesflash.api.controller;

import com.inversionesflash.api.dto.request.PagoRequest;
import com.inversionesflash.api.dto.response.CuotaResponse;
import com.inversionesflash.api.dto.response.PagoResponse;
import com.inversionesflash.api.service.PagoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** CU005 - RF5, RF6 */
@RestController
@RequestMapping("/pagos")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('CAJERO','ADMINISTRADOR')")
@Tag(name = "5. Pagos", description = "CU005 - RF5, RF6: cobro de cuotas y calculo de mora")
public class PagoController {

    private final PagoService pagoService;

    @PostMapping
    @Operation(summary = "Registra el pago de una cuota, aplicando primero la mora vigente")
    public ResponseEntity<PagoResponse> registrar(@Valid @RequestBody PagoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pagoService.registrar(request));
    }

    @GetMapping("/contrato/{idContrato}/por-cobrar")
    @Operation(summary = "Cuotas exigibles del contrato con la mora recalculada a hoy")
    public ResponseEntity<List<CuotaResponse>> porCobrar(@PathVariable Integer idContrato) {
        return ResponseEntity.ok(pagoService.cuotasPorCobrar(idContrato));
    }

    @GetMapping("/contrato/{idContrato}")
    @Operation(summary = "Historial de pagos del contrato")
    public ResponseEntity<List<PagoResponse>> historial(@PathVariable Integer idContrato) {
        return ResponseEntity.ok(pagoService.historialPorContrato(idContrato));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Constancia de un pago, para reimprimir el recibo")
    public ResponseEntity<PagoResponse> obtener(@PathVariable Integer id) {
        return ResponseEntity.ok(pagoService.obtener(id));
    }
}
