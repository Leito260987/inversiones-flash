package com.inversionesflash.api.service.impl;

import com.inversionesflash.api.dto.response.AuditoriaResponse;
import com.inversionesflash.api.dto.response.PageResponse;
import com.inversionesflash.api.mapper.DtoMapper;
import com.inversionesflash.api.repository.AuditoriaRepository;
import com.inversionesflash.api.service.AuditoriaService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

/**
 * RF10, CU009 - Consulta de la bitacora.
 * Todos los metodos son readOnly: la aplicacion no puede modificar la auditoria,
 * que se alimenta exclusivamente desde los triggers de MySQL.
 */
@Service
@RequiredArgsConstructor
public class AuditoriaServiceImpl implements AuditoriaService {

    private final AuditoriaRepository auditoriaRepository;
    private final DtoMapper mapper;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<AuditoriaResponse> consultar(Integer idUsuario, String tabla,
                                                     LocalDate desde, LocalDate hasta,
                                                     Pageable pageable) {
        // Rango por defecto amplio: evita parametros nulos en la consulta.
        LocalDateTime inicio = desde != null ? desde.atStartOfDay() : LocalDate.of(2000, 1, 1).atStartOfDay();
        LocalDateTime fin = hasta != null ? hasta.atTime(LocalTime.MAX) : LocalDate.now().atTime(LocalTime.MAX);

        return PageResponse.de(
                auditoriaRepository.filtrar(idUsuario, tabla, inicio, fin, pageable),
                mapper::toAuditoriaResponse);
    }
}
