package com.inversionesflash.api.security;

import com.inversionesflash.api.config.AppProperties;
import com.inversionesflash.api.entity.Usuario;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

/**
 * RNF1, RNF8 - Emision y verificacion de JWT firmados con HS256.
 * El token transporta los claims "rol" y "sede" que el frontend usa en su roleGuard
 * y el backend en sus reglas de autorizacion (RF8, RF9).
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class JwtService {

    private final AppProperties props;

    private SecretKey key() {
        String secret = props.getJwt().getSecret();
        byte[] bytes;
        try {
            bytes = Decoders.BASE64.decode(secret);
        } catch (IllegalArgumentException ex) {
            bytes = secret.getBytes(StandardCharsets.UTF_8);
        }
        return Keys.hmacShaKeyFor(bytes);
    }

    public String generarToken(Usuario usuario) {
        Instant ahora = Instant.now();
        Instant expira = ahora.plusSeconds(props.getJwt().getExpirationMinutes() * 60);

        return Jwts.builder()
                .issuer(props.getJwt().getIssuer())
                .subject(usuario.getUsuario())
                .claim("idUsuario", usuario.getIdUsuario())
                .claim("nombre", usuario.getNombreCompleto())
                .claim("rol", usuario.getRol().getNombreRol())
                .claim("idSede", usuario.getSede().getIdSede())
                .claim("sede", usuario.getSede().getNombreSede())
                .issuedAt(Date.from(ahora))
                .expiration(Date.from(expira))
                .signWith(key())
                .compact();
    }

    public Claims extraerClaims(String token) {
        return Jwts.parser()
                .verifyWith(key())
                .requireIssuer(props.getJwt().getIssuer())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public boolean esValido(String token) {
        try {
            extraerClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException ex) {
            log.debug("Token JWT invalido: {}", ex.getMessage());
            return false;
        }
    }

    public long segundosDeVida() {
        return props.getJwt().getExpirationMinutes() * 60;
    }
}
