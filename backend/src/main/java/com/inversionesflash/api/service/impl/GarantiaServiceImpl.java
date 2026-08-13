package com.inversionesflash.api.service.impl;

import com.inversionesflash.api.dto.request.GarantiaRequest;
import com.inversionesflash.api.dto.response.GarantiaResponse;
import com.inversionesflash.api.dto.response.PageResponse;
import com.inversionesflash.api.entity.Cliente;
import com.inversionesflash.api.entity.Garantia;
import com.inversionesflash.api.entity.enums.EstadoGarantia;
import com.inversionesflash.api.entity.enums.EstadoGeneral;
import com.inversionesflash.api.exception.NegocioException;
import com.inversionesflash.api.exception.NotFoundException;
import com.inversionesflash.api.mapper.DtoMapper;
import com.inversionesflash.api.repository.ClienteRepository;
import com.inversionesflash.api.repository.GarantiaRepository;
import com.inversionesflash.api.service.GarantiaService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/** RF2, CU003 */
@Service
@RequiredArgsConstructor
public class GarantiaServiceImpl implements GarantiaService {

    private final GarantiaRepository garantiaRepository;
    private final ClienteRepository clienteRepository;
    private final DtoMapper mapper;
    private final AuditoriaContext auditoria;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<GarantiaResponse> listar(Integer idCliente, String estado, Pageable pageable) {
        return PageResponse.de(garantiaRepository.filtrar(idCliente, parseEstado(estado), pageable),
                               mapper::toGarantiaResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public List<GarantiaResponse> listarPorCliente(Integer idCliente) {
        return garantiaRepository.findByClienteIdCliente(idCliente).stream()
                .map(mapper::toGarantiaResponse).toList();
    }

    /** Garantias en custodia, es decir, aptas para respaldar un contrato nuevo. */
    @Override
    @Transactional(readOnly = true)
    public List<GarantiaResponse> disponibles() {
        return garantiaRepository.findByEstado(EstadoGarantia.CUSTODIA).stream()
                .map(mapper::toGarantiaResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public GarantiaResponse obtener(Integer id) {
        return mapper.toGarantiaResponse(buscar(id));
    }

    @Override
    @Transactional
    public GarantiaResponse registrar(GarantiaRequest request) {
        auditoria.marcarUsuarioActual();

        Cliente cliente = clienteRepository.findById(request.getIdCliente())
                .orElseThrow(() -> NotFoundException.de("Cliente", request.getIdCliente()));

        if (EstadoGeneral.INACTIVO.equals(cliente.getEstado())) {
            throw new NegocioException("No se pueden registrar garantias de un cliente dado de baja.");
        }

        Garantia garantia = Garantia.builder()
                .cliente(cliente)
                .tipo(request.getTipo().trim())
                .descripcion(request.getDescripcion())
                .valor(request.getValor())
                .estado(EstadoGarantia.CUSTODIA)
                .build();

        return mapper.toGarantiaResponse(garantiaRepository.save(garantia));
    }

    @Override
    @Transactional
    public GarantiaResponse actualizar(Integer id, GarantiaRequest request) {
        auditoria.marcarUsuarioActual();
        Garantia garantia = buscar(id);

        if (!EstadoGarantia.CUSTODIA.equals(garantia.getEstado())) {
            throw new NegocioException(
                    "Solo se pueden modificar garantias en custodia. Estado actual: " + garantia.getEstado());
        }

        garantia.setTipo(request.getTipo().trim());
        garantia.setDescripcion(request.getDescripcion());
        garantia.setValor(request.getValor());
        return mapper.toGarantiaResponse(garantiaRepository.save(garantia));
    }

    /**
     * Transiciones permitidas del ciclo de vida (RF2):
     *   CUSTODIA  -> VINCULADA (lo hace el contrato) | DEVUELTA
     *   VINCULADA -> DEVUELTA (contrato cancelado) | REMATADA (contrato insoluto)
     *   DEVUELTA / REMATADA -> estados finales
     */
    @Override
    @Transactional
    public GarantiaResponse cambiarEstado(Integer id, String nuevoEstado) {
        auditoria.marcarUsuarioActual();
        Garantia garantia = buscar(id);
        EstadoGarantia destino = parseEstado(nuevoEstado);

        if (destino == null) {
            throw new NegocioException("Debe indicar el estado destino de la garantia.");
        }
        if (!transicionValida(garantia.getEstado(), destino)) {
            throw new NegocioException(
                    "Transicion no permitida: " + garantia.getEstado() + " -> " + destino);
        }

        garantia.setEstado(destino);
        return mapper.toGarantiaResponse(garantiaRepository.save(garantia));
    }

    private boolean transicionValida(EstadoGarantia actual, EstadoGarantia destino) {
        return switch (actual) {
            case CUSTODIA  -> destino == EstadoGarantia.VINCULADA || destino == EstadoGarantia.DEVUELTA;
            case VINCULADA -> destino == EstadoGarantia.DEVUELTA  || destino == EstadoGarantia.REMATADA;
            case DEVUELTA, REMATADA -> false;
        };
    }

    private Garantia buscar(Integer id) {
        return garantiaRepository.findById(id)
                .orElseThrow(() -> NotFoundException.de("Garantia", id));
    }

    private EstadoGarantia parseEstado(String estado) {
        if (estado == null || estado.isBlank()) {
            return null;
        }
        try {
            return EstadoGarantia.valueOf(estado.toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new NegocioException("Estado de garantia no valido: " + estado);
        }
    }
}
