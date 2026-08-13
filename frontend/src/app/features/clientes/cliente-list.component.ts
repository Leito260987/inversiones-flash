import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { Cliente } from '../../core/models';
import { ClienteService } from '../../core/services/cliente.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { ColumnaTabla, TablaComponent } from '../../shared/components/tabla.component';

/**
 * CU002 - Listado de clientes.
 *
 * Usa la tabla en modo servidor: la paginacion y la busqueda las resuelve el
 * backend con los indices idx_cliente_dni / idx_cliente_apellidos, en lugar de
 * traer todo el padron a memoria (RNF3).
 */
@Component({
  selector: 'app-cliente-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, TablaComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
      <div>
        <h1 class="h4 text-marca mb-1">Clientes</h1>
        <p class="text-muted small mb-0">Registro y actualizacion de clientes (RF1)</p>
      </div>
      <a routerLink="/clientes/nuevo" class="btn btn-marca">
        <i class="bi bi-plus-lg me-2" aria-hidden="true"></i>Nuevo cliente
      </a>
    </div>

    <app-tabla
      titulo="Padron de clientes"
      [columnas]="columnas"
      [datos]="clientes()"
      [conAcciones]="true"
      [plantillaAcciones]="acciones"
      [modoServidor]="true"
      [totalElementosServidor]="total()"
      [tamanioPagina]="10"
      placeholderBusqueda="Buscar por DNI, nombres o apellidos"
      mensajeVacio="Aun no hay clientes registrados"
      (buscar)="alBuscar($event)"
      (cambiarPagina)="alCambiarPagina($event)">

      <div acciones class="btn-group btn-group-sm" role="group" aria-label="Filtro por estado">
        @for (opcion of filtrosEstado; track opcion.valor) {
          <button type="button" class="btn"
                  [class.btn-marca]="estado() === opcion.valor"
                  [class.btn-outline-secondary]="estado() !== opcion.valor"
                  (click)="filtrarPorEstado(opcion.valor)">
            {{ opcion.etiqueta }}
          </button>
        }
      </div>
    </app-tabla>

    <ng-template #acciones let-cliente>
      <a [routerLink]="['/clientes', cliente.idCliente, 'editar']"
         class="btn btn-sm btn-outline-primary me-1" title="Editar">
        <i class="bi bi-pencil" aria-hidden="true"></i>
      </a>
      @if (cliente.estado === 'ACTIVO') {
        <button type="button" class="btn btn-sm btn-outline-danger"
                (click)="darDeBaja(cliente)" title="Dar de baja">
          <i class="bi bi-person-dash" aria-hidden="true"></i>
        </button>
      } @else {
        <button type="button" class="btn btn-sm btn-outline-success"
                (click)="reactivar(cliente)" title="Reactivar">
          <i class="bi bi-person-check" aria-hidden="true"></i>
        </button>
      }
    </ng-template>
  `
})
export class ClienteListComponent implements OnInit {

  private readonly clienteService = inject(ClienteService);
  private readonly notificacion = inject(NotificacionService);

  readonly clientes = signal<Cliente[]>([]);
  readonly total = signal(0);
  readonly estado = signal<string>('');

  private criterio = '';
  private pagina = 0;

  readonly filtrosEstado = [
    { valor: '',         etiqueta: 'Todos' },
    { valor: 'ACTIVO',   etiqueta: 'Activos' },
    { valor: 'INACTIVO', etiqueta: 'Inactivos' }
  ];

  readonly columnas: ColumnaTabla<Cliente>[] = [
    { campo: 'dni',            titulo: 'DNI' },
    { campo: 'apellidos',      titulo: 'Apellidos' },
    { campo: 'nombres',        titulo: 'Nombres' },
    { campo: 'telefono',       titulo: 'Telefono', ocultarEnMovil: true },
    { campo: 'email',          titulo: 'Correo',   ocultarEnMovil: true },
    { campo: 'estado',         titulo: 'Estado',   tipo: 'estado' }
  ];

  ngOnInit(): void {
    this.cargar();
  }

  private cargar(): void {
    this.clienteService.listar({
      q: this.criterio || undefined,
      estado: this.estado() || undefined,
      page: this.pagina,
      size: 10
    }).subscribe(pagina => {
      this.clientes.set(pagina.contenido);
      this.total.set(pagina.totalElementos);
    });
  }

  alBuscar(criterio: string): void {
    this.criterio = criterio;
    this.pagina = 0;
    this.cargar();
  }

  alCambiarPagina(pagina: number): void {
    this.pagina = pagina;
    this.cargar();
  }

  filtrarPorEstado(valor: string): void {
    this.estado.set(valor);
    this.pagina = 0;
    this.cargar();
  }

  async darDeBaja(cliente: Cliente): Promise<void> {
    const resultado = await this.notificacion.confirmarPeligro(
      'Dar de baja al cliente',
      `${cliente.nombreCompleto} quedara inactivo. El registro se conserva por trazabilidad y podra reactivarse.`,
      'Si, dar de baja'
    );
    if (!resultado.isConfirmed) {
      return;
    }

    this.clienteService.darDeBaja(cliente.idCliente).subscribe({
      next: () => {
        this.notificacion.toast('Cliente dado de baja');
        this.cargar();
      }
      // Un cliente con contratos vigentes devuelve 400: el interceptor ya lo explica.
    });
  }

  reactivar(cliente: Cliente): void {
    this.clienteService.reactivar(cliente.idCliente).subscribe(() => {
      this.notificacion.toast('Cliente reactivado');
      this.cargar();
    });
  }
}
