package com.inversionesflash.api.service;

import com.inversionesflash.api.dto.response.ArchivoReporte;
import com.inversionesflash.api.dto.response.ResumenReporte;

import java.time.LocalDate;

/** RF7, CU007 */
public interface ReporteService {

    ResumenReporte resumen(LocalDate desde, LocalDate hasta, Integer idSede);

    /** Devuelve el archivo generado con su content-type y nombre de descarga. */
    ArchivoReporte exportar(String formato, LocalDate desde, LocalDate hasta, Integer idSede);
}
