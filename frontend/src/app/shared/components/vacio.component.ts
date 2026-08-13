import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

/** Estado vacio reutilizable para listados y busquedas sin resultados. */
@Component({
  selector: 'app-vacio',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="text-center text-muted py-5">
      <i class="bi {{ icono }} d-block mb-3" style="font-size: 2.5rem;" aria-hidden="true"></i>
      <p class="mb-1 fw-semibold">{{ titulo }}</p>
      @if (descripcion) {
        <p class="small mb-0">{{ descripcion }}</p>
      }
    </div>
  `
})
export class VacioComponent {
  @Input() icono = 'bi-inbox';
  @Input({ required: true }) titulo = '';
  @Input() descripcion = '';
}
