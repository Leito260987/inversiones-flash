import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/**
 * RNF9 - Un mismo estado se ve igual en toda la aplicacion.
 * Las clases estado-* estan definidas en styles.css.
 */
@Component({
  selector: 'app-estado-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span [class]="'estado-' + clase">{{ estado }}</span>`
})
export class EstadoBadgeComponent {
  @Input({ required: true }) estado = '';

  get clase(): string {
    return this.estado.toLowerCase();
  }
}
