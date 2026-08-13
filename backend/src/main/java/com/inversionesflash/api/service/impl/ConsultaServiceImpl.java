package com.inversionesflash.api.service.impl;

import com.inversionesflash.api.dto.response.ClienteResponse;
import com.inversionesflash.api.dto.response.ContratoResponse;
import com.inversionesflash.api.dto.response.ResultadoBusqueda;
import com.inversionesflash.api.mapper.DtoMapper;
import com.inversionesflash.api.repository.ClienteRepository;
import com.inversionesflash.api.repository.ContratoRepository;
import com.inversionesflash.api.service.ConsultaService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * RF9, CU006 - Buscador global: un unico criterio consulta clientes y contratos.
 * Las consultas se apoyan en los indices idx_cliente_dni / idx_contrato_numero
 * para mantener el tiempo de respuesta por debajo de 3 segundos (RNF3).
 */
@Service
@RequiredArgsConstructor
public class ConsultaServiceImpl implements ConsultaService {

    private static final int LONGITUD_MINIMA = 2;

    private final ClienteRepository clienteRepository;
    private final ContratoRepository contratoRepository;
    private final DtoMapper mapper;

    @Override
    @Transactional(readOnly = true)
    public ResultadoBusqueda buscar(String criterio) {
        String q = criterio == null ? "" : criterio.trim();

        if (q.length() < LONGITUD_MINIMA) {
            return ResultadoBusqueda.builder()
                    .criterio(q)
                    .clientes(List.of())
                    .contratos(List.of())
                    .totalResultados(0)
                    .build();
        }

        List<ClienteResponse> clientes = clienteRepository.buscar(q).stream()
                .map(mapper::toClienteResponse).toList();
        List<ContratoResponse> contratos = contratoRepository.buscar(q).stream()
                .map(mapper::toContratoResponse).toList();

        return ResultadoBusqueda.builder()
                .criterio(q)
                .clientes(clientes)
                .contratos(contratos)
                .totalResultados(clientes.size() + contratos.size())
                .build();
    }
}
