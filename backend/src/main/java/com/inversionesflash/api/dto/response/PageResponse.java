package com.inversionesflash.api.dto.response;

import lombok.Builder;
import lombok.Data;
import org.springframework.data.domain.Page;

import java.util.List;
import java.util.function.Function;

/** Envoltura de paginacion estable para DataTables (RF9, RNF3). */
@Data @Builder
public class PageResponse<T> {

    private List<T> contenido;
    private int pagina;
    private int tamanio;
    private long totalElementos;
    private int totalPaginas;
    private boolean ultima;

    public static <E, T> PageResponse<T> de(Page<E> page, Function<E, T> mapper) {
        return PageResponse.<T>builder()
                .contenido(page.getContent().stream().map(mapper).toList())
                .pagina(page.getNumber())
                .tamanio(page.getSize())
                .totalElementos(page.getTotalElements())
                .totalPaginas(page.getTotalPages())
                .ultima(page.isLast())
                .build();
    }
}
