package com.inversionesflash.api.service;

import com.inversionesflash.api.dto.response.ResumenReporte;

/**
 * OCP - Cada formato de exportacion es una implementacion independiente.
 * Anadir CSV o XML no obliga a modificar ReporteServiceImpl: basta con
 * registrar un nuevo bean que implemente esta interfaz.
 */
public interface ReporteExporter {

    /** Identificador del formato: "pdf", "excel", ... */
    String formato();

    String contentType();

    String extension();

    byte[] exportar(ResumenReporte resumen);
}
