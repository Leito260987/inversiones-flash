import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { AuthService } from '../core/services/auth.service';
import { NotificacionService } from '../core/services/notificacion.service';
import { LoaderComponent } from '../shared/components/loader.component';
import { Rol } from '../core/models/comunes.model';

interface ItemMenu {
  ruta: string;
  etiqueta: string;
  icono: string;
  roles: Rol[];
}

/**
 * Shell de la aplicacion: barra superior y menu lateral.
 *
 * RF8 - El menu solo muestra los modulos del rol en sesion. Es comodidad, no
 * seguridad: aunque alguien escriba la URL a mano, el roleGuard lo detiene y el
 * backend responde 403.
 * RNF10 - En movil el menu lateral se convierte en un offcanvas de Bootstrap.
 */
@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, LoaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-loader />

    <!-- ===== Barra superior ===== -->
    <nav class="navbar navbar-expand navbar-dark bg-marca sticky-top shadow-sm">
      <div class="container-fluid">
        <button class="btn btn-link text-white d-lg-none px-2" type="button"
                (click)="alternarMenu()" aria-label="Abrir menu">
          <i class="bi bi-list fs-4" aria-hidden="true"></i>
        </button>

        <a class="navbar-brand d-flex align-items-center gap-2" routerLink="/inicio">
          <i class="bi bi-cash-coin" aria-hidden="true"></i>
          <span class="fw-bold">Inversiones Flash</span>
        </a>

        <div class="ms-auto dropdown">
          <button class="btn btn-link text-white text-decoration-none dropdown-toggle d-flex align-items-center gap-2"
                  type="button" data-bs-toggle="dropdown" aria-expanded="false">
            <i class="bi bi-person-circle fs-5" aria-hidden="true"></i>
            <span class="d-none d-sm-inline text-start lh-sm">
              <span class="d-block small fw-semibold">{{ auth.nombre() }}</span>
              <span class="d-block" style="font-size: .7rem; opacity: .8;">
                {{ auth.rol() }} &middot; {{ auth.sede() }}
              </span>
            </span>
          </button>
          <ul class="dropdown-menu dropdown-menu-end shadow">
            <li class="dropdown-header">
              {{ auth.nombre() }}<br>
              <small class="text-muted">{{ auth.rol() }} - {{ auth.sede() }}</small>
            </li>
            <li><hr class="dropdown-divider"></li>
            <li>
              <button class="dropdown-item text-danger" type="button" (click)="cerrarSesion()">
                <i class="bi bi-box-arrow-right me-2" aria-hidden="true"></i>Cerrar sesion
              </button>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <div class="container-fluid">
      <div class="row">

        <!-- ===== Menu lateral ===== -->
        <aside class="col-lg-2 px-0 bg-white border-end"
               [class.d-none]="!menuAbierto()"
               [class.d-lg-block]="true"
               style="min-height: calc(100vh - 56px);">
          <nav class="nav flex-column py-3">
            @for (item of menuVisible(); track item.ruta) {
              <a class="nav-link d-flex align-items-center gap-2 px-3 py-2 text-dark"
                 [routerLink]="item.ruta"
                 routerLinkActive="active fw-semibold text-marca bg-light border-start border-3"
                 (click)="cerrarMenuEnMovil()">
                <i class="bi {{ item.icono }}" aria-hidden="true"></i>
                <span>{{ item.etiqueta }}</span>
              </a>
            }
          </nav>
        </aside>

        <!-- ===== Contenido ===== -->
        <main class="col-lg-10 py-4 px-3 px-md-4">
          <router-outlet />
        </main>
      </div>
    </div>
  `
})
export class ShellComponent {

  readonly auth = inject(AuthService);
  private readonly notificacion = inject(NotificacionService);

  readonly menuAbierto = signal(false);

  /** Mapa de navegacion. Los roles replican los de SecurityConfig del backend. */
  private readonly menu: ItemMenu[] = [
    { ruta: '/inicio',     etiqueta: 'Inicio',      icono: 'bi-house-door',   roles: ['ADMINISTRADOR', 'ANALISTA', 'CAJERO'] },
    { ruta: '/clientes',   etiqueta: 'Clientes',    icono: 'bi-people',       roles: ['ANALISTA', 'ADMINISTRADOR'] },
    { ruta: '/garantias',  etiqueta: 'Garantias',   icono: 'bi-safe',         roles: ['ANALISTA', 'ADMINISTRADOR'] },
    { ruta: '/contratos',  etiqueta: 'Contratos',   icono: 'bi-file-earmark-text', roles: ['ANALISTA', 'CAJERO', 'ADMINISTRADOR'] },
    { ruta: '/pagos',      etiqueta: 'Pagos',       icono: 'bi-cash-stack',   roles: ['CAJERO', 'ADMINISTRADOR'] },
    { ruta: '/consultas',  etiqueta: 'Consultas',   icono: 'bi-search',       roles: ['ANALISTA', 'CAJERO', 'ADMINISTRADOR'] },
    { ruta: '/reportes',   etiqueta: 'Reportes',    icono: 'bi-bar-chart',    roles: ['ANALISTA', 'ADMINISTRADOR'] },
    { ruta: '/usuarios',   etiqueta: 'Usuarios',    icono: 'bi-person-gear',  roles: ['ADMINISTRADOR'] },
    { ruta: '/auditoria',  etiqueta: 'Auditoria',   icono: 'bi-clipboard-check', roles: ['ADMINISTRADOR'] }
  ];

  readonly menuVisible = computed(() => {
    const rol = this.auth.rol();
    return rol ? this.menu.filter(item => item.roles.includes(rol)) : [];
  });

  alternarMenu(): void {
    this.menuAbierto.update(v => !v);
  }

  cerrarMenuEnMovil(): void {
    if (window.innerWidth < 992) {
      this.menuAbierto.set(false);
    }
  }

  async cerrarSesion(): Promise<void> {
    const resultado = await this.notificacion.confirmar(
      'Cerrar sesion',
      'Se cerrara su sesion actual.',
      'Si, cerrar'
    );
    if (resultado.isConfirmed) {
      this.auth.logout();
    }
  }
}
