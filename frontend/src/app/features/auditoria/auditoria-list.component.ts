import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Auditoria, Usuario } from '../../core/models';
import { AuditoriaService } from '../../core/services/auditoria.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { hoyIso } from '../../shared/utils/descargas';

/**
 * CU009 - Consulta de la bitacora.
 *
 * RF10 - La vista es estrictamente de solo lectura: no hay boton de editar ni
 * de eliminar, en linea con el backend, cuyo controlador solo declara GET y
 * cuya entidad esta marcada como @Immutable. Los registros los escriben los
 * triggers de MySQL, no la aplicacion.
 */
@Component({
  selector: 'app-auditoria-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-3">
      <h1 class="h4 text-marca mb-1">Auditoria</h1>
      <p class="text-muted small mb-0">Bitacora de operaciones del sistema (RF10)</p>
    </div>

    <div class="alert alert-secondary d-flex align-items-center gap-2 py-2 small">
      <i class="bi bi-shield-lock" aria-hidden="true"></i>
      <span>
        Registro inalterable. Los asientos los generan los disparadores de la base de datos
        y no pueden modificarse ni eliminarse desde el sistema.
      </span>
    </div>

    <!-- ===== Filtros ===== -->
    <div class="card mb-3">
      <div class="card-body">
        <div class="row g-3 align-items-end">
          <div class="col-12 col-md-3">
            <label for="usuario" class="form-label small">Usuario</label>
            <select id="usuario" class="form-select" [(ngModel)]="idUsuario">
              <option [ngValue]="null">Todos</option>
              @for (u of usuarios(); track u.idUsuario) {
                <option [ngValue]="u.idUsuario">{{ u.usuario }} - {{ u.nombreCompleto }}</option>
              }
            </select>
          </div>

          <div class="col-6 col-md-3">
            <label for="tabla" class="form-label small">Tabla afectada</label>
            <select id="tabla" class="form-select" [(ngModel)]="tabla">
              <option value="">Todas</option>
              @for (t of tablas; track t) {
                <option [value]="t">{{ t }}</option>
              }
            </select>
          </div>

          <div class="col-6 col-md-2">
            <label for="desde" class="form-label small">Desde</label>
            <input id="desde" type="date" class="form-control" [(ngModel)]="desde" [max]="hoy">
          </div>

          <div class="col-6 col-md-2">
            <label for="hasta" class="form-label small">Hasta</label>
            <input id="hasta" type="date" class="form-control" [(ngModel)]="hasta" [max]="hoy">
          </div>

          <div class="col-6 col-md-2 d-grid">
            <button type="button" class="btn btn-marca" (click)="consultar()">
              <i class="bi bi-funnel me-1" aria-hidden="true"></i>Filtrar
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- ===== Bitacora ===== -->
    <div class="card">
      <div class="card-header d-flex justify-content-between align-items-center">
        <span>Movimientos registrados</span>
        <small class="text-muted fw-normal">{{ total() }} asiento(s)</small>
      </div>

      <div class="table-responsive">
        <table class="table table-sm table-hover mb-0">
          <thead>
            <tr>
              <th scope="col">Fecha y hora</th>
              <th scope="col">Usuario</th>
              <th scope="col" class="text-center">Accion</th>
              <th scope="col">Tabla</th>
              <th scope="col" class="text-center d-none d-md-table-cell">Registro</th>
              <th scope="col" class="d-none d-lg-table-cell">Detalle</th>
            </tr>
          </thead>
          <tbody>
            @for (a of asientos(); track a.idAuditoria) {
              <tr>
                <td class="text-nowrap small">{{ a.fechaHora | date:'dd/MM/yyyy HH:mm:ss' }}</td>
                <td>
                  {{ a.usuario }}
                  @if (a.rol) {
                    <span class="d-block small text-muted">{{ a.rol }}</span>
                  }
                </td>
                <td class="text-center">
                  <span class="badge" [class]="claseAccion(a.accion)">{{ a.accion }}</span>
                </td>
                <td class="font-monospace small">{{ a.tablaAfectada }}</td>
                <td class="text-center d-none d-md-table-cell small text-muted">
                  {{ a.idRegistro ?? '-' }}
                </td>
                <td class="d-none d-lg-table-cell small text-muted">{{ a.detalle ?? '-' }}</td>
              </tr>
            } @empty {
              <tr>
                <td colspan="6" class="text-center text-muted py-4">
                  No hay movimientos para los filtros seleccionados.
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      @if (totalPaginas() > 1) {
        <div class="card-footer d-flex justify-content-between align-items-center">
          <small class="text-muted">Pagina {{ pagina() + 1 }} de {{ totalPaginas() }}</small>
          <nav aria-label="Paginacion de la bitacora">
            <ul class="pagination pagination-sm mb-0">
              <li class="page-item" [class.disabled]="pagina() === 0">
                <button type="button" class="page-link" (click)="irA(pagina() - 1)">
                  <i class="bi bi-chevron-left" aria-hidden="true"></i>
                </button>
              </li>
              <li class="page-item" [class.disabled]="pagina() >= totalPaginas() - 1">
                <button type="button" class="page-link" (click)="irA(pagina() + 1)">
                  <i class="bi bi-chevron-right" aria-hidden="true"></i>
                </button>
              </li>
            </ul>
          </nav>
        </div>
      }
    </div>
  `
})
export class AuditoriaListComponent implements OnInit {

  private readonly auditoriaService = inject(AuditoriaService);
  private readonly usuarioService = inject(UsuarioService);

  readonly hoy = hoyIso();
  readonly tablas = ['cliente', 'garantia', 'contrato', 'pago', 'usuario'];

  idUsuario: number | null = null;
  tabla = '';
  desde = '';
  hasta = '';

  readonly asientos = signal<Auditoria[]>([]);
  readonly usuarios = signal<Usuario[]>([]);
  readonly total = signal(0);
  readonly totalPaginas = signal(0);
  readonly pagina = signal(0);

  ngOnInit(): void {
    this.usuarioService.listar({ size: 100 })
      .subscribe(pagina => this.usuarios.set(pagina.contenido));
    this.consultar();
  }

  consultar(): void {
    this.pagina.set(0);
    this.cargar();
  }

  private cargar(): void {
    this.auditoriaService.consultar({
      usuario: this.idUsuario ?? undefined,
      tabla: this.tabla || undefined,
      desde: this.desde || undefined,
      hasta: this.hasta || undefined,
      page: this.pagina(),
      size: 20
    }).subscribe(pagina => {
      this.asientos.set(pagina.contenido);
      this.total.set(pagina.totalElementos);
      this.totalPaginas.set(pagina.totalPaginas);
    });
  }

  irA(pagina: number): void {
    if (pagina < 0 || pagina >= this.totalPaginas()) {
      return;
    }
    this.pagina.set(pagina);
    this.cargar();
  }

  claseAccion(accion: string): string {
    switch (accion) {
      case 'INSERT': return 'bg-success';
      case 'UPDATE': return 'bg-warning text-dark';
      case 'DELETE': return 'bg-danger';
      case 'LOGIN':  return 'bg-info text-dark';
      default:       return 'bg-secondary';
    }
  }
}
