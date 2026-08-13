package com.inversionesflash.api.controller;

import com.inversionesflash.api.dto.response.AuditoriaResponse;
import com.inversionesflash.api.dto.response.PageResponse;
import com.inversionesflash.api.service.AuditoriaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

/**
 * CU009 - RF10.
 * El controlador expone unicamente metodos GET: no existe POST, PUT, PATCH ni
 * DELETE, lo que hace tecnicamente imposible alterar la bitacora desde la API.
 */
@RestController
@RequestMapping("/auditoria")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMINISTRADOR')")
@Tag(name = "9. Auditoria", description = "CU009 - RF10: bitacora de solo lectura")
public class AuditoriaController {

    private final AuditoriaService auditoriaService;

    @GetMapping
    @Operation(summary = "Consulta la bitacora filtrando por usuario, tabla y rango de fechas")
    public ResponseEntity<PageResponse<AuditoriaResponse>> consultar(
            @RequestParam(required = false) Integer usuario,
            @RequestParam(required = false) String tabla,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta,
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(auditoriaService.consultar(usuario, tabla, desde, hasta, pageable));
    }
}
