package com.inversionesflash.api.dto.response;

import lombok.Builder;
import lombok.Data;

import java.util.List;

/** RF9, CU006 - respuesta unificada del buscador global. */
@Data @Builder
public class ResultadoBusqueda {
    private String criterio;
    private List<ClienteResponse> clientes;
    private List<ContratoResponse> contratos;
    private int totalResultados;
}
