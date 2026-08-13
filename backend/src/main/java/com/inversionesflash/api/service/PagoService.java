package com.inversionesflash.api.service;

import com.inversionesflash.api.dto.request.PagoRequest;
import com.inversionesflash.api.dto.response.CuotaResponse;
import com.inversionesflash.api.dto.response.PagoResponse;

import java.util.List;

/** RF5, RF6, CU005 */
public interface PagoService {
    PagoResponse registrar(PagoRequest request);
    /** Cuotas exigibles de un contrato con su mora calculada al dia de hoy. */
    List<CuotaResponse> cuotasPorCobrar(Integer idContrato);
    List<PagoResponse> historialPorContrato(Integer idContrato);
    PagoResponse obtener(Integer idPago);
}
