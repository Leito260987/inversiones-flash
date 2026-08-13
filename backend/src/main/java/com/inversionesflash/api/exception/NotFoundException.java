package com.inversionesflash.api.exception;

/** 404 - el recurso solicitado no existe. */
public class NotFoundException extends RuntimeException {
    public NotFoundException(String mensaje) { super(mensaje); }

    public static NotFoundException de(String entidad, Object id) {
        return new NotFoundException(entidad + " con identificador " + id + " no existe.");
    }
}
