import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { AuthService } from '../core/services/auth.service';
import { Rol } from '../core/models/comunes.model';

interface AccesoRapido {
  ruta: string;
  titulo: string;
  descripcion: string;
  icono: string;
  color: string;
  roles: Rol[];
}

/** Portada con los accesos directos que corresponden al rol en sesion. */
@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [CommonModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-4">
      <h1 class="h3 text-marca mb-1">Bienvenido, {{ auth.nombre() }}</h1>
      <p class="text-muted mb-0">
        {{ auth.rol() }} &middot; {{ auth.sede() }}
      </p>
    </div>

    <div class="row g-3">
      @for (acceso of accesosVisibles(); track acceso.ruta) {
        <div class="col-12 col-sm-6 col-xl-4">
          <a [routerLink]="acceso.ruta" class="text-decoration-none">
            <div class="card h-100">
              <div class="card-body d-flex gap-3 align-items-start">
                <span class="rounded p-3 d-flex align-items-center justify-content-center"
                      [style.background-color]="acceso.color + '1a'">
                  <i class="bi {{ acceso.icono }} fs-4" [style.color]="acceso.color" aria-hidden="true"></i>
                </span>
                <span>
                  <span class="d-block fw-semibold text-dark">{{ acceso.titulo }}</span>
                  <span class="d-block small text-muted">{{ acceso.descripcion }}</span>
                </span>
              </div>
            </div>
          </a>
        </div>
      }
    </div>
  `
})
export class InicioComponent {

  readonly auth = inject(AuthService);

  private readonly accesos: AccesoRapido[] = [
    { ruta: '/clientes',  titulo: 'Clientes',   descripcion: 'Registrar y actualizar clientes',        icono: 'bi-people',            color: '#154379', roles: ['ANALISTA', 'ADMINISTRADOR'] },
    { ruta: '/garantias', titulo: 'Garantias',  descripcion: 'Bienes recibidos en custodia',           icono: 'bi-safe',              color: '#0d9488', roles: ['ANALISTA', 'ADMINISTRADOR'] },
    { ruta: '/contratos', titulo: 'Contratos',  descripcion: 'Emitir prestamos y ver cronogramas',     icono: 'bi-file-earmark-text', color: '#7c3aed', roles: ['ANALISTA', 'CAJERO', 'ADMINISTRADOR'] },
    { ruta: '/pagos',     titulo: 'Pagos',      descripcion: 'Cobrar cuotas y calcular mora',          icono: 'bi-cash-stack',        color: '#f0a500', roles: ['CAJERO', 'ADMINISTRADOR'] },
    { ruta: '/consultas', titulo: 'Consultas',  descripcion: 'Buscar clientes y contratos',            icono: 'bi-search',            color: '#0891b2', roles: ['ANALISTA', 'CAJERO', 'ADMINISTRADOR'] },
    { ruta: '/reportes',  titulo: 'Reportes',   descripcion: 'Recaudacion y morosidad por sede',       icono: 'bi-bar-chart',         color: '#059669', roles: ['ANALISTA', 'ADMINISTRADOR'] },
    { ruta: '/usuarios',  titulo: 'Usuarios',   descripcion: 'Gestionar accesos y roles',              icono: 'bi-person-gear',       color: '#dc2626', roles: ['ADMINISTRADOR'] },
    { ruta: '/auditoria', titulo: 'Auditoria',  descripcion: 'Bitacora de operaciones del sistema',    icono: 'bi-clipboard-check',   color: '#475569', roles: ['ADMINISTRADOR'] }
  ];

  readonly accesosVisibles = computed(() => {
    const rol = this.auth.rol();
    return rol ? this.accesos.filter(a => a.roles.includes(rol)) : [];
  });
}
