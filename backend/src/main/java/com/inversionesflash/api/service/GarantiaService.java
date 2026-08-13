package com.inversionesflash.api.service;

import com.inversionesflash.api.dto.request.GarantiaRequest;
import com.inversionesflash.api.dto.response.GarantiaResponse;
import com.inversionesflash.api.dto.response.PageResponse;
import org.springframework.data.domain.Pageable;

import java.util.List;

/** RF2, CU003 */
public interface GarantiaService {
    PageResponse<GarantiaResponse> listar(Integer idCliente, String estado, Pageable pageable);
    List<GarantiaResponse> listarPorCliente(Integer idCliente);
    List<GarantiaResponse> disponibles();
    GarantiaResponse obtener(Integer id);
    GarantiaResponse registrar(GarantiaRequest request);
    GarantiaResponse actualizar(Integer id, GarantiaRequest request);
    GarantiaResponse cambiarEstado(Integer id, String nuevoEstado);
}
