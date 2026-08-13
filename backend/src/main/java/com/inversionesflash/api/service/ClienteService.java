package com.inversionesflash.api.service;

import com.inversionesflash.api.dto.request.ClienteRequest;
import com.inversionesflash.api.dto.response.ClienteResponse;
import com.inversionesflash.api.dto.response.PageResponse;
import org.springframework.data.domain.Pageable;

/** RF1, CU002 */
public interface ClienteService {
    PageResponse<ClienteResponse> listar(String criterio, String estado, Pageable pageable);
    ClienteResponse obtener(Integer id);
    ClienteResponse obtenerPorDni(String dni);
    ClienteResponse crear(ClienteRequest request);
    ClienteResponse actualizar(Integer id, ClienteRequest request);
    /** Baja logica: preserva la trazabilidad de contratos y pagos ya emitidos. */
    void darDeBaja(Integer id);
    ClienteResponse reactivar(Integer id);
}
