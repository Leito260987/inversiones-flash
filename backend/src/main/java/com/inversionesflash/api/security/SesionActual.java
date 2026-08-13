package com.inversionesflash.api.security;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.Optional;

/** Acceso al usuario autenticado desde la capa de servicio. */
public final class SesionActual {

    private SesionActual() { }

    public static Optional<UsuarioPrincipal> principal() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof UsuarioPrincipal p) {
            return Optional.of(p);
        }
        return Optional.empty();
    }

    public static Optional<Integer> idUsuario() {
        return principal().map(UsuarioPrincipal::getIdUsuario);
    }

    public static Optional<String> rol() {
        return principal().map(UsuarioPrincipal::getRol);
    }
}
