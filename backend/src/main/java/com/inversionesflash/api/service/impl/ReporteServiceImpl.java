package com.inversionesflash.api.service.impl;

import com.inversionesflash.api.dto.response.ArchivoReporte;
import com.inversionesflash.api.dto.response.ResumenReporte;
import com.inversionesflash.api.entity.Contrato;
import com.inversionesflash.api.entity.CronogramaPago;
import com.inversionesflash.api.entity.Pago;
import com.inversionesflash.api.entity.Sede;
import com.inversionesflash.api.entity.enums.EstadoContrato;
import com.inversionesflash.api.exception.NegocioException;
import com.inversionesflash.api.repository.ContratoRepository;
import com.inversionesflash.api.repository.CronogramaPagoRepository;
import com.inversionesflash.api.repository.PagoRepository;
import com.inversionesflash.api.repository.SedeRepository;
import com.inversionesflash.api.service.ReporteExporter;
import com.inversionesflash.api.service.ReporteService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

/**
 * RF7, CU007 - Consolidado de colocaciones, recaudacion y morosidad.
 *
 * OCP: el servicio no conoce PDF ni Excel. Recibe por inyeccion todas las
 * implementaciones de ReporteExporter y delega segun el formato solicitado,
 * de modo que agregar un formato nuevo no obliga a tocar esta clase.
 */
@Service
@RequiredArgsConstructor
public class ReporteServiceImpl implements ReporteService {

    private final ContratoRepository contratoRepository;
    private final PagoRepository pagoRepository;
    private final CronogramaPagoRepository cronogramaRepository;
    private final SedeRepository sedeRepository;
    private final List<ReporteExporter> exporters;

    @Override
    @Transactional(readOnly = true)
    public ResumenReporte resumen(LocalDate desde, LocalDate hasta, Integer idSede) {
        LocalDate ini = desde != null ? desde : LocalDate.now().withDayOfMonth(1);
        LocalDate fin = hasta != null ? hasta : LocalDate.now();

        if (ini.isAfter(fin)) {
            throw new NegocioException("La fecha inicial no puede ser posterior a la fecha final.");
        }

        List<Contrato> contratos = contratoRepository.reportePorRango(ini, fin, idSede);
        List<Pago> pagos = pagoRepository.reportePorRango(ini.atStartOfDay(), fin.atTime(LocalTime.MAX), idSede);
        List<CronogramaPago> enMora = cronogramaRepository.cuotasEnMora(LocalDate.now(), idSede);

        BigDecimal colocado = suma(contratos, Contrato::getMonto);
        BigDecimal recaudado = suma(pagos, Pago::getMontoPagado);
        BigDecimal mora = suma(pagos, Pago::getMoraAplicada);

        long clientesEnMora = enMora.stream()
                .map(c -> c.getContrato().getCliente().getIdCliente())
                .distinct().count();

        return ResumenReporte.builder()
                .periodo(ini + " a " + fin)
                .totalColocado(colocado)
                .totalRecaudado(recaudado)
                .totalMora(mora)
                .contratosEmitidos(contratos.size())
                .contratosVigentes(contratos.stream()
                        .filter(c -> EstadoContrato.VIGENTE.equals(c.getEstado())).count())
                .clientesEnMora(clientesEnMora)
                .porSede(agruparPorSede(contratos, pagos, enMora))
                .build();
    }

    @Override
    @Transactional(readOnly = true)
    public ArchivoReporte exportar(String formato, LocalDate desde, LocalDate hasta, Integer idSede) {
        ReporteExporter exporter = exporter(formato);
        return ArchivoReporte.builder()
                .contenido(exporter.exportar(resumen(desde, hasta, idSede)))
                .contentType(exporter.contentType())
                .nombreArchivo("reporte-inversiones-flash-" + LocalDate.now() + "." + exporter.extension())
                .build();
    }

    /** Localiza la estrategia de exportacion solicitada (OCP). */
    private ReporteExporter exporter(String formato) {
        String f = formato == null ? "pdf" : formato.toLowerCase().trim();
        return exporters.stream()
                .filter(e -> e.formato().equals(f))
                .findFirst()
                .orElseThrow(() -> new NegocioException(
                        "Formato de reporte no soportado: " + formato + ". Disponibles: "
                                + exporters.stream().map(ReporteExporter::formato).collect(Collectors.joining(", "))));
    }

    private List<ResumenReporte.ItemSede> agruparPorSede(List<Contrato> contratos,
                                                         List<Pago> pagos,
                                                         List<CronogramaPago> enMora) {
        Map<Integer, ResumenReporte.ItemSede.ItemSedeBuilder> acumulado = new LinkedHashMap<>();

        for (Sede sede : sedeRepository.findAll()) {
            acumulado.put(sede.getIdSede(), ResumenReporte.ItemSede.builder()
                    .idSede(sede.getIdSede())
                    .sede(sede.getNombreSede())
                    .contratos(0)
                    .colocado(BigDecimal.ZERO)
                    .recaudado(BigDecimal.ZERO)
                    .mora(BigDecimal.ZERO));
        }

        Map<Integer, List<Contrato>> contratosPorSede = contratos.stream()
                .collect(Collectors.groupingBy(c -> c.getSede().getIdSede()));
        Map<Integer, List<Pago>> pagosPorSede = pagos.stream()
                .collect(Collectors.groupingBy(p -> p.getCuota().getContrato().getSede().getIdSede()));
        Map<Integer, List<CronogramaPago>> moraPorSede = enMora.stream()
                .collect(Collectors.groupingBy(c -> c.getContrato().getSede().getIdSede()));

        return acumulado.entrySet().stream()
                .map(e -> {
                    Integer id = e.getKey();
                    List<Contrato> cs = contratosPorSede.getOrDefault(id, List.of());
                    List<Pago> ps = pagosPorSede.getOrDefault(id, List.of());
                    List<CronogramaPago> ms = moraPorSede.getOrDefault(id, List.of());
                    return e.getValue()
                            .contratos(cs.size())
                            .colocado(suma(cs, Contrato::getMonto))
                            .recaudado(suma(ps, Pago::getMontoPagado))
                            .mora(suma(ms, CronogramaPago::getSaldoPendiente))
                            .build();
                })
                .toList();
    }

    private <T> BigDecimal suma(List<T> lista, Function<T, BigDecimal> extractor) {
        return lista.stream()
                .map(extractor)
                .filter(java.util.Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .setScale(2, java.math.RoundingMode.HALF_UP);
    }
}
