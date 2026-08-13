package com.inversionesflash.api.exception;

/** 409 - violacion de una restriccion de unicidad de negocio (DNI, usuario...). */
public class DuplicadoException extends RuntimeException {
    public DuplicadoException(String mensaje) { super(mensaje); }
}
