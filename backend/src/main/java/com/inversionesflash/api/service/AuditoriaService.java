package com.inversionesflash.api.service;

import com.inversionesflash.api.dto.response.AuditoriaResponse;
import com.inversionesflash.api.dto.response.PageResponse;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;

/**
 * RF10, CU009 - Solo lectura por diseno: la interfaz no declara ningun metodo
 * de escritura, de modo que la bitacora no puede alterarse desde la aplicacion.
 */
public interface AuditoriaService {
    PageResponse<AuditoriaResponse> consultar(Integer idUsuario, String tabla,
                                              LocalDate desde, LocalDate hasta,
                                              Pageable pageable);
}
