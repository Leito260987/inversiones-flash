import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs';

import { Cliente, GarantiaRequest, TIPOS_GARANTIA } from '../../core/models';
import { ClienteService } from '../../core/services/cliente.service';
import { GarantiaService } from '../../core/services/garantia.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { CampoErrorComponent } from '../../shared/components/campo-error.component';
import { claseValidacion, marcarTodoComoTocado } from '../../shared/utils/validaciones';

/**
 * CU003 - Registro de una garantia.
 *
 * El cliente se elige con un buscador incremental por DNI o apellido en lugar
 * de un combo: el padron crece y un select con miles de opciones es inusable.
 */
@Component({
  selector: 'app-garantia-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, CampoErrorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="d-flex align-items-center gap-3 mb-3">
      <a routerLink="/garantias" class="btn btn-sm btn-outline-secondary" aria-label="Volver">
        <i class="bi bi-arrow-left" aria-hidden="true"></i>
      </a>
      <div>
        <h1 class="h4 text-marca mb-1">{{ esEdicion() ? 'Editar garantia' : 'Registrar garantia' }}</h1>
        <p class="text-muted small mb-0">El bien queda en estado CUSTODIA hasta vincularse a un contrato</p>
      </div>
    </div>

    <div class="card">
      <div class="card-body">
        <form [formGroup]="formulario" (ngSubmit)="guardar()" novalidate>
          <div class="row g-3">

            <!-- ===== Cliente ===== -->
            <div class="col-12">
              <label for="buscadorCliente" class="form-label obligatorio">Cliente propietario</label>

              @if (clienteElegido(); as cliente) {
                <div class="d-flex align-items-center justify-content-between border rounded p-2 bg-light">
                  <span>
                    <i class="bi bi-person-check text-success me-2" aria-hidden="true"></i>
                    <strong>{{ cliente.nombreCompleto }}</strong>
                    <span class="text-muted ms-2">DNI {{ cliente.dni }}</span>
                  </span>
                  @if (!esEdicion()) {
                    <button type="button" class="btn btn-sm btn-outline-secondary"
                            (click)="limpiarCliente()">Cambiar</button>
                  }
                </div>
              } @else {
                <input id="buscadorCliente" type="search" class="form-control"
                       [class.is-invalid]="enviado() && !formulario.controls.idCliente.value"
                       placeholder="Escriba el DNI o el apellido del cliente"
                       (input)="buscarCliente($any($event.target).value)">

                @if (buscando()) {
                  <div class="form-text">
                    <span class="spinner-border spinner-border-sm me-1" aria-hidden="true"></span>Buscando...
                  </div>
                }

                @if (resultados().length > 0) {
                  <div class="list-group mt-1 shadow-sm" style="max-height: 14rem; overflow-y: auto;">
                    @for (cliente of resultados(); track cliente.idCliente) {
                      <button type="button" class="list-group-item list-group-item-action"
                              (click)="elegirCliente(cliente)">
                        <strong>{{ cliente.nombreCompleto }}</strong>
                        <span class="text-muted ms-2 small">DNI {{ cliente.dni }}</span>
                      </button>
                    }
                  </div>
                }

                @if (enviado() && !formulario.controls.idCliente.value) {
                  <div class="invalid-feedback">Debe seleccionar el cliente propietario.</div>
                }
              }
            </div>

            <!-- ===== Datos del bien ===== -->
            <div class="col-12 col-md-4">
              <label for="tipo" class="form-label obligatorio">Tipo de garantia</label>
              <select id="tipo" class="form-select" [class]="'form-select ' + clase('tipo')"
                      formControlName="tipo">
                <option value="">Seleccione...</option>
                @for (tipo of tipos; track tipo) {
                  <option [value]="tipo">{{ tipo }}</option>
                }
              </select>
              <app-campo-error [control]="formulario.controls.tipo"
                               etiqueta="El tipo" [enviado]="enviado()" />
            </div>

            <div class="col-12 col-md-4">
              <label for="valor" class="form-label obligatorio">Valor de tasacion (S/)</label>
              <input id="valor" type="number" step="0.01" min="0.01"
                     class="form-control" [class]="'form-control ' + clase('valor')"
                     formControlName="valor">
              <app-campo-error [control]="formulario.controls.valor"
                               etiqueta="El valor" [enviado]="enviado()" />
            </div>

            <div class="col-12">
              <label for="descripcion" class="form-label">Descripcion del bien</label>
              <textarea id="descripcion" rows="2" maxlength="255"
                        class="form-control" [class]="'form-control ' + clase('descripcion')"
                        formControlName="descripcion"
                        placeholder="Marca, modelo, peso, numero de serie, senas particulares..."></textarea>
              <div class="form-text">
                Una descripcion detallada evita disputas al momento de la devolucion.
              </div>
              <app-campo-error [control]="formulario.controls.descripcion"
                               etiqueta="La descripcion" [enviado]="enviado()" />
            </div>
          </div>

          <hr class="my-4">

          <div class="d-flex flex-wrap gap-2 justify-content-end">
            <a routerLink="/garantias" class="btn btn-outline-secondary">Cancelar</a>
            <button type="submit" class="btn btn-marca" [disabled]="guardando()">
              @if (guardando()) {
                <span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
              } @else {
                <i class="bi bi-check-lg me-2" aria-hidden="true"></i>
              }
              {{ esEdicion() ? 'Guardar cambios' : 'Registrar garantia' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class GarantiaFormComponent implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly garantiaService = inject(GarantiaService);
  private readonly clienteService = inject(ClienteService);
  private readonly notificacion = inject(NotificacionService);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);

  readonly tipos = TIPOS_GARANTIA;
  readonly guardando = signal(false);
  readonly enviado = signal(false);
  readonly esEdicion = signal(false);
  readonly buscando = signal(false);
  readonly resultados = signal<Cliente[]>([]);
  readonly clienteElegido = signal<Cliente | null>(null);

  private idGarantia: number | null = null;
  private temporizador?: ReturnType<typeof setTimeout>;

  readonly formulario = this.fb.nonNullable.group({
    idCliente:   [0, [Validators.required, Validators.min(1)]],
    tipo:        ['', [Validators.required, Validators.maxLength(50)]],
    descripcion: ['', [Validators.maxLength(255)]],
    valor:       [0, [Validators.required, Validators.min(0.01)]]
  });

  ngOnInit(): void {
    const id = this.ruta.snapshot.paramMap.get('id');
    if (!id) {
      return;
    }
    this.idGarantia = Number(id);
    this.esEdicion.set(true);

    this.garantiaService.obtener(this.idGarantia).subscribe(garantia => {
      this.formulario.patchValue({
        idCliente: garantia.idCliente,
        tipo: garantia.tipo,
        descripcion: garantia.descripcion ?? '',
        valor: garantia.valor
      });
      this.clienteElegido.set({
        idCliente: garantia.idCliente,
        dni: garantia.dniCliente,
        nombreCompleto: garantia.nombreCliente
      } as Cliente);
    });
  }

  /** RNF3 - debounce para no consultar en cada tecla. */
  buscarCliente(texto: string): void {
    clearTimeout(this.temporizador);
    const criterio = texto.trim();

    if (criterio.length < 2) {
      this.resultados.set([]);
      return;
    }

    this.temporizador = setTimeout(() => {
      this.buscando.set(true);
      this.clienteService.listar({ q: criterio, estado: 'ACTIVO', size: 8 }).subscribe({
        next: pagina => {
          this.resultados.set(pagina.contenido);
          this.buscando.set(false);
        },
        error: () => this.buscando.set(false)
      });
    }, 350);
  }

  elegirCliente(cliente: Cliente): void {
    this.clienteElegido.set(cliente);
    this.formulario.controls.idCliente.setValue(cliente.idCliente);
    this.resultados.set([]);
  }

  limpiarCliente(): void {
    this.clienteElegido.set(null);
    this.formulario.controls.idCliente.setValue(0);
    this.resultados.set([]);
  }

  guardar(): void {
    this.enviado.set(true);

    if (this.formulario.invalid) {
      marcarTodoComoTocado(this.formulario);
      return;
    }

    const dto = this.formulario.getRawValue() as GarantiaRequest;
    this.guardando.set(true);

    const peticion = this.esEdicion() && this.idGarantia !== null
      ? this.garantiaService.actualizar(this.idGarantia, dto)
      : this.garantiaService.registrar(dto);

    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.notificacion.exito(
          this.esEdicion() ? 'Garantia actualizada' : 'Garantia registrada',
          'El bien quedo bajo custodia de la empresa.'
        );
        void this.router.navigate(['/garantias']);
      },
      error: () => this.guardando.set(false)
    });
  }

  clase(campo: keyof typeof this.formulario.controls): string {
    return claseValidacion(this.formulario.controls[campo], this.enviado());
  }
}
