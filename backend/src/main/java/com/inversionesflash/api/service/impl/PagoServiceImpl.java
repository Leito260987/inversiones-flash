package com.inversionesflash.api.service.impl;

import com.inversionesflash.api.config.AppProperties;
import com.inversionesflash.api.dto.request.PagoRequest;
import com.inversionesflash.api.dto.response.CuotaResponse;
import com.inversionesflash.api.dto.response.PagoResponse;
import com.inversionesflash.api.entity.*;
import com.inversionesflash.api.entity.enums.EstadoContrato;
import com.inversionesflash.api.entity.enums.EstadoCuota;
import com.inversionesflash.api.entity.enums.EstadoGarantia;
import com.inversionesflash.api.exception.NegocioException;
import com.inversionesflash.api.exception.NotFoundException;
import com.inversionesflash.api.mapper.DtoMapper;
import com.inversionesflash.api.repository.*;
import com.inversionesflash.api.security.SesionActual;
import com.inversionesflash.api.service.PagoService;
import com.inversionesflash.api.util.MoraCalculator;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

/**
 * RF5, RF6 - CU005.
 *
 * registrar() ejecuta en una sola transaccion: calculo de mora, alta del pago,
 * actualizacion del saldo de la cuota y, si fue la ultima, cancelacion del
 * contrato y liberacion de la garantia (RNF4).
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class PagoServiceImpl implements PagoService {

    private final PagoRepository pagoRepository;
    private final CronogramaPagoRepository cronogramaRepository;
    private final ContratoRepository contratoRepository;
    private final GarantiaRepository garantiaRepository;
    private final UsuarioRepository usuarioRepository;
    private final DtoMapper mapper;
    private final AppProperties props;
    private final AuditoriaContext auditoria;

    @Override
    @Transactional
    public PagoResponse registrar(PagoRequest request) {
        auditoria.marcarUsuarioActual();

        CronogramaPago cuota = cronogramaRepository.findById(request.getIdCuota())
                .orElseThrow(() -> new NotFoundException("La cuota indicada no existe."));

        if (cuota.estaPagada()) {
            throw new NegocioException("La cuota " + cuota.getNumCuota() + " ya se encuentra pagada.");
        }

        Contrato contrato = cuota.getContrato();
        if (EstadoContrato.CANCELADO.equals(contrato.getEstado())) {
            throw new NegocioException("El contrato " + contrato.getNumeroContrato() + " ya fue cancelado.");
        }

        // No se puede saltar cuotas: primero se cobra la mas antigua pendiente.
        List<CronogramaPago> pendientes = cronogramaRepository.cuotasPendientes(contrato.getIdContrato());
        if (!pendientes.isEmpty() && !pendientes.get(0).getIdCuota().equals(cuota.getIdCuota())) {
            throw new NegocioException("Debe cobrarse primero la cuota N " + pendientes.get(0).getNumCuota() + ".");
        }

        LocalDate hoy = LocalDate.now();
        BigDecimal tasaDiaria = props.getMora().getTasaDiaria();
        int diasGracia = props.getMora().getDiasGracia();

        // RF6 - mora vigente al momento del cobro
        BigDecimal mora = MoraCalculator.calcular(cuota, hoy, tasaDiaria, diasGracia);
        int diasAtraso = MoraCalculator.diasAtraso(cuota.getFechaVenc(), hoy);

        BigDecimal totalExigible = cuota.getSaldoPendiente().add(mora);
        if (request.getMontoPagado().compareTo(totalExigible) > 0) {
            throw new NegocioException("El monto excede lo exigible por esta cuota (" + totalExigible + ").");
        }

        // El pago cubre primero la mora; el resto amortiza la cuota (RF5).
        BigDecimal aplicadoAMora = request.getMontoPagado().min(mora);
        BigDecimal aplicadoACuota = request.getMontoPagado().subtract(aplicadoAMora);

        Usuario cajero = usuarioActual();

        Pago pago = pagoRepository.save(Pago.builder()
                .numeroRecibo(siguienteRecibo(hoy.getYear()))
                .cuota(cuota)
                .usuario(cajero)
                .montoPagado(request.getMontoPagado())
                .moraAplicada(aplicadoAMora)
                .diasAtraso(diasAtraso)
                .build());

        // RF5 - saldo de la cuota actualizado en tiempo real
        cuota.aplicarPago(aplicadoACuota);
        cronogramaRepository.save(cuota);

        // Si ya no queda ninguna cuota pendiente, el contrato se cancela y el bien se devuelve.
        if (cronogramaRepository.countByContratoIdContratoAndEstadoNot(
                contrato.getIdContrato(), EstadoCuota.PAGADA) == 0) {
            contrato.setEstado(EstadoContrato.CANCELADO);
            contratoRepository.save(contrato);

            Garantia garantia = contrato.getGarantia();
            if (EstadoGarantia.VINCULADA.equals(garantia.getEstado())) {
                garantia.setEstado(EstadoGarantia.DEVUELTA);
                garantiaRepository.save(garantia);
            }
            log.info("Contrato {} CANCELADO: todas las cuotas fueron pagadas.", contrato.getNumeroContrato());
        }

        return mapper.toPagoResponse(pago);
    }

    /** RF6 - cuotas exigibles con la mora recalculada al dia de hoy. */
    @Override
    @Transactional(readOnly = true)
    public List<CuotaResponse> cuotasPorCobrar(Integer idContrato) {
        LocalDate hoy = LocalDate.now();
        BigDecimal tasaDiaria = props.getMora().getTasaDiaria();
        int diasGracia = props.getMora().getDiasGracia();

        return cronogramaRepository.cuotasPendientes(idContrato).stream()
                .map(c -> mapper.toCuotaResponse(c,
                        MoraCalculator.diasAtraso(c.getFechaVenc(), hoy),
                        MoraCalculator.calcular(c, hoy, tasaDiaria, diasGracia)))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PagoResponse> historialPorContrato(Integer idContrato) {
        return pagoRepository.findByContrato(idContrato).stream()
                .map(mapper::toPagoResponse).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PagoResponse obtener(Integer idPago) {
        return pagoRepository.findById(idPago)
                .map(mapper::toPagoResponse)
                .orElseThrow(() -> NotFoundException.de("Pago", idPago));
    }

    /** Correlativo RC-AAAA-NNNNNN, garantizando que no colisione con uno ya emitido. */
    private String siguienteRecibo(int anio) {
        long correlativo = pagoRepository.contarPorAnio(anio) + 1;
        String numero;
        do {
            numero = String.format("RC-%d-%06d", anio, correlativo);
            correlativo++;
        } while (pagoRepository.existsByNumeroRecibo(numero));
        return numero;
    }

    private Usuario usuarioActual() {
        Integer id = SesionActual.idUsuario()
                .orElseThrow(() -> new NegocioException("No hay una sesion valida para registrar el pago."));
        return usuarioRepository.findById(id)
                .orElseThrow(() -> NotFoundException.de("Usuario", id));
    }
}
