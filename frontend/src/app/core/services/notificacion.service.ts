import { Injectable } from '@angular/core';
import Swal, { SweetAlertResult } from 'sweetalert2';

/**
 * RNF5 - Toda confirmacion, exito o error pasa por aqui, de modo que los
 * mensajes se ven iguales en los nueve modulos.
 */
@Injectable({ providedIn: 'root' })
export class NotificacionService {

  private readonly colorMarca = '#154379';

  exito(titulo: string, texto?: string): void {
    void Swal.fire({
      icon: 'success',
      title: titulo,
      text: texto,
      confirmButtonColor: this.colorMarca,
      timer: 2200,
      timerProgressBar: true
    });
  }

  /** Aviso discreto en la esquina, para acciones frecuentes como registrar un pago. */
  toast(titulo: string): void {
    void Swal.fire({
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: titulo,
      showConfirmButton: false,
      timer: 2500,
      timerProgressBar: true
    });
  }

  error(titulo: string, texto?: string): void {
    void Swal.fire({
      icon: 'error',
      title: titulo,
      text: texto,
      confirmButtonColor: this.colorMarca
    });
  }

  /** Errores de validacion campo a campo devueltos por Bean Validation. */
  errorValidacion(campos: Record<string, string>): void {
    const lista = Object.entries(campos)
      .map(([campo, mensaje]) => `<li><strong>${campo}</strong>: ${mensaje}</li>`)
      .join('');
    void Swal.fire({
      icon: 'warning',
      title: 'Revise los datos ingresados',
      html: `<ul class="text-start mb-0">${lista}</ul>`,
      confirmButtonColor: this.colorMarca
    });
  }

  advertencia(titulo: string, texto?: string): void {
    void Swal.fire({
      icon: 'warning',
      title: titulo,
      text: texto,
      confirmButtonColor: this.colorMarca
    });
  }

  confirmar(titulo: string, texto: string, textoBoton = 'Si, continuar'): Promise<SweetAlertResult> {
    return Swal.fire({
      icon: 'question',
      title: titulo,
      text: texto,
      showCancelButton: true,
      confirmButtonText: textoBoton,
      cancelButtonText: 'Cancelar',
      confirmButtonColor: this.colorMarca,
      cancelButtonColor: '#6c757d',
      reverseButtons: true
    });
  }

  /** Confirmacion de acciones destructivas o irreversibles. */
  confirmarPeligro(titulo: string, texto: string, textoBoton = 'Si, continuar'): Promise<SweetAlertResult> {
    return Swal.fire({
      icon: 'warning',
      title: titulo,
      text: texto,
      showCancelButton: true,
      confirmButtonText: textoBoton,
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc2626',
      cancelButtonColor: '#6c757d',
      reverseButtons: true
    });
  }
}
