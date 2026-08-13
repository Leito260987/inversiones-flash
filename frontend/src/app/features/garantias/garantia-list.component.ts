import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Garantia } from '../../core/models';
import { GarantiaService } from '../../core/services/garantia.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { ColumnaTabla, TablaComponent } from '../../shared/components/tabla.component';

/**
 * CU003 - Listado de garantias en custodia.
 *
 * Solo se permite editar o devolver una garantia en CUSTODIA. Una VINCULADA
 * respalda un contrato vigente y su estado lo maneja el propio flujo de
 * contratos y pagos, no este listado (RF2).
 */
@Component({
  selector: 'app-garantia-list',
  standalone: true,
  imports: [CommonModule, RouterLink, TablaComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
      <div>
        <h1 class="h4 text-marca mb-1">Garantias</h1>
        <p class="text-muted small mb-0">Bienes recibidos en custodia (RF2)</p>
      </div>
      <a routerLink="/garantias/nueva" class="btn btn-marca">
        <i class="bi bi-plus-lg me-2" aria-hidden="true"></i>Registrar garantia
      </a>
    </div>

    <app-tabla
      titulo="Bienes en custodia"
      [columnas]="columnas"
      [datos]="garantias()"
      [conAcciones]="true"
      [plantillaAcciones]="acciones"
      [modoServidor]="true"
      [totalElementosServidor]="total()"
      mensajeVacio="Aun no hay garantias registradas"
      (cambiarPagina)="alCambiarPagina($event)">

      <div acciones class="btn-group btn-group-sm" role="group" aria-label="Filtro por estado">
        @for (opcion of filtros; track opcion.valor) {
          <button type="button" class="btn"
                  [class.btn-marca]="estado() === opcion.valor"
                  [class.btn-outline-secondary]="estado() !== opcion.valor"
                  (click)="filtrar(opcion.valor)">
            {{ opcion.etiqueta }}
          </button>
        }
      </div>
    </app-tabla>

    <ng-template #acciones let-garantia>
      @if (garantia.estado === 'CUSTODIA') {
        <a [routerLink]="['/garantias', garantia.idGarantia, 'editar']"
           class="btn btn-sm btn-outline-primary me-1" title="Editar">
          <i class="bi bi-pencil" aria-hidden="true"></i>
        </a>
        <button type="button" class="btn btn-sm btn-outline-secondary"
                (click)="devolver(garantia)" title="Devolver al cliente">
          <i class="bi bi-box-arrow-up" aria-hidden="true"></i>
        </button>
      } @else {
        <span class="text-muted small">
          <i class="bi bi-lock" aria-hidden="true"></i>
          {{ garantia.estado === 'VINCULADA' ? 'En contrato' : 'Cerrada' }}
        </span>
      }
    </ng-template>
  `
})
export class GarantiaListComponent implements OnInit {

  private readonly garantiaService = inject(GarantiaService);
  private readonly notificacion = inject(NotificacionService);

  readonly garantias = signal<Garantia[]>([]);
  readonly total = signal(0);
  readonly estado = signal('');

  private pagina = 0;

  readonly filtros = [
    { valor: '',          etiqueta: 'Todas' },
    { valor: 'CUSTODIA',  etiqueta: 'En custodia' },
    { valor: 'VINCULADA', etiqueta: 'Vinculadas' },
    { valor: 'DEVUELTA',  etiqueta: 'Devueltas' },
    { valor: 'REMATADA',  etiqueta: 'Rematadas' }
  ];

  readonly columnas: ColumnaTabla<Garantia>[] = [
    { campo: 'idGarantia',    titulo: '#' },
    { campo: 'dniCliente',    titulo: 'DNI' },
    { campo: 'nombreCliente', titulo: 'Cliente' },
    { campo: 'tipo',          titulo: 'Tipo' },
    { campo: 'descripcion',   titulo: 'Descripcion', ocultarEnMovil: true },
    { campo: 'valor',         titulo: 'Tasacion', tipo: 'moneda', clase: 'text-end' },
    { campo: 'estado',        titulo: 'Estado',   tipo: 'estado' }
  ];

  ngOnInit(): void {
    this.cargar();
  }

  private cargar(): void {
    this.garantiaService.listar({
      estado: this.estado() || undefined,
      page: this.pagina,
      size: 10
    }).subscribe(pagina => {
      this.garantias.set(pagina.contenido);
      this.total.set(pagina.totalElementos);
    });
  }

  alCambiarPagina(pagina: number): void {
    this.pagina = pagina;
    this.cargar();
  }

  filtrar(valor: string): void {
    this.estado.set(valor);
    this.pagina = 0;
    this.cargar();
  }

  async devolver(garantia: Garantia): Promise<void> {
    const resultado = await this.notificacion.confirmar(
      'Devolver la garantia',
      `Se registrara la devolucion de "${garantia.tipo}" a ${garantia.nombreCliente}. Esta accion no se puede revertir.`,
      'Si, devolver'
    );
    if (!resultado.isConfirmed) {
      return;
    }

    this.garantiaService.cambiarEstado(garantia.idGarantia, 'DEVUELTA').subscribe(() => {
      this.notificacion.toast('Garantia devuelta');
      this.cargar();
    });
  }
}
