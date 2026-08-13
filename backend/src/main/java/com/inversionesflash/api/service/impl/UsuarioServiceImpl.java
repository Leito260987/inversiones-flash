package com.inversionesflash.api.service.impl;

import com.inversionesflash.api.dto.request.UsuarioRequest;
import com.inversionesflash.api.dto.response.PageResponse;
import com.inversionesflash.api.dto.response.UsuarioResponse;
import com.inversionesflash.api.entity.Rol;
import com.inversionesflash.api.entity.Sede;
import com.inversionesflash.api.entity.Usuario;
import com.inversionesflash.api.entity.enums.EstadoGeneral;
import com.inversionesflash.api.exception.DuplicadoException;
import com.inversionesflash.api.exception.NegocioException;
import com.inversionesflash.api.exception.NotFoundException;
import com.inversionesflash.api.mapper.DtoMapper;
import com.inversionesflash.api.repository.RolRepository;
import com.inversionesflash.api.repository.SedeRepository;
import com.inversionesflash.api.repository.UsuarioRepository;
import com.inversionesflash.api.security.SesionActual;
import com.inversionesflash.api.service.UsuarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Pageable;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * RF8, CU008 - Administracion de usuarios y roles.
 * La contrasena solo se almacena como hash BCrypt y nunca se devuelve al cliente.
 */
@Service
@RequiredArgsConstructor
public class UsuarioServiceImpl implements UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final RolRepository rolRepository;
    private final SedeRepository sedeRepository;
    private final PasswordEncoder passwordEncoder;
    private final DtoMapper mapper;
    private final AuditoriaContext auditoria;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<UsuarioResponse> listar(Pageable pageable) {
        return PageResponse.de(usuarioRepository.findAll(pageable), mapper::toUsuarioResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public UsuarioResponse obtener(Integer id) {
        return mapper.toUsuarioResponse(buscar(id));
    }

    @Override
    @Transactional
    public UsuarioResponse crear(UsuarioRequest request) {
        auditoria.marcarUsuarioActual();

        if (usuarioRepository.existsByUsuario(request.getUsuario())) {
            throw new DuplicadoException("El nombre de usuario '" + request.getUsuario() + "' ya esta en uso.");
        }
        if (request.getPassword() == null || request.getPassword().isBlank()) {
            throw new NegocioException("La contrasena es obligatoria al crear un usuario.");
        }

        Usuario usuario = Usuario.builder()
                .usuario(request.getUsuario())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .nombreCompleto(request.getNombreCompleto().trim())
                .rol(rol(request.getIdRol()))
                .sede(sede(request.getIdSede()))
                .estado(EstadoGeneral.ACTIVO)
                .build();

        return mapper.toUsuarioResponse(usuarioRepository.save(usuario));
    }

    @Override
    @Transactional
    public UsuarioResponse actualizar(Integer id, UsuarioRequest request) {
        auditoria.marcarUsuarioActual();
        Usuario usuario = buscar(id);

        if (!usuario.getUsuario().equals(request.getUsuario())
                && usuarioRepository.existsByUsuario(request.getUsuario())) {
            throw new DuplicadoException("El nombre de usuario '" + request.getUsuario() + "' ya esta en uso.");
        }

        usuario.setUsuario(request.getUsuario());
        usuario.setNombreCompleto(request.getNombreCompleto().trim());
        usuario.setRol(rol(request.getIdRol()));
        usuario.setSede(sede(request.getIdSede()));

        // La contrasena solo se reemplaza si el administrador envio una nueva.
        if (request.getPassword() != null && !request.getPassword().isBlank()) {
            usuario.setPasswordHash(passwordEncoder.encode(request.getPassword()));
        }

        return mapper.toUsuarioResponse(usuarioRepository.save(usuario));
    }

    /** Baja logica. Un administrador no puede desactivarse a si mismo. */
    @Override
    @Transactional
    public UsuarioResponse cambiarEstado(Integer id, boolean activo) {
        auditoria.marcarUsuarioActual();
        Usuario usuario = buscar(id);

        if (!activo && SesionActual.idUsuario().map(id::equals).orElse(false)) {
            throw new NegocioException("No puede desactivar su propio usuario.");
        }

        usuario.setEstado(activo ? EstadoGeneral.ACTIVO : EstadoGeneral.INACTIVO);
        return mapper.toUsuarioResponse(usuarioRepository.save(usuario));
    }

    private Usuario buscar(Integer id) {
        return usuarioRepository.findById(id).orElseThrow(() -> NotFoundException.de("Usuario", id));
    }

    private Rol rol(Integer idRol) {
        return rolRepository.findById(idRol).orElseThrow(() -> NotFoundException.de("Rol", idRol));
    }

    private Sede sede(Integer idSede) {
        return sedeRepository.findById(idSede).orElseThrow(() -> NotFoundException.de("Sede", idSede));
    }
}
