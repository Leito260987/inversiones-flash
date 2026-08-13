package com.inversionesflash.api.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

/** RF8, CU008 */
@Data
public class UsuarioRequest {

    @NotBlank(message = "El nombre de usuario es obligatorio")
    @Pattern(regexp = "^[a-zA-Z0-9._-]{4,50}$",
             message = "El usuario admite letras, numeros, punto, guion y guion bajo (4 a 50 caracteres)")
    private String usuario;

    /**
     * Obligatoria al crear; opcional al actualizar (si viene vacia se conserva la actual).
     * Se almacena unicamente su hash BCrypt.
     */
    @Size(min = 8, max = 100, message = "La contrasena debe tener entre 8 y 100 caracteres")
    private String password;

    @NotBlank(message = "El nombre completo es obligatorio")
    @Size(max = 150, message = "El nombre completo admite maximo 150 caracteres")
    private String nombreCompleto;

    @NotNull(message = "Debe asignar un rol")
    private Integer idRol;

    @NotNull(message = "Debe asignar una sede")
    private Integer idSede;
}
