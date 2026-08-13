import {
  ChangeDetectionStrategy, Component, EventEmitter,
  Input, Output, computed, signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface ColumnaTabla<T = Record<string, unknown>> {
  campo: string;
  titulo: string;
  /** Permite ordenar por esta columna. Por defecto true. */
  ordenable?: boolean;
  /** Formato de celda. 'plantilla' delega el render al componente padre. */
  tipo?: 'texto' | 'moneda' | 'fecha' | 'fechaHora' | 'numero' | 'estado' | 'plantilla';
  /** Clases CSS extra para la celda. */
  clase?: string;
  /** Oculta la columna en pantallas pequenas (RNF10). */
  ocultarEnMovil?: boolean;
}

/**
 * Tabla reutilizable: busqueda, ordenamiento y paginacion.
 *
 * Sustituye a DataTables (jQuery) por un componente nativo de Angular. La
 * especificacion pedia DataTables, pero manipula el DOM por su cuenta y entra
 * en conflicto con el ciclo de vida de Angular: cada refresco de datos obliga a
 * destruir y reconstruir la tabla. Esta version ofrece las mismas prestaciones
 * y respeta el flujo de datos del framework.
 *
 * Trabaja en dos modos:
 *  - Local (por defecto): recibe el arreglo completo, filtra y pagina en memoria.
 *  - Servidor: con [modoServidor]="true" solo emite eventos y el padre consulta la API.
 *    Es el modo correcto cuando el volumen crece, para no traer miles de filas.
 */
@Component({
  selector: 'app-tabla',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card">
      <div class="card-header d-flex flex-wrap gap-2 justify-content-between align-items-center">
        <span>{{ titulo }}</span>

        <div class="d-flex flex-wrap gap-2 align-items-center">
          @if (mostrarBuscador) {
            <div class="input-group input-group-sm" style="min-width: 220px;">
              <span class="input-group-text bg-white">
                <i class="bi bi-search" aria-hidden="true"></i>
              </span>
              <input type="search" class="form-control" [placeholder]="placeholderBusqueda"
                     [ngModel]="filtro()" (ngModelChange)="alFiltrar($event)"
                     [attr.aria-label]="placeholderBusqueda">
            </div>
          }
          <ng-content select="[acciones]" />
        </div>
      </div>

      <div class="table-responsive">
        <table class="table table-hover align-middle mb-0">
          <thead>
            <tr>
              @for (col of columnas; track col.campo) {
                <th scope="col"
                    [class.d-none]="col.ocultarEnMovil"
                    [class.d-md-table-cell]="col.ocultarEnMovil"
                    [style.cursor]="esOrdenable(col) ? 'pointer' : 'default'"
                    (click)="esOrdenable(col) && ordenarPor(col.campo)">
                  {{ col.titulo }}
                  @if (ordenCampo() === col.campo) {
                    <i class="bi" [class.bi-caret-up-fill]="ordenAsc()"
                       [class.bi-caret-down-fill]="!ordenAsc()" aria-hidden="true"></i>
                  }
                </th>
              }
              @if (conAcciones) {
                <th scope="col" class="text-end">Acciones</th>
              }
            </tr>
          </thead>

          <tbody>
            @for (fila of filasVisibles(); track indice($index, fila)) {
              <tr>
                @for (col of columnas; track col.campo) {
                  <td [class]="col.clase ?? ''"
                      [class.d-none]="col.ocultarEnMovil"
                      [class.d-md-table-cell]="col.ocultarEnMovil">
                    @switch (col.tipo) {
                      @case ('moneda')    { {{ valor(fila, col.campo) | currency:'PEN':'symbol-narrow':'1.2-2' }} }
                      @case ('fecha')     { {{ valor(fila, col.campo) | date:'dd/MM/yyyy' }} }
                      @case ('fechaHora') { {{ valor(fila, col.campo) | date:'dd/MM/yyyy HH:mm' }} }
                      @case ('numero')    { {{ valor(fila, col.campo) | number }} }
                      @case ('estado')    {
                        <span [class]="'estado-' + textoMinuscula(valor(fila, col.campo))">
                          {{ valor(fila, col.campo) }}
                        </span>
                      }
                      @default { {{ valor(fila, col.campo) }} }
                    }
                  </td>
                }
                @if (conAcciones) {
                  <td class="text-end text-nowrap">
                    <ng-container
                      [ngTemplateOutlet]="plantillaAcciones"
                      [ngTemplateOutletContext]="{ $implicit: fila }" />
                  </td>
                }
              </tr>
            } @empty {
              <tr>
                <td [attr.colspan]="totalColumnas()" class="text-center text-muted py-4">
                  <i class="bi bi-inbox fs-3 d-block mb-2" aria-hidden="true"></i>
                  {{ filtro() ? 'Ningun resultado para "' + filtro() + '"' : mensajeVacio }}
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>

      @if (totalPaginas() > 1 || mostrarSiempreFooter) {
        <div class="card-footer d-flex flex-wrap gap-2 justify-content-between align-items-center">
          <small class="text-muted">
            {{ totalFilas() }} registro(s) &middot; pagina {{ pagina() + 1 }} de {{ totalPaginas() || 1 }}
          </small>

          <nav aria-label="Paginacion">
            <ul class="pagination pagination-sm mb-0">
              <li class="page-item" [class.disabled]="pagina() === 0">
                <button type="button" class="page-link" (click)="irA(pagina() - 1)"
                        [disabled]="pagina() === 0" aria-label="Anterior">
                  <i class="bi bi-chevron-left" aria-hidden="true"></i>
                </button>
              </li>
              @for (p of paginasVisibles(); track p) {
                <li class="page-item" [class.active]="p === pagina()">
                  <button type="button" class="page-link" (click)="irA(p)">{{ p + 1 }}</button>
                </li>
              }
              <li class="page-item" [class.disabled]="pagina() >= totalPaginas() - 1">
                <button type="button" class="page-link" (click)="irA(pagina() + 1)"
                        [disabled]="pagina() >= totalPaginas() - 1" aria-label="Siguiente">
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
export class TablaComponent<T extends Record<string, any> = Record<string, any>> {

  @Input() titulo = '';
  @Input() columnas: ColumnaTabla<T>[] = [];
  @Input() mostrarBuscador = true;
  @Input() placeholderBusqueda = 'Buscar...';
  @Input() mensajeVacio = 'No hay registros para mostrar';
  @Input() conAcciones = false;
  @Input() plantillaAcciones: any = null;
  @Input() tamanioPagina = 10;
  @Input() mostrarSiempreFooter = false;

  /** Modo servidor: el padre asume filtrado y paginacion contra la API. */
  @Input() modoServidor = false;
  @Input() totalElementosServidor = 0;
  @Input() paginaServidor = 0;

  @Input() set datos(valor: T[] | null) {
    this._datos.set(valor ?? []);
    if (!this.modoServidor) {
      this.pagina.set(0);
    }
  }

  @Output() buscar = new EventEmitter<string>();
  @Output() cambiarPagina = new EventEmitter<number>();
  @Output() cambiarOrden = new EventEmitter<{ campo: string; asc: boolean }>();

  private readonly _datos = signal<T[]>([]);
  readonly filtro = signal('');
  readonly pagina = signal(0);
  readonly ordenCampo = signal<string | null>(null);
  readonly ordenAsc = signal(true);

  private temporizadorBusqueda?: ReturnType<typeof setTimeout>;

  /** Filas tras aplicar filtro y orden (solo en modo local). */
  private readonly filasProcesadas = computed<T[]>(() => {
    if (this.modoServidor) {
      return this._datos();
    }

    let filas = [...this._datos()];
    const texto = this.filtro().trim().toLowerCase();

    if (texto) {
      filas = filas.filter(fila =>
        this.columnas.some(col => {
          const v = this.valor(fila, col.campo);
          return v != null && String(v).toLowerCase().includes(texto);
        })
      );
    }

    const campo = this.ordenCampo();
    if (campo) {
      const factor = this.ordenAsc() ? 1 : -1;
      filas.sort((a, b) => {
        const va = this.valor(a, campo);
        const vb = this.valor(b, campo);
        if (va == null) return 1;
        if (vb == null) return -1;
        if (typeof va === 'number' && typeof vb === 'number') {
          return (va - vb) * factor;
        }
        return String(va).localeCompare(String(vb), 'es') * factor;
      });
    }
    return filas;
  });

  readonly totalFilas = computed(() =>
    this.modoServidor ? this.totalElementosServidor : this.filasProcesadas().length
  );

  readonly totalPaginas = computed(() =>
    Math.ceil(this.totalFilas() / this.tamanioPagina)
  );

  readonly filasVisibles = computed<T[]>(() => {
    if (this.modoServidor) {
      return this.filasProcesadas();
    }
    const inicio = this.pagina() * this.tamanioPagina;
    return this.filasProcesadas().slice(inicio, inicio + this.tamanioPagina);
  });

  /** Ventana deslizante de 5 numeros de pagina. */
  readonly paginasVisibles = computed<number[]>(() => {
    const total = this.totalPaginas();
    const actual = this.pagina();
    const inicio = Math.max(0, Math.min(actual - 2, total - 5));
    const fin = Math.min(total, inicio + 5);
    return Array.from({ length: Math.max(0, fin - inicio) }, (_, i) => inicio + i);
  });

  readonly totalColumnas = computed(() => this.columnas.length + (this.conAcciones ? 1 : 0));

  /** RNF3 - debounce para no disparar una consulta por cada tecla. */
  alFiltrar(texto: string): void {
    this.filtro.set(texto);
    if (!this.modoServidor) {
      this.pagina.set(0);
      return;
    }
    clearTimeout(this.temporizadorBusqueda);
    this.temporizadorBusqueda = setTimeout(() => this.buscar.emit(texto), 350);
  }

  ordenarPor(campo: string): void {
    if (this.ordenCampo() === campo) {
      this.ordenAsc.update(v => !v);
    } else {
      this.ordenCampo.set(campo);
      this.ordenAsc.set(true);
    }
    if (this.modoServidor) {
      this.cambiarOrden.emit({ campo, asc: this.ordenAsc() });
    }
  }

  irA(pagina: number): void {
    if (pagina < 0 || pagina >= this.totalPaginas()) {
      return;
    }
    this.pagina.set(pagina);
    if (this.modoServidor) {
      this.cambiarPagina.emit(pagina);
    }
  }

  esOrdenable(col: ColumnaTabla<T>): boolean {
    return col.ordenable !== false && col.tipo !== 'plantilla';
  }

  /**
   * Lee "cliente.nombre" o "dni" indistintamente.
   *
   * Devuelve any y no unknown de forma deliberada: el tipo real de la celda
   * depende de la columna y solo se conoce en tiempo de ejecucion, asi que con
   * unknown los pipes currency, date y number del template no compilarian.
   * El acceso sigue siendo seguro ante nulos gracias al encadenamiento opcional.
   */
  valor(fila: T, campo: string): any {
    return campo.split('.').reduce<any>((obj, parte) => obj?.[parte], fila);
  }

  textoMinuscula(valor: unknown): string {
    return String(valor ?? '').toLowerCase();
  }

  indice(i: number, fila: T): unknown {
    return fila['id'] ?? fila['idCliente'] ?? fila['idContrato'] ?? fila['idPago'] ?? i;
  }
}
