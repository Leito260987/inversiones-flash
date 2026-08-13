package com.inversionesflash.api.service.impl;

import com.inversionesflash.api.dto.request.ContratoRequest;
import com.inversionesflash.api.dto.response.ContratoResponse;
import com.inversionesflash.api.dto.response.CuotaResponse;
import com.inversionesflash.api.dto.response.PageResponse;
import com.inversionesflash.api.entity.*;
import com.inversionesflash.api.entity.enums.*;
import com.inversionesflash.api.exception.NegocioException;
import com.inversionesflash.api.exception.NotFoundException;
import com.inversionesflash.api.mapper.DtoMapper;
import com.inversionesflash.api.repository.*;
import com.inversionesflash.api.security.SesionActual;
import com.inversionesflash.api.service.ContratoService;
import com.inversionesflash.api.util.AmortizacionCalculator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

/**
 * RF3, RF4 - CU004.
 *
 * generar() es una unica transaccion: o se persisten contrato + cronograma +
 * vinculacion de la garantia, o no se persiste nada (RNF4).
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class ContratoServiceImpl implements ContratoService {

    private final ContratoRepository contratoRepository;
    private final CronogramaPagoRepository cronogramaRepository;
    private final ClienteRepository clienteRepository;
    private final GarantiaRepository garantiaRepository;
    private final SedeRepository sedeRepository;
    private final UsuarioRepository usuarioRepository;
    private final DtoMapper mapper;
    private final AuditoriaContext auditoria;

    @Override
    @Transactional
    public ContratoResponse generar(ContratoRequest request) {
        auditoria.marcarUsuarioActual();

        Cliente cliente = clienteRepository.findById(request.getIdCliente())
                .orElseThrow(() -> NotFoundException.de("Cliente", request.getIdCliente()));
        if (EstadoGeneral.INACTIVO.equals(cliente.getEstado())) {
            throw new NegocioException("El cliente esta dado de baja y no puede recibir nuevos prestamos.");
        }

        Garantia garantia = garantiaRepository.findById(request.getIdGarantia())
                .orElseThrow(() -> NotFoundException.de("Garantia", request.getIdGarantia()));

        if (!garantia.getCliente().getIdCliente().equals(cliente.getIdCliente())) {
            throw new NegocioException("La garantia seleccionada pertenece a otro cliente.");
        }
        if (!garantia.disponibleParaContrato()) {
            throw new NegocioException(
                    "La garantia no esta disponible. Estado actual: " + garantia.getEstado());
        }

        // RF2 - una garantia solo puede respaldar un prestamo a la vez
        if (contratoRepository.existsByGarantiaIdGarantiaAndEstado(
                garantia.getIdGarantia(), EstadoContrato.VIGENTE)) {
            throw new NegocioException("La garantia ya respalda un contrato vigente.");
        }

        // El monto prestado no puede superar el valor de tasacion del bien
        if (request.getMonto().compareTo(garantia.getValor()) > 0) {
            throw new NegocioException(
                    "El monto del prestamo (" + request.getMonto() + ") supera el valor de tasacion de la garantia ("
                            + garantia.getValor() + ").");
        }

        Sede sede = sedeRepository.findById(request.getIdSede())
                .orElseThrow(() -> NotFoundException.de("Sede", request.getIdSede()));

        Usuario analista = usuarioActual();

        LocalDate emision = request.getFechaEmision() != null ? request.getFechaEmision() : LocalDate.now();
        if (emision.isAfter(LocalDate.now())) {
            throw new NegocioException("La fecha de emision no puede ser posterior al dia de hoy.");
        }

        // 1. Persistir el contrato
        Contrato contrato = contratoRepository.save(Contrato.builder()
                .numeroContrato(siguienteNumero(emision.getYear()))
                .cliente(cliente)
                .garantia(garantia)
                .sede(sede)
                .usuario(analista)
                .monto(request.getMonto())
                .tasa(request.getTasa())
                .plazoMeses(request.getPlazoMeses())
                .fechaEmision(emision)
                .estado(EstadoContrato.VIGENTE)
                .build());

        // 2. Calcular y persistir el cronograma (RF4)
        List<CronogramaPago> cuotas = AmortizacionCalculator.generar(contrato);
        cronogramaRepository.saveAll(cuotas);

        // 3. La garantia queda vinculada al prestamo (RF2)
        garantia.setEstado(EstadoGarantia.VINCULADA);
        garantiaRepository.save(garantia);

        log.info("Contrato {} generado: monto={} tasa={}% plazo={} cuotas",
                contrato.getNumeroContrato(), contrato.getMonto(), contrato.getTasa(), cuotas.size());

        return mapper.toContratoResponse(contrato, cuotas);
    }

    @Override
    @Transactional(readOnly = true)
    public ContratoResponse obtener(Integer id) {
        Contrato contrato = buscar(id);
        return mapper.toContratoResponse(contrato,
                cronogramaRepository.findByContratoIdContratoOrderByNumCuotaAsc(id));
    }

    @Override
    @Transactional(readOnly = true)
    public ContratoResponse obtenerPorNumero(String numeroContrato) {
        Contrato contrato = contratoRepository.findByNumeroContrato(numeroContrato)
                .orElseThrow(() -> new NotFoundException("No existe el contrato " + numeroContrato));
        return mapper.toContratoResponse(contrato,
                cronogramaRepository.findByContratoIdContratoOrderByNumCuotaAsc(contrato.getIdContrato()));
    }

    @Override
    @Transactional(readOnly = true)
    public List<CuotaResponse> cronograma(Integer idContrato) {
        buscar(idContrato);   // valida existencia antes de devolver una lista vacia
        return cronogramaRepository.findByContratoIdContratoOrderByNumCuotaAsc(idContrato).stream()
                .map(mapper::toCuotaResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PageResponse<ContratoResponse> listar(Integer idSede, String estado, Pageable pageable) {
        EstadoContrato filtro = null;
        if (estado != null && !estado.isBlank()) {
            try {
                filtro = EstadoContrato.valueOf(estado.toUpperCase());
            } catch (IllegalArgumentException ex) {
                throw new NegocioException("Estado de contrato no valido: " + estado);
            }
        }
        return PageResponse.de(contratoRepository.filtrar(idSede, filtro, pageable),
                               mapper::toContratoResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public List<ContratoResponse> buscar(String criterio) {
        if (criterio == null || criterio.isBlank()) {
            return List.of();
        }
        return contratoRepository.buscar(criterio.trim()).stream()
                .map(mapper::toContratoResponse).toList();
    }

    /**
     * Declara insoluto un contrato incumplido: la garantia pasa a remate (RF2, RF3).
     * No existe borrado fisico de contratos.
     */
    @Override
    @Transactional
    public ContratoResponse anular(Integer id, String motivo) {
        auditoria.marcarUsuarioActual();
        Contrato contrato = buscar(id);

        if (!EstadoContrato.VIGENTE.equals(contrato.getEstado())) {
            throw new NegocioException("Solo un contrato vigente puede declararse insoluto.");
        }

        contrato.setEstado(EstadoContrato.INSOLUTO);
        contratoRepository.save(contrato);

        Garantia garantia = contrato.getGarantia();
        garantia.setEstado(EstadoGarantia.REMATADA);
        garantiaRepository.save(garantia);

        log.info("Contrato {} declarado INSOLUTO. Motivo: {}", contrato.getNumeroContrato(), motivo);
        return mapper.toContratoResponse(contrato,
                cronogramaRepository.findByContratoIdContratoOrderByNumCuotaAsc(id));
    }

    /** Correlativo CT-AAAA-NNNNNN por anio de emision. */
    private String siguienteNumero(int anio) {
        long correlativo = contratoRepository.contarPorAnio(anio) + 1;
        String numero;
        do {
            numero = String.format("CT-%d-%06d", anio, correlativo);
            correlativo++;
        } while (contratoRepository.findByNumeroContrato(numero).isPresent());
        return numero;
    }

    private Usuario usuarioActual() {
        Integer id = SesionActual.idUsuario()
                .orElseThrow(() -> new NegocioException("No hay una sesion valida para emitir el contrato."));
        return usuarioRepository.findById(id)
                .orElseThrow(() -> NotFoundException.de("Usuario", id));
    }

    private Contrato buscar(Integer id) {
        return contratoRepository.findById(id)
                .orElseThrow(() -> NotFoundException.de("Contrato", id));
    }
}
