package com.inversionesflash.api.service.impl;

import com.inversionesflash.api.dto.request.LoginRequest;
import com.inversionesflash.api.dto.response.LoginResponse;
import com.inversionesflash.api.entity.Usuario;
import com.inversionesflash.api.repository.UsuarioRepository;
import com.inversionesflash.api.security.JwtService;
import com.inversionesflash.api.service.AuthService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/**
 * CU001 - Autenticacion.
 * El mensaje de error es identico para usuario inexistente y contrasena incorrecta:
 * evita revelar que credenciales existen (RNF8).
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AuthServiceImpl implements AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Override
    @Transactional(readOnly = true)
    public LoginResponse login(LoginRequest request) {

        Usuario usuario = usuarioRepository.findByUsuario(request.getUsuario())
                .orElseThrow(() -> new BadCredentialsException("Credenciales invalidas"));

        if (!passwordEncoder.matches(request.getPassword(), usuario.getPasswordHash())) {
            log.warn("Intento de acceso fallido para el usuario '{}'", request.getUsuario());
            throw new BadCredentialsException("Credenciales invalidas");
        }

        if (!usuario.estaActivo()) {
            throw new DisabledException("Usuario inactivo");
        }

        String token = jwtService.generarToken(usuario);
        log.info("Ingreso correcto: usuario={} rol={} sede={}",
                usuario.getUsuario(), usuario.getRol().getNombreRol(), usuario.getSede().getNombreSede());

        return LoginResponse.builder()
                .token(token)
                .tipo("Bearer")
                .expiraEnSegundos(jwtService.segundosDeVida())
                .idUsuario(usuario.getIdUsuario())
                .usuario(usuario.getUsuario())
                .nombreCompleto(usuario.getNombreCompleto())
                .rol(usuario.getRol().getNombreRol())
                .idSede(usuario.getSede().getIdSede())
                .sede(usuario.getSede().getNombreSede())
                .build();
    }
}
