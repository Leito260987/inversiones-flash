package com.inversionesflash.api.service;

import com.inversionesflash.api.dto.response.ResultadoBusqueda;

/** RF9, CU006 */
public interface ConsultaService {
    ResultadoBusqueda buscar(String criterio);
}
