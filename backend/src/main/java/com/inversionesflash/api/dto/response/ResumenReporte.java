package com.inversionesflash.api.dto.response;

import lombok.Builder;
import lombok.Data;

import java.math.BigDecimal;
import java.util.List;

/** RF7, CU007 - alimenta los graficos Chart.js del dashboard. */
@Data @Builder
public class ResumenReporte {

    private String periodo;
    private BigDecimal totalColocado;
    private BigDecimal totalRecaudado;
    private BigDecimal totalMora;
    private long contratosEmitidos;
    private long contratosVigentes;
    private long clientesEnMora;
    private List<ItemSede> porSede;

    @Data @Builder
    public static class ItemSede {
        private Integer idSede;
        private String sede;
        private long contratos;
        private BigDecimal colocado;
        private BigDecimal recaudado;
        private BigDecimal mora;
    }
}
