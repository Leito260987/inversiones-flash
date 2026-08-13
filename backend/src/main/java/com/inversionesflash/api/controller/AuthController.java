package com.inversionesflash.api.controller;

import com.inversionesflash.api.dto.request.LoginRequest;
import com.inversionesflash.api.dto.response.LoginResponse;
import com.inversionesflash.api.security.SesionActual;
import com.inversionesflash.api.security.UsuarioPrincipal;
import com.inversionesflash.api.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/** CU001 - RF8, RNF1 */
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name = "1. Autenticacion", description = "CU001 - Ingreso al sistema")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    @SecurityRequirements   // endpoint publico
    @Operation(summary = "Inicia sesion y devuelve el token JWT con los claims rol y sede")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/perfil")
    @Operation(summary = "Datos del usuario autenticado, para pintar el shell del frontend")
    public ResponseEntity<Map<String, Object>> perfil() {
        UsuarioPrincipal p = SesionActual.principal()
                .orElseThrow(() -> new IllegalStateException("Sesion no disponible"));
        return ResponseEntity.ok(Map.of(
                "idUsuario", p.getIdUsuario(),
                "usuario", p.getUsername(),
                "nombreCompleto", p.getNombreCompleto(),
                "rol", p.getRol(),
                "idSede", p.getIdSede()));
    }
}
