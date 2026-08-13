package com.inversionesflash.api.service;

import com.inversionesflash.api.dto.request.UsuarioRequest;
import com.inversionesflash.api.dto.response.PageResponse;
import com.inversionesflash.api.dto.response.UsuarioResponse;
import org.springframework.data.domain.Pageable;

/** RF8, CU008 */
public interface UsuarioService {
    PageResponse<UsuarioResponse> listar(Pageable pageable);
    UsuarioResponse obtener(Integer id);
    UsuarioResponse crear(UsuarioRequest request);
    UsuarioResponse actualizar(Integer id, UsuarioRequest request);
    UsuarioResponse cambiarEstado(Integer id, boolean activo);
}
