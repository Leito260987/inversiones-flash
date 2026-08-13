import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** RF8 - Destino del roleGuard cuando el rol no cubre la ruta solicitada. */
@Component({
  selector: 'app-sin-permiso',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="d-flex flex-column align-items-center justify-content-center text-center py-5">
      <i class="bi bi-shield-lock text-danger" style="font-size: 4rem;" aria-hidden="true"></i>
      <h1 class="h4 mt-3">Acceso restringido</h1>
      <p class="text-muted mb-4" style="max-width: 32rem;">
        Su rol no tiene permiso para ingresar a este modulo.
        Si considera que se trata de un error, comuniquese con el administrador del sistema.
      </p>
      <a routerLink="/inicio" class="btn btn-marca">
        <i class="bi bi-house-door me-2" aria-hidden="true"></i>Volver al inicio
      </a>
    </div>
  `
})
export class SinPermisoComponent {}
