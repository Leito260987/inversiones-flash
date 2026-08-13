package com.inversionesflash.api.dto.response;

import lombok.Builder;
import lombok.Getter;

/** RF7 - Encapsula el binario exportado junto con sus metadatos de descarga. */
@Getter @Builder
public class ArchivoReporte {
    private byte[] contenido;
    private String contentType;
    private String nombreArchivo;
}
