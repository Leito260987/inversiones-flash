import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { Cliente, ContratoRequest, Cuota, Garantia, SedeCatalogo } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { CatalogoService } from '../../core/services/catalogo.service';
import { ClienteService } from '../../core/services/cliente.service';
import { ContratoService } from '../../core/services/contrato.service';
import { GarantiaService } from '../../core/services/garantia.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { CampoErrorComponent } from '../../shared/components/campo-error.component';
import { claseValidacion, marcarTodoComoTocado } from '../../shared/utils/validaciones';
import { hoyIso } from '../../shared/utils/descargas';
import { CronogramaTablaComponent } from './cronograma-tabla.component';

/**
 * CU004 - Emision de un contrato.
 *
 * Incluye un simulador que calcula el cronograma en el navegador con la misma
 * formula que AmortizacionCalculator del backend, para que el analista muestre
 * las cuotas al cliente antes de confirmar. El cronograma que se guarda es
 * siempre el que devuelve el backend: la simulacion es informativa.
 */
@Component({
  selector: 'app-contrato-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, CampoErrorComponent, CronogramaTablaComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="d-flex align-items-center gap-3 mb-3">
      <a routerLink="/contratos" class="btn btn-sm btn-outline-secondary" aria-label="Volver">
        <i class="bi bi-arrow-left" aria-hidden="true"></i>
      </a>
      <div>
        <h1 class="h4 text-marca mb-1">Nuevo contrato</h1>
        <p class="text-muted small mb-0">El cronograma se genera automaticamente al emitir (RF4)</p>
      </div>
    </div>

    <form [formGroup]="formulario" (ngSubmit)="emitir()" novalidate>
      <div class="row g-3">

        <!-- ===== Datos del prestamo ===== -->
        <div class="col-12 col-xl-7">
          <div class="card h-100">
            <div class="card-header">Datos del prestamo</div>
            <div class="card-body">

              <!-- Cliente -->
              <div class="mb-3">
                <label for="buscador" class="form-label obligatorio">Cliente</label>

                @if (clienteElegido(); as cliente) {
                  <div class="d-flex align-items-center justify-content-between border rounded p-2 bg-light">
                    <span>
                      <i class="bi bi-person-check text-success me-2" aria-hidden="true"></i>
                      <strong>{{ cliente.nombreCompleto }}</strong>
                      <span class="text-muted ms-2">DNI {{ cliente.dni }}</span>
                    </span>
                    <button type="button" class="btn btn-sm btn-outline-secondary"
                            (click)="limpiarCliente()">Cambiar</button>
                  </div>
                } @else {
                  <input id="buscador" type="search" class="form-control"
                         [class.is-invalid]="enviado() && !formulario.controls.idCliente.value"
                         placeholder="DNI o apellido del cliente"
                         (input)="buscarCliente($any($event.target).value)">
                  @if (resultados().length > 0) {
                    <div class="list-group mt-1 shadow-sm" style="max-height: 12rem; overflow-y: auto;">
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
                    <div class="invalid-feedback">Debe seleccionar el cliente.</div>
                  }
                }
              </div>

              <!-- Garantia -->
              <div class="mb-3">
                <label for="idGarantia" class="form-label obligatorio">Garantia que respalda</label>
                <select id="idGarantia" class="form-select"
                        [class]="'form-select ' + clase('idGarantia')"
                        formControlName="idGarantia"
                        (change)="alCambiarGarantia()">
                  <option [value]="0">
                    {{ clienteElegido() ? 'Seleccione la garantia...' : 'Primero elija el cliente' }}
                  </option>
                  @for (garantia of garantiasDisponibles(); track garantia.idGarantia) {
                    <option [value]="garantia.idGarantia">
                      {{ garantia.tipo }} - {{ garantia.descripcion }}
                      (tasada en {{ garantia.valor | currency:'PEN':'symbol-narrow':'1.2-2' }})
                    </option>
                  }
                </select>

                @if (clienteElegido() && garantiasDisponibles().length === 0) {
                  <div class="alert alert-warning mt-2 py-2 small mb-0">
                    <i class="bi bi-exclamation-triangle me-1" aria-hidden="true"></i>
                    Este cliente no tiene garantias en custodia.
                    <a routerLink="/garantias/nueva" class="alert-link">Registre una primero</a>.
                  </div>
                }
                @if (enviado() && !formulario.controls.idGarantia.value) {
                  <div class="invalid-feedback d-block">Debe seleccionar la garantia.</div>
                }
              </div>

              <div class="row g-3">
                <div class="col-12 col-md-6">
                  <label for="idSede" class="form-label obligatorio">Sede emisora</label>
                  <select id="idSede" class="form-select" [class]="'form-select ' + clase('idSede')"
                          formControlName="idSede">
                    @for (sede of sedes(); track sede.idSede) {
                      <option [value]="sede.idSede">{{ sede.nombreSede }}</option>
                    }
                  </select>
                  <app-campo-error [control]="formulario.controls.idSede"
                                   etiqueta="La sede" [enviado]="enviado()" />
                </div>

                <div class="col-12 col-md-6">
                  <label for="fechaEmision" class="form-label">Fecha de emision</label>
                  <input id="fechaEmision" type="date" class="form-control"
                         [max]="hoy" formControlName="fechaEmision">
                </div>

                <div class="col-12 col-md-4">
                  <label for="monto" class="form-label obligatorio">Monto (S/)</label>
                  <input id="monto" type="number" step="0.01" min="0.01"
                         class="form-control" [class]="'form-control ' + clase('monto')"
                         formControlName="monto" (input)="simular()">
                  @if (valorGarantia() > 0) {
                    <div class="form-text">
                      Maximo {{ valorGarantia() | currency:'PEN':'symbol-narrow':'1.2-2' }}
                      (valor de la garantia)
                    </div>
                  }
                  <app-campo-error [control]="formulario.controls.monto"
                                   etiqueta="El monto" [enviado]="enviado()" />
                </div>

                <div class="col-12 col-md-4">
                  <label for="tasa" class="form-label obligatorio">Tasa mensual (%)</label>
                  <input id="tasa" type="number" step="0.01" min="0" max="100"
                         class="form-control" [class]="'form-control ' + clase('tasa')"
                         formControlName="tasa" (input)="simular()">
                  <app-campo-error [control]="formulario.controls.tasa"
                                   etiqueta="La tasa" [enviado]="enviado()" />
                </div>

                <div class="col-12 col-md-4">
                  <label for="plazoMeses" class="form-label obligatorio">Plazo (meses)</label>
                  <input id="plazoMeses" type="number" min="1" max="60"
                         class="form-control" [class]="'form-control ' + clase('plazoMeses')"
                         formControlName="plazoMeses" (input)="simular()">
                  <app-campo-error [control]="formulario.controls.plazoMeses"
                                   etiqueta="El plazo" [enviado]="enviado()" />
                </div>
              </div>

              @if (excedeGarantia()) {
                <div class="alert alert-danger mt-3 py-2 small mb-0">
                  <i class="bi bi-x-circle me-1" aria-hidden="true"></i>
                  El monto supera el valor de tasacion de la garantia. El backend rechazara la operacion.
                </div>
              }
            </div>
          </div>
        </div>

        <!-- ===== Resumen ===== -->
        <div class="col-12 col-xl-5">
          <div class="card h-100">
            <div class="card-header">Simulacion</div>
            <div class="card-body">
              @if (simulacion().length > 0) {
                <dl class="row mb-3 small">
                  <dt class="col-7 fw-normal text-muted">Cuota mensual</dt>
                  <dd class="col-5 text-end fw-semibold">
                    {{ simulacion()[0].montoCuota | currency:'PEN':'symbol-narrow':'1.2-2' }}
                  </dd>

                  <dt class="col-7 fw-normal text-muted">Total de intereses</dt>
                  <dd class="col-5 text-end">
                    {{ totalInteres() | currency:'PEN':'symbol-narrow':'1.2-2' }}
                  </dd>

                  <dt class="col-7 fw-normal text-muted">Total a pagar</dt>
                  <dd class="col-5 text-end fw-semibold text-marca">
                    {{ totalAPagar() | currency:'PEN':'symbol-narrow':'1.2-2' }}
                  </dd>
                </dl>

                <button type="button" class="btn btn-sm btn-outline-secondary w-100 mb-3"
                        (click)="verCronograma.set(!verCronograma())">
                  <i class="bi" [class.bi-eye]="!verCronograma()" [class.bi-eye-slash]="verCronograma()"
                     aria-hidden="true"></i>
                  {{ verCronograma() ? 'Ocultar' : 'Ver' }} cronograma estimado
                </button>
              } @else {
                <p class="text-muted small mb-0">
                  Complete monto, tasa y plazo para ver la simulacion de cuotas.
                </p>
              }

              <button type="submit" class="btn btn-marca w-100" [disabled]="guardando()">
                @if (guardando()) {
                  <span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                } @else {
                  <i class="bi bi-file-earmark-check me-2" aria-hidden="true"></i>
                }
                Emitir contrato
              </button>
            </div>
          </div>
        </div>
      </div>

      @if (verCronograma() && simulacion().length > 0) {
        <div class="card mt-3">
          <div class="card-header d-flex justify-content-between align-items-center">
            <span>Cronograma estimado</span>
            <small class="text-muted fw-normal">
              Referencial. El cronograma definitivo lo calcula el servidor al emitir.
            </small>
          </div>
          <app-cronograma-tabla [cuotas]="simulacion()" />
        </div>
      }
    </form>
  `
})
export class ContratoFormComponent implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly contratoService = inject(ContratoService);
  private readonly clienteService = inject(ClienteService);
  private readonly garantiaService = inject(GarantiaService);
  private readonly catalogoService = inject(CatalogoService);
  private readonly notificacion = inject(NotificacionService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly hoy = hoyIso();
  readonly guardando = signal(false);
  readonly enviado = signal(false);
  readonly verCronograma = signal(false);
  readonly resultados = signal<Cliente[]>([]);
  readonly clienteElegido = signal<Cliente | null>(null);
  readonly garantiasDisponibles = signal<Garantia[]>([]);
  readonly sedes = signal<SedeCatalogo[]>([]);
  readonly simulacion = signal<Cuota[]>([]);
  readonly valorGarantia = signal(0);

  private temporizador?: ReturnType<typeof setTimeout>;

  readonly formulario = this.fb.nonNullable.group({
    idCliente:    [0, [Validators.required, Validators.min(1)]],
    idGarantia:   [0, [Validators.required, Validators.min(1)]],
    idSede:       [0, [Validators.required, Validators.min(1)]],
    monto:        [0, [Validators.required, Validators.min(0.01)]],
    tasa:         [5, [Validators.required, Validators.min(0), Validators.max(100)]],
    plazoMeses:   [6, [Validators.required, Validators.min(1), Validators.max(60)]],
    fechaEmision: [this.hoy]
  });

  ngOnInit(): void {
    this.catalogoService.sedes().subscribe(sedes => {
      this.sedes.set(sedes);
      // Por defecto, la sede del usuario en sesion.
      const propia = this.auth.idSede();
      if (propia && sedes.some(s => s.idSede === propia)) {
        this.formulario.controls.idSede.setValue(propia);
      }
    });
    this.simular();
  }

  buscarCliente(texto: string): void {
    clearTimeout(this.temporizador);
    const criterio = texto.trim();
    if (criterio.length < 2) {
      this.resultados.set([]);
      return;
    }
    this.temporizador = setTimeout(() => {
      this.clienteService.listar({ q: criterio, estado: 'ACTIVO', size: 8 })
        .subscribe(pagina => this.resultados.set(pagina.contenido));
    }, 350);
  }

  elegirCliente(cliente: Cliente): void {
    this.clienteElegido.set(cliente);
    this.formulario.controls.idCliente.setValue(cliente.idCliente);
    this.resultados.set([]);
    this.cargarGarantias(cliente.idCliente);
  }

  limpiarCliente(): void {
    this.clienteElegido.set(null);
    this.formulario.patchValue({ idCliente: 0, idGarantia: 0 });
    this.garantiasDisponibles.set([]);
    this.valorGarantia.set(0);
  }

  /** Solo las garantias en CUSTODIA del cliente pueden respaldar el prestamo (RF2). */
  private cargarGarantias(idCliente: number): void {
    this.garantiaService.porCliente(idCliente).subscribe(garantias => {
      this.garantiasDisponibles.set(garantias.filter(g => g.estado === 'CUSTODIA'));
    });
  }

  alCambiarGarantia(): void {
    const id = Number(this.formulario.controls.idGarantia.value);
    const garantia = this.garantiasDisponibles().find(g => g.idGarantia === id);
    this.valorGarantia.set(garantia?.valor ?? 0);
  }

  excedeGarantia(): boolean {
    const monto = Number(this.formulario.controls.monto.value);
    const valor = this.valorGarantia();
    return valor > 0 && monto > valor;
  }

  /**
   * RF4 - Sistema frances, identico a AmortizacionCalculator.generar().
   * La ultima cuota absorbe el residuo del redondeo.
   */
  simular(): void {
    const monto = Number(this.formulario.controls.monto.value);
    const tasa = Number(this.formulario.controls.tasa.value);
    const plazo = Number(this.formulario.controls.plazoMeses.value);

    if (!monto || monto <= 0 || !plazo || plazo <= 0) {
      this.simulacion.set([]);
      return;
    }

    const i = tasa / 100;
    const cuotaFija = i === 0
      ? this.redondear(monto / plazo)
      : this.redondear((monto * i * Math.pow(1 + i, plazo)) / (Math.pow(1 + i, plazo) - 1));

    const emision = new Date(this.formulario.controls.fechaEmision.value || this.hoy);
    const cuotas: Cuota[] = [];
    let saldo = this.redondear(monto);

    for (let k = 1; k <= plazo; k++) {
      const interes = this.redondear(saldo * i);
      let amortizacion: number;
      let montoCuota: number;

      if (k === plazo) {
        amortizacion = saldo;
        montoCuota = this.redondear(amortizacion + interes);
      } else {
        amortizacion = this.redondear(cuotaFija - interes);
        montoCuota = cuotaFija;
      }
      saldo = this.redondear(saldo - amortizacion);

      const vencimiento = new Date(emision);
      vencimiento.setMonth(vencimiento.getMonth() + k);

      cuotas.push({
        idCuota: k, idContrato: 0, numCuota: k,
        fechaVenc: vencimiento.toISOString().slice(0, 10),
        montoCuota, amortizacion, interes,
        saldoCapital: saldo, saldoPendiente: montoCuota,
        estado: 'PENDIENTE'
      });
    }
    this.simulacion.set(cuotas);
  }

  totalInteres(): number {
    return this.simulacion().reduce((t, c) => t + c.interes, 0);
  }

  totalAPagar(): number {
    return this.simulacion().reduce((t, c) => t + c.montoCuota, 0);
  }

  async emitir(): Promise<void> {
    this.enviado.set(true);

    if (this.formulario.invalid) {
      marcarTodoComoTocado(this.formulario);
      this.notificacion.advertencia('Datos incompletos', 'Complete los campos obligatorios.');
      return;
    }

    const confirmacion = await this.notificacion.confirmar(
      'Emitir contrato',
      `Se generara el contrato por ${this.formatear(Number(this.formulario.controls.monto.value))} `
        + `a ${this.formulario.controls.plazoMeses.value} meses, con su cronograma de cuotas.`,
      'Si, emitir'
    );
    if (!confirmacion.isConfirmed) {
      return;
    }

    const dto = this.formulario.getRawValue() as ContratoRequest;
    this.guardando.set(true);

    this.contratoService.generar(dto).subscribe({
      next: contrato => {
        this.guardando.set(false);
        this.notificacion.exito(
          'Contrato emitido',
          `${contrato.numeroContrato} - ${contrato.plazoMeses} cuotas generadas.`
        );
        void this.router.navigate(['/contratos', contrato.idContrato]);
      },
      error: () => this.guardando.set(false)
    });
  }

  clase(campo: keyof typeof this.formulario.controls): string {
    return claseValidacion(this.formulario.controls[campo], this.enviado());
  }

  private redondear(valor: number): number {
    return Math.round((valor + Number.EPSILON) * 100) / 100;
  }

  private formatear(valor: number): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(valor);
  }
}
