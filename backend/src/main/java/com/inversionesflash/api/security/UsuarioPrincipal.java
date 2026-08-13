package com.inversionesflash.api.security;

import com.inversionesflash.api.entity.Usuario;
import lombok.Getter;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.util.Collection;
import java.util.List;

/** Adaptador entre la entidad Usuario y el modelo de seguridad de Spring. */
@Getter
public class UsuarioPrincipal implements UserDetails {

    private final Integer idUsuario;
    private final String username;
    private final String password;
    private final String nombreCompleto;
    private final String rol;
    private final Integer idSede;
    private final boolean activo;

    public UsuarioPrincipal(Usuario u) {
        this.idUsuario = u.getIdUsuario();
        this.username = u.getUsuario();
        this.password = u.getPasswordHash();
        this.nombreCompleto = u.getNombreCompleto();
        this.rol = u.getRol().getNombreRol();
        this.idSede = u.getSede().getIdSede();
        this.activo = u.estaActivo();
    }

    public UsuarioPrincipal(Integer idUsuario, String username, String rol, Integer idSede, String nombreCompleto) {
        this.idUsuario = idUsuario;
        this.username = username;
        this.password = "";
        this.nombreCompleto = nombreCompleto;
        this.rol = rol;
        this.idSede = idSede;
        this.activo = true;
    }

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        // hasRole("ANALISTA") espera la autoridad "ROLE_ANALISTA"
        return List.of(new SimpleGrantedAuthority("ROLE_" + rol));
    }

    @Override public boolean isAccountNonExpired()     { return true; }
    @Override public boolean isAccountNonLocked()      { return activo; }
    @Override public boolean isCredentialsNonExpired() { return true; }
    @Override public boolean isEnabled()               { return activo; }
}
