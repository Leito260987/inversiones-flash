package com.inversionesflash.api.mapper;

import com.inversionesflash.api.dto.response.*;
import com.inversionesflash.api.entity.*;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

/**
 * Convierte entidades a DTO. Los controladores nunca devuelven entidades JPA:
 * eso evita exponer el hash de contrasenas y las relaciones perezosas (seccion 2.1).
 */
@Component
public class DtoMapper {

    public ClienteResponse toClienteResponse(Cliente c) {
        return ClienteResponse.builder()
                .idCliente(c.getIdCliente())
                .dni(c.getDni())
                .nombres(c.getNombres())
                .apellidos(c.getApellidos())
                .nombreCompleto(c.nombreCompleto())
                .telefono(c.getTelefono())
                .email(c.getEmail())
                .direccion(c.getDireccion())
                .estado(c.getEstado().name())
                .fechaRegistro(c.getFechaRegistro())
                .build();
    }

    public GarantiaResponse toGarantiaResponse(Garantia g) {
        return GarantiaResponse.builder()
                .idGarantia(g.getIdGarantia())
                .idCliente(g.getCliente().getIdCliente())
                .dniCliente(g.getCliente().getDni())
                .nombreCliente(g.getCliente().nombreCompleto())
                .tipo(g.getTipo())
                .descripcion(g.getDescripcion())
                .valor(g.getValor())
                .estado(g.getEstado().name())
                .fechaIngreso(g.getFechaIngreso())
                .build();
    }

    public CuotaResponse toCuotaResponse(CronogramaPago cp) {
        return toCuotaResponse(cp, null, null);
    }

    public CuotaResponse toCuotaResponse(CronogramaPago cp, Integer diasAtraso, BigDecimal moraEstimada) {
        return CuotaResponse.builder()
                .idCuota(cp.getIdCuota())
                .idContrato(cp.getContrato().getIdContrato())
                .numCuota(cp.getNumCuota())
                .fechaVenc(cp.getFechaVenc())
                .montoCuota(cp.getMontoCuota())
                .amortizacion(cp.getAmortizacion())
                .interes(cp.getInteres())
                .saldoCapital(cp.getSaldoCapital())
                .saldoPendiente(cp.getSaldoPendiente())
                .estado(cp.getEstado().name())
                .diasAtraso(diasAtraso)
                .moraEstimada(moraEstimada)
                .build();
    }

    public ContratoResponse toContratoResponse(Contrato c) {
        return toContratoResponse(c, null);
    }

    public ContratoResponse toContratoResponse(Contrato c, List<CronogramaPago> cuotas) {
        ContratoResponse.ContratoResponseBuilder b = ContratoResponse.builder()
                .idContrato(c.getIdContrato())
                .numeroContrato(c.getNumeroContrato())
                .idCliente(c.getCliente().getIdCliente())
                .dniCliente(c.getCliente().getDni())
                .nombreCliente(c.getCliente().nombreCompleto())
                .idGarantia(c.getGarantia().getIdGarantia())
                .descripcionGarantia(c.getGarantia().getTipo() + " - " + c.getGarantia().getDescripcion())
                .valorGarantia(c.getGarantia().getValor())
                .idSede(c.getSede().getIdSede())
                .sede(c.getSede().getNombreSede())
                .analista(c.getUsuario().getNombreCompleto())
                .monto(c.getMonto())
                .tasa(c.getTasa())
                .plazoMeses(c.getPlazoMeses())
                .fechaEmision(c.getFechaEmision())
                .estado(c.getEstado().name());

        if (cuotas != null) {
            BigDecimal totalInteres = cuotas.stream().map(CronogramaPago::getInteres)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal totalAPagar = cuotas.stream().map(CronogramaPago::getMontoCuota)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            BigDecimal saldo = cuotas.stream().map(CronogramaPago::getSaldoPendiente)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            b.totalInteres(totalInteres)
             .totalAPagar(totalAPagar)
             .saldoPendiente(saldo)
             .cronograma(cuotas.stream().map(this::toCuotaResponse).toList());
        }
        return b.build();
    }

    public PagoResponse toPagoResponse(Pago p) {
        CronogramaPago cuota = p.getCuota();
        Contrato contrato = cuota.getContrato();
        return PagoResponse.builder()
                .idPago(p.getIdPago())
                .numeroRecibo(p.getNumeroRecibo())
                .idCuota(cuota.getIdCuota())
                .numCuota(cuota.getNumCuota())
                .numeroContrato(contrato.getNumeroContrato())
                .nombreCliente(contrato.getCliente().nombreCompleto())
                .montoCuota(cuota.getMontoCuota())
                .montoPagado(p.getMontoPagado())
                .moraAplicada(p.getMoraAplicada())
                .diasAtraso(p.getDiasAtraso())
                .saldoCuota(cuota.getSaldoPendiente())
                .estadoCuota(cuota.getEstado().name())
                .estadoContrato(contrato.getEstado().name())
                .cajero(p.getUsuario().getNombreCompleto())
                .fechaPago(p.getFechaPago())
                .build();
    }

    public UsuarioResponse toUsuarioResponse(Usuario u) {
        return UsuarioResponse.builder()
                .idUsuario(u.getIdUsuario())
                .usuario(u.getUsuario())
                .nombreCompleto(u.getNombreCompleto())
                .idRol(u.getRol().getIdRol())
                .rol(u.getRol().getNombreRol())
                .idSede(u.getSede().getIdSede())
                .sede(u.getSede().getNombreSede())
                .estado(u.getEstado().name())
                .fechaCreacion(u.getFechaCreacion())
                .build();
    }

    public AuditoriaResponse toAuditoriaResponse(Auditoria a) {
        return AuditoriaResponse.builder()
                .idAuditoria(a.getIdAuditoria())
                .idUsuario(a.getUsuario() != null ? a.getUsuario().getIdUsuario() : null)
                .usuario(a.getUsuario() != null ? a.getUsuario().getUsuario() : "sistema")
                .rol(a.getUsuario() != null ? a.getUsuario().getRol().getNombreRol() : null)
                .accion(a.getAccion().name())
                .tablaAfectada(a.getTablaAfectada())
                .idRegistro(a.getIdRegistro())
                .detalle(a.getDetalle())
                .fechaHora(a.getFechaHora())
                .build();
    }
}
