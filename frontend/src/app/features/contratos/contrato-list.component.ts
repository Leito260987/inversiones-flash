import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { Contrato, SedeCatalogo } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { CatalogoService } from '../../core/services/catalogo.service';
import { ContratoService } from '../../core/services/contrato.service';
import { ColumnaTabla, TablaComponent } from '../../shared/components/tabla.component';

/** CU004 - Listado de contratos emitidos, filtrable por sede y estado (RF3, RF9). */
@Component({
  selector: 'app-contrato-list',
  standalone: true,
  imports: [CommonModule, RouterLink, TablaComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
      <div>
        <h1 class="h4 text-marca mb-1">Contratos</h1>
        <p class="text-muted small mb-0">Prestamos emitidos y su cronograma (RF3, RF4)</p>
      </div>
      @if (puedeEmitir()) {
        <a routerLink="/contratos/nuevo" class="btn btn-marca">
          <i class="bi bi-plus-lg me-2" aria-hidden="true"></i>Nuevo contrato
        </a>
      }
    </div>

    <app-tabla
      titulo="Contratos"
      [columnas]="columnas"
      [datos]="contratos()"
      [conAcciones]="true"
      [plantillaAcciones]="acciones"
      [modoServidor]="true"
      [totalElementosServidor]="total()"
      [mostrarBuscador]="false"
      mensajeVacio="No hay contratos que coincidan con el filtro"
      (cambiarPagina)="alCambiarPagina($event)">

      <div acciones class="d-flex flex-wrap gap-2">
        <select class="form-select form-select-sm" style="width: auto;"
                [value]="sedeSeleccionada()" (change)="filtrarPorSede($any($event.target).value)"
                aria-label="Filtrar por sede">
          <option value="">Todas las sedes</option>
          @for (sede of sedes(); track sede.idSede) {
            <option [value]="sede.idSede.toString()">{{ sede.nombreSede }}</option>
          }
        </select>

        <select class="form-select form-select-sm" style="width: auto;"
                [value]="estado()" (change)="filtrarPorEstado($any($event.target).value)"
                aria-label="Filtrar por estado">
          <option value="">Todos los estados</option>
          <option value="VIGENTE">Vigentes</option>
          <option value="CANCELADO">Cancelados</option>
          <option value="INSOLUTO">Insolutos</option>
        </select>
      </div>
    </app-tabla>

    <ng-template #acciones let-contrato>
      <a [routerLink]="['/contratos', contrato.idContrato]"
         class="btn btn-sm btn-outline-primary" title="Ver cronograma">
        <i class="bi bi-list-columns-reverse" aria-hidden="true"></i>
        <span class="d-none d-lg-inline ms-1">Cronograma</span>
      </a>
    </ng-template>
  `
})
export class ContratoListComponent implements OnInit {

  private readonly contratoService = inject(ContratoService);
  private readonly catalogoService = inject(CatalogoService);
  private readonly auth = inject(AuthService);

  readonly contratos = signal<Contrato[]>([]);
  readonly sedes = signal<SedeCatalogo[]>([]);
  readonly total = signal(0);
  readonly estado = signal('');
  readonly idSede = signal<number | null>(null);

  /** El DOM expone select.value como string: se convierte aqui y no en la plantilla. */
  readonly sedeSeleccionada = computed(() => this.idSede()?.toString() ?? '');

  private pagina = 0;

  /** El cajero consulta contratos pero no los emite (RF8). */
  readonly puedeEmitir = () => this.auth.tieneRol('ANALISTA', 'ADMINISTRADOR');

  readonly columnas: ColumnaTabla<Contrato>[] = [
    { campo: 'numeroContrato', titulo: 'Contrato' },
    { campo: 'dniCliente',     titulo: 'DNI',     ocultarEnMovil: true },
    { campo: 'nombreCliente',  titulo: 'Cliente' },
    { campo: 'sede',           titulo: 'Sede',    ocultarEnMovil: true },
    { campo: 'monto',          titulo: 'Monto',   tipo: 'moneda', clase: 'text-end' },
    { campo: 'plazoMeses',     titulo: 'Plazo',   clase: 'text-center', ocultarEnMovil: true },
    { campo: 'fechaEmision',   titulo: 'Emision', tipo: 'fecha',  ocultarEnMovil: true },
    { campo: 'estado',         titulo: 'Estado',  tipo: 'estado' }
  ];

  ngOnInit(): void {
    this.catalogoService.sedes().subscribe(sedes => this.sedes.set(sedes));
    this.cargar();
  }

  private cargar(): void {
    this.contratoService.listar({
      idSede: this.idSede() ?? undefined,
      estado: this.estado() || undefined,
      page: this.pagina,
      size: 10
    }).subscribe(pagina => {
      this.contratos.set(pagina.contenido);
      this.total.set(pagina.totalElementos);
    });
  }

  alCambiarPagina(pagina: number): void {
    this.pagina = pagina;
    this.cargar();
  }

  filtrarPorSede(valor: string): void {
    this.idSede.set(valor ? Number(valor) : null);
    this.pagina = 0;
    this.cargar();
  }

  filtrarPorEstado(valor: string): void {
    this.estado.set(valor);
    this.pagina = 0;
    this.cargar();
  }
}
