package com.inversionesflash.api.exception;

/** 400 - la operacion viola una regla de negocio (RNF4). */
public class NegocioException extends RuntimeException {
    public NegocioException(String mensaje) { super(mensaje); }
}
