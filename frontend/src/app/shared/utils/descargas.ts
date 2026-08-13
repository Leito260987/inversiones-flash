/**
 * Fuerza la descarga de un Blob recibido de la API.
 * Libera siempre la URL temporal: sin revokeObjectURL el navegador retiene el
 * archivo en memoria hasta recargar la pagina.
 */
export function descargarBlob(blob: Blob, nombreArchivo: string): void {
  const url = window.URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombreArchivo;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  window.URL.revokeObjectURL(url);
}

/** Fecha de hoy en formato ISO (yyyy-MM-dd), util para inputs date y nombres de archivo. */
export function hoyIso(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Primer dia del mes actual en formato ISO. */
export function inicioDeMesIso(): string {
  const hoy = new Date();
  return new Date(hoy.getFullYear(), hoy.getMonth(), 1).toISOString().slice(0, 10);
}
