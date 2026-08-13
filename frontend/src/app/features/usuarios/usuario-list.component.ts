import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Usuario } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { ColumnaTabla, TablaComponent } from '../../shared/components/tabla.component';

/** CU008 - Administracion de usuarios y roles. Solo ADMINISTRADOR (RF8). */
@Component({
  selector: 'app-usuario-list',
  standalone: true,
  imports: [CommonModule, RouterLink, TablaComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
      <div>
        <h1 class="h4 text-marca mb-1">Usuarios</h1>
        <p class="text-muted small mb-0">Accesos, roles y sedes del personal (RF8)</p>
      </div>
      <a routerLink="/usuarios/nuevo" class="btn btn-marca">
        <i class="bi bi-person-plus me-2" aria-hidden="true"></i>Nuevo usuario
      </a>
    </div>

    <app-tabla
      titulo="Usuarios del sistema"
      [columnas]="columnas"
      [datos]="usuarios()"
      [conAcciones]="true"
      [plantillaAcciones]="acciones"
      [modoServidor]="true"
      [totalElementosServidor]="total()"
      [mostrarBuscador]="false"
      mensajeVacio="No hay usuarios registrados"
      (cambiarPagina)="alCambiarPagina($event)" />

    <ng-template #acciones let-usuario>
      <a [routerLink]="['/usuarios', usuario.idUsuario, 'editar']"
         class="btn btn-sm btn-outline-primary me-1" title="Editar">
        <i class="bi bi-pencil" aria-hidden="true"></i>
      </a>

      @if (usuario.idUsuario === idPropio()) {
        <span class="badge bg-light text-muted border">Sesion actual</span>
      } @else if (usuario.estado === 'ACTIVO') {
        <button type="button" class="btn btn-sm btn-outline-danger"
                (click)="cambiarEstado(usuario, false)" title="Desactivar">
          <i class="bi bi-person-dash" aria-hidden="true"></i>
        </button>
      } @else {
        <button type="button" class="btn btn-sm btn-outline-success"
                (click)="cambiarEstado(usuario, true)" title="Activar">
          <i class="bi bi-person-check" aria-hidden="true"></i>
        </button>
      }
    </ng-template>
  `
})
export class UsuarioListComponent implements OnInit {

  private readonly usuarioService = inject(UsuarioService);
  private readonly notificacion = inject(NotificacionService);
  private readonly auth = inject(AuthService);

  readonly usuarios = signal<Usuario[]>([]);
  readonly total = signal(0);
  readonly idPropio = () => this.auth.idUsuario();

  private pagina = 0;

  readonly columnas: ColumnaTabla<Usuario>[] = [
    { campo: 'usuario',        titulo: 'Usuario' },
    { campo: 'nombreCompleto', titulo: 'Nombre completo' },
    { campo: 'rol',            titulo: 'Rol' },
    { campo: 'sede',           titulo: 'Sede', ocultarEnMovil: true },
    { campo: 'estado',         titulo: 'Estado', tipo: 'estado' }
  ];

  ngOnInit(): void {
    this.cargar();
  }

  private cargar(): void {
    this.usuarioService.listar({ page: this.pagina, size: 10 }).subscribe(pagina => {
      this.usuarios.set(pagina.contenido);
      this.total.set(pagina.totalElementos);
    });
  }

  alCambiarPagina(pagina: number): void {
    this.pagina = pagina;
    this.cargar();
  }

  async cambiarEstado(usuario: Usuario, activo: boolean): Promise<void> {
    const resultado = activo
      ? await this.notificacion.confirmar(
          'Activar usuario',
          `${usuario.nombreCompleto} podra volver a ingresar al sistema.`,
          'Si, activar')
      : await this.notificacion.confirmarPeligro(
          'Desactivar usuario',
          `${usuario.nombreCompleto} no podra iniciar sesion. Sus registros historicos se conservan.`,
          'Si, desactivar');

    if (!resultado.isConfirmed) {
      return;
    }

    this.usuarioService.cambiarEstado(usuario.idUsuario, activo).subscribe(() => {
      this.notificacion.toast(activo ? 'Usuario activado' : 'Usuario desactivado');
      this.cargar();
    });
  }
}
