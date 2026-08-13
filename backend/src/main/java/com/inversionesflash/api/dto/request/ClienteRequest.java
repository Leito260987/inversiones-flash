package com.inversionesflash.api.dto.request;

import jakarta.validation.constraints.*;
import lombok.Data;

/** RF1, CU002 - Las validaciones replican exactamente las del formulario reactivo de Angular. */
@Data
public class ClienteRequest {

    @NotBlank(message = "El DNI es obligatorio")
    @Pattern(regexp = "^\\d{8}$", message = "El DNI debe tener exactamente 8 digitos")
    private String dni;

    @NotBlank(message = "Los nombres son obligatorios")
    @Size(max = 100, message = "Los nombres admiten maximo 100 caracteres")
    private String nombres;

    @NotBlank(message = "Los apellidos son obligatorios")
    @Size(max = 100, message = "Los apellidos admiten maximo 100 caracteres")
    private String apellidos;

    @NotBlank(message = "El telefono es obligatorio")
    @Pattern(regexp = "^\\d{9}$", message = "El telefono debe tener exactamente 9 digitos")
    private String telefono;

    @Email(message = "El correo electronico no tiene un formato valido")
    @Size(max = 100, message = "El correo admite maximo 100 caracteres")
    private String email;

    @Size(max = 150, message = "La direccion admite maximo 150 caracteres")
    private String direccion;
}
