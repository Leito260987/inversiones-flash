package com.inversionesflash.api.controller;

import com.inversionesflash.api.dto.response.ArchivoReporte;
import com.inversionesflash.api.dto.response.ResumenReporte;
import com.inversionesflash.api.service.ReporteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;

/** CU007 - RF7 */
@RestController
@RequestMapping("/reportes")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ANALISTA','ADMINISTRADOR')")
@Tag(name = "7. Reportes", description = "CU007 - RF7: consolidados y exportacion PDF/Excel")
public class ReporteController {

    /** DIP: el controlador depende de la interfaz, nunca de la implementacion. */
    private final ReporteService reporteService;

    @GetMapping("/resumen")
    @Operation(summary = "Indicadores para el dashboard Chart.js (recaudacion y morosidad por sede)")
    public ResponseEntity<ResumenReporte> resumen(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta,
            @RequestParam(required = false) Integer idSede) {
        return ResponseEntity.ok(reporteService.resumen(desde, hasta, idSede));
    }

    @GetMapping
    @Operation(summary = "Descarga el reporte en el formato indicado: pdf o excel")
    public ResponseEntity<byte[]> generar(
            @RequestParam(defaultValue = "pdf") String formato,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate desde,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate hasta,
            @RequestParam(required = false) Integer idSede) {

        ArchivoReporte archivo = reporteService.exportar(formato, desde, hasta, idSede);

        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(archivo.getContentType()))
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        "attachment; filename=\"" + archivo.getNombreArchivo() + "\"")
                .body(archivo.getContenido());
    }
}
