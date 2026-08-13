package com.inversionesflash.api.service;

import com.inversionesflash.api.dto.request.ContratoRequest;
import com.inversionesflash.api.dto.response.ContratoResponse;
import com.inversionesflash.api.dto.response.CuotaResponse;
import com.inversionesflash.api.dto.response.PageResponse;
import org.springframework.data.domain.Pageable;

import java.util.List;

/** RF3, RF4, CU004 */
public interface ContratoService {
    ContratoResponse generar(ContratoRequest request);
    ContratoResponse obtener(Integer id);
    ContratoResponse obtenerPorNumero(String numeroContrato);
    List<CuotaResponse> cronograma(Integer idContrato);
    PageResponse<ContratoResponse> listar(Integer idSede, String estado, Pageable pageable);
    List<ContratoResponse> buscar(String criterio);
    ContratoResponse anular(Integer id, String motivo);
}
