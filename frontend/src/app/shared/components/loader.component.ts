import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { LoadingService } from '../../core/services/loading.service';

/** RNF3 - Barra de progreso global mientras haya peticiones HTTP en curso. */
@Component({
  selector: 'app-loader',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (loading.cargando()) {
      <div class="progress position-fixed top-0 start-0 w-100"
           style="height: 3px; z-index: 2000;"
           role="progressbar" aria-label="Cargando">
        <div class="progress-bar progress-bar-striped progress-bar-animated bg-warning w-100"></div>
      </div>
    }
  `
})
export class LoaderComponent {
  readonly loading = inject(LoadingService);
}
