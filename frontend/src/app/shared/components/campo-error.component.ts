import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

import { mensajeDeError } from '../utils/validaciones';

/**
 * RNF5 - Mensaje de error inline bajo cada campo.
 * Solo aparece cuando el control fue tocado o el formulario se intento enviar,
 * para no llenar de rojo un formulario recien abierto.
 */
@Component({
  selector: 'app-campo-error',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (visible) {
      <div class="invalid-feedback">{{ mensaje }}</div>
    }
  `
})
export class CampoErrorComponent {
  @Input({ required: true }) control!: AbstractControl | null;
  @Input() etiqueta = 'Este campo';
  @Input() enviado = false;

  get visible(): boolean {
    return !!this.control && this.control.invalid && (this.control.touched || this.enviado);
  }

  get mensaje(): string {
    return mensajeDeError(this.control, this.etiqueta);
  }
}
