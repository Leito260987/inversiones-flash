package com.inversionesflash.api.service.impl;

import com.inversionesflash.api.dto.request.ClienteRequest;
import com.inversionesflash.api.dto.response.ClienteResponse;
import com.inversionesflash.api.dto.response.PageResponse;
import com.inversionesflash.api.entity.Cliente;
import com.inversionesflash.api.entity.enums.EstadoGeneral;
import com.inversionesflash.api.exception.DuplicadoException;
import com.inversionesflash.api.exception.NegocioException;
import com.inversionesflash.api.exception.NotFoundException;
import com.inversionesflash.api.mapper.DtoMapper;
import com.inversionesflash.api.repository.ClienteRepository;
import com.inversionesflash.api.repository.ContratoRepository;
import com.inversionesflash.api.entity.enums.EstadoContrato;
import com.inversionesflash.api.service.ClienteService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** RF1, CU002 */
@Service
@RequiredArgsConstructor
public class ClienteServiceImpl implements ClienteService {

    private final ClienteRepository clienteRepository;
    private final ContratoRepository contratoRepository;
    private final DtoMapper mapper;
    private final AuditoriaContext auditoria;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ClienteResponse> listar(String criterio, String estado, Pageable pageable) {
        EstadoGeneral filtro = parseEstado(estado);
        return PageResponse.de(clienteRepository.filtrar(criterio, filtro, pageable),
                               mapper::toClienteResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public ClienteResponse obtener(Integer id) {
        return mapper.toClienteResponse(buscar(id));
    }

    @Override
    @Transactional(readOnly = true)
    public ClienteResponse obtenerPorDni(String dni) {
        return clienteRepository.findByDni(dni)
                .map(mapper::toClienteResponse)
                .orElseThrow(() -> new NotFoundException("No existe un cliente con DNI " + dni));
    }

    @Override
    @Transactional
    public ClienteResponse crear(ClienteRequest request) {
        auditoria.marcarUsuarioActual();

        if (clienteRepository.existsByDni(request.getDni())) {
            throw new DuplicadoException("Ya existe un cliente registrado con el DNI " + request.getDni());
        }

        Cliente cliente = Cliente.builder()
                .dni(request.getDni())
                .nombres(request.getNombres().trim())
                .apellidos(request.getApellidos().trim())
                .telefono(request.getTelefono())
                .email(request.getEmail())
                .direccion(request.getDireccion())
                .estado(EstadoGeneral.ACTIVO)
                .build();

        return mapper.toClienteResponse(clienteRepository.save(cliente));
    }

    @Override
    @Transactional
    public ClienteResponse actualizar(Integer id, ClienteRequest request) {
        auditoria.marcarUsuarioActual();
        Cliente cliente = buscar(id);

        if (clienteRepository.existsByDniAndIdClienteNot(request.getDni(), id)) {
            throw new DuplicadoException("El DNI " + request.getDni() + " ya pertenece a otro cliente");
        }

        cliente.setDni(request.getDni());
        cliente.setNombres(request.getNombres().trim());
        cliente.setApellidos(request.getApellidos().trim());
        cliente.setTelefono(request.getTelefono());
        cliente.setEmail(request.getEmail());
        cliente.setDireccion(request.getDireccion());

        return mapper.toClienteResponse(clienteRepository.save(cliente));
    }

    /**
     * RF1 - Baja logica. No se elimina fisicamente: un cliente con contratos
     * vigentes ni siquiera puede darse de baja, para no romper la trazabilidad.
     */
    @Override
    @Transactional
    public void darDeBaja(Integer id) {
        auditoria.marcarUsuarioActual();
        Cliente cliente = buscar(id);

        boolean tieneVigentes = contratoRepository.findByClienteIdCliente(id).stream()
                .anyMatch(c -> EstadoContrato.VIGENTE.equals(c.getEstado()));
        if (tieneVigentes) {
            throw new NegocioException(
                    "No se puede dar de baja al cliente: mantiene contratos vigentes pendientes de cancelacion.");
        }

        cliente.setEstado(EstadoGeneral.INACTIVO);
        clienteRepository.save(cliente);
    }

    @Override
    @Transactional
    public ClienteResponse reactivar(Integer id) {
        auditoria.marcarUsuarioActual();
        Cliente cliente = buscar(id);
        cliente.setEstado(EstadoGeneral.ACTIVO);
        return mapper.toClienteResponse(clienteRepository.save(cliente));
    }

    private Cliente buscar(Integer id) {
        return clienteRepository.findById(id)
                .orElseThrow(() -> NotFoundException.de("Cliente", id));
    }

    private EstadoGeneral parseEstado(String estado) {
        if (estado == null || estado.isBlank()) {
            return null;
        }
        try {
            return EstadoGeneral.valueOf(estado.toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new NegocioException("Estado no valido: " + estado + ". Use ACTIVO o INACTIVO.");
        }
    }
}
