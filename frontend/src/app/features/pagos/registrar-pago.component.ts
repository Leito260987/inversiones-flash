import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';

import { Contrato, Cuota, Pago } from '../../core/models';
import { ContratoService } from '../../core/services/contrato.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { PagoService } from '../../core/services/pago.service';
import { DiasAtrasoPipe } from '../../shared/pipes/dias-atraso.pipe';
import { VacioComponent } from '../../shared/components/vacio.component';

/**
 * CU005 - Cobro de cuotas.
 *
 * Flujo en dos pasos: buscar el contrato y cobrar la cuota exigible.
 *
 * La mora la calcula siempre el backend (MoraCalculator) y llega en
 * moraEstimada: el frontend nunca la recalcula, para que el importe cobrado
 * coincida exactamente con el que se persiste (RNF4).
 */
@Component({
  selector: 'app-registrar-pago',
  standalone: true,
  imports: [CommonModule, FormsModule, DiasAtrasoPipe, VacioComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-3">
      <h1 class="h4 text-marca mb-1">Registro de pagos</h1>
      <p class="text-muted small mb-0">Cobro de cuotas con calculo automatico de mora (RF5, RF6)</p>
    </div>

    <!-- ===== Paso 1: buscar contrato ===== -->
    <div class="card mb-3">
      <div class="card-body">
        <label for="busqueda" class="form-label fw-semibold">Buscar contrato</label>
        <div class="input-group">
          <span class="input-group-text"><i class="bi bi-search" aria-hidden="true"></i></span>
          <input id="busqueda" type="search" class="form-control"
                 placeholder="Numero de contrato, DNI o nombre del cliente"
                 [(ngModel)]="criterio" (keyup.enter)="buscar()">
          <button type="button" class="btn btn-marca" (click)="buscar()" [disabled]="buscando()">
            @if (buscando()) {
              <span class="spinner-border spinner-border-sm" aria-hidden="true"></span>
            } @else { Buscar }
          </button>
        </div>

        @if (resultados().length > 0 && !contrato()) {
          <div class="list-group mt-2">
            @for (c of resultados(); track c.idContrato) {
              <button type="button" class="list-group-item list-group-item-action
                                           d-flex justify-content-between align-items-center"
                      (click)="elegirContrato(c)">
                <span>
                  <strong>{{ c.numeroContrato }}</strong>
                  <span class="text-muted ms-2">{{ c.nombreCliente }} - DNI {{ c.dniCliente }}</span>
                </span>
                <span [class]="'estado-' + c.estado.toLowerCase()">{{ c.estado }}</span>
              </button>
            }
          </div>
        }

        @if (sinResultados()) {
          <div class="alert alert-warning mt-2 py-2 small mb-0">
            <i class="bi bi-exclamation-triangle me-1" aria-hidden="true"></i>
            No se encontraron contratos con ese criterio.
          </div>
        }
      </div>
    </div>

    <!-- ===== Paso 2: cobrar ===== -->
    @if (contrato(); as c) {
      <div class="card mb-3">
        <div class="card-header d-flex flex-wrap gap-2 justify-content-between align-items-center">
          <span>
            {{ c.numeroContrato }}
            <span [class]="'ms-2 estado-' + c.estado.toLowerCase()">{{ c.estado }}</span>
          </span>
          <button type="button" class="btn btn-sm btn-outline-secondary" (click)="limpiar()">
            <i class="bi bi-x-lg me-1" aria-hidden="true"></i>Cambiar contrato
          </button>
        </div>

        <div class="card-body">
          <div class="row g-3 mb-3 small">
            <div class="col-6 col-md-3">
              <span class="text-muted d-block">Cliente</span>
              <strong>{{ c.nombreCliente }}</strong>
            </div>
            <div class="col-6 col-md-3">
              <span class="text-muted d-block">DNI</span>
              <strong>{{ c.dniCliente }}</strong>
            </div>
            <div class="col-6 col-md-3">
              <span class="text-muted d-block">Monto del prestamo</span>
              <strong>{{ c.monto | currency:'PEN':'symbol-narrow':'1.2-2' }}</strong>
            </div>
            <div class="col-6 col-md-3">
              <span class="text-muted d-block">Plazo</span>
              <strong>{{ c.plazoMeses }} meses</strong>
            </div>
          </div>

          @if (c.estado !== 'VIGENTE') {
            <div class="alert alert-secondary mb-0">
              <i class="bi bi-info-circle me-1" aria-hidden="true"></i>
              Este contrato esta {{ c.estado }} y no admite nuevos pagos.
            </div>
          } @else {
            @if (cuotaActual(); as cuota) {

            <div class="alert alert-light border">
              <div class="row g-3 align-items-end">
                <div class="col-12 col-md-3">
                  <span class="text-muted small d-block">Cuota a cobrar</span>
                  <span class="h5 mb-0">N {{ cuota.numCuota }} de {{ c.plazoMeses }}</span>
                  <span class="d-block small text-muted">
                    Vence el {{ cuota.fechaVenc | date:'dd/MM/yyyy' }}
                  </span>
                </div>

                <div class="col-6 col-md-2">
                  <span class="text-muted small d-block">Saldo de la cuota</span>
                  <span class="fw-semibold">
                    {{ cuota.saldoPendiente | currency:'PEN':'symbol-narrow':'1.2-2' }}
                  </span>
                </div>

                <div class="col-6 col-md-2">
                  <span class="text-muted small d-block">Mora</span>
                  <span class="fw-semibold" [class.text-danger]="(cuota.moraEstimada ?? 0) > 0">
                    {{ (cuota.moraEstimada ?? 0) | currency:'PEN':'symbol-narrow':'1.2-2' }}
                  </span>
                  <span class="d-block small text-muted">{{ cuota.diasAtraso | diasAtraso }}</span>
                </div>

                <div class="col-6 col-md-2">
                  <span class="text-muted small d-block">Total exigible</span>
                  <span class="h5 mb-0 text-marca">
                    {{ totalExigible() | currency:'PEN':'symbol-narrow':'1.2-2' }}
                  </span>
                </div>

                <div class="col-6 col-md-3">
                  <label for="monto" class="form-label small text-muted mb-1">Monto a cobrar (S/)</label>
                  <input id="monto" type="number" step="0.01" min="0.01"
                         class="form-control" [(ngModel)]="montoPagado"
                         [attr.max]="totalExigible()">
                </div>
              </div>

              @if (montoPagado > totalExigible()) {
                <div class="alert alert-danger py-2 small mt-3 mb-0">
                  <i class="bi bi-x-circle me-1" aria-hidden="true"></i>
                  El monto excede lo exigible por esta cuota.
                </div>
              } @else if (montoPagado > 0 && montoPagado < totalExigible()) {
                <div class="alert alert-info py-2 small mt-3 mb-0">
                  <i class="bi bi-info-circle me-1" aria-hidden="true"></i>
                  Pago parcial: la mora se cubre primero y el resto amortiza la cuota.
                  Quedaria un saldo de
                  {{ (totalExigible() - montoPagado) | currency:'PEN':'symbol-narrow':'1.2-2' }}.
                </div>
              }

              <div class="d-flex flex-wrap gap-2 justify-content-end mt-3">
                <button type="button" class="btn btn-outline-secondary" (click)="cobrarTodo()">
                  Cobrar total exigible
                </button>
                <button type="button" class="btn btn-marca"
                        [disabled]="registrando() || montoPagado <= 0 || montoPagado > totalExigible()"
                        (click)="registrar(cuota)">
                  @if (registrando()) {
                    <span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                  } @else {
                    <i class="bi bi-cash-coin me-2" aria-hidden="true"></i>
                  }
                  Registrar pago
                </button>
              </div>
            </div>

            <!-- Cuotas restantes -->
            @if (cuotasPendientes().length > 1) {
              <h2 class="h6 text-muted mt-4 mb-2">Cuotas siguientes</h2>
              <div class="table-responsive">
                <table class="table table-sm mb-0">
                  <thead>
                    <tr>
                      <th scope="col" class="text-center">N</th>
                      <th scope="col">Vencimiento</th>
                      <th scope="col" class="text-end">Saldo</th>
                      <th scope="col" class="text-end">Mora</th>
                      <th scope="col" class="text-center">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (cuota of cuotasPendientes().slice(1); track cuota.idCuota) {
                      <tr>
                        <td class="text-center">{{ cuota.numCuota }}</td>
                        <td>{{ cuota.fechaVenc | date:'dd/MM/yyyy' }}</td>
                        <td class="text-end">
                          {{ cuota.saldoPendiente | currency:'PEN':'symbol-narrow':'1.2-2' }}
                        </td>
                        <td class="text-end" [class.text-danger]="(cuota.moraEstimada ?? 0) > 0">
                          {{ (cuota.moraEstimada ?? 0) | currency:'PEN':'symbol-narrow':'1.2-2' }}
                        </td>
                        <td class="text-center">
                          <span [class]="'estado-' + cuota.estado.toLowerCase()">{{ cuota.estado }}</span>
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            }

            } @else {
              <div class="alert alert-success mb-0">
                <i class="bi bi-check-circle me-1" aria-hidden="true"></i>
                Este contrato no tiene cuotas pendientes.
              </div>
            }
          }
        </div>
      </div>
    } @else if (!buscando() && resultados().length === 0 && !sinResultados()) {
      <app-vacio icono="bi-search"
                 titulo="Busque un contrato para comenzar"
                 descripcion="Puede usar el numero de contrato, el DNI o el nombre del cliente." />
    }

    <!-- ===== Ultimo recibo ===== -->
    @if (ultimoPago(); as pago) {
      <div class="card border-success">
        <div class="card-header bg-success text-white d-flex justify-content-between align-items-center">
          <span><i class="bi bi-receipt me-2" aria-hidden="true"></i>Constancia de pago</span>
          <button type="button" class="btn btn-sm btn-light" (click)="imprimir()">
            <i class="bi bi-printer me-1" aria-hidden="true"></i>Imprimir
          </button>
        </div>
        <div class="card-body" id="recibo">
          <div class="row g-3 small">
            <div class="col-6 col-md-3">
              <span class="text-muted d-block">Recibo</span>
              <strong class="font-monospace">{{ pago.numeroRecibo }}</strong>
            </div>
            <div class="col-6 col-md-3">
              <span class="text-muted d-block">Contrato</span>
              <strong>{{ pago.numeroContrato }}</strong>
            </div>
            <div class="col-6 col-md-3">
              <span class="text-muted d-block">Cliente</span>
              <strong>{{ pago.nombreCliente }}</strong>
            </div>
            <div class="col-6 col-md-3">
              <span class="text-muted d-block">Fecha</span>
              <strong>{{ pago.fechaPago | date:'dd/MM/yyyy HH:mm' }}</strong>
            </div>
            <div class="col-6 col-md-3">
              <span class="text-muted d-block">Cuota</span>
              <strong>N {{ pago.numCuota }}</strong>
            </div>
            <div class="col-6 col-md-3">
              <span class="text-muted d-block">Monto pagado</span>
              <strong>{{ pago.montoPagado | currency:'PEN':'symbol-narrow':'1.2-2' }}</strong>
            </div>
            <div class="col-6 col-md-3">
              <span class="text-muted d-block">Mora aplicada</span>
              <strong>{{ pago.moraAplicada | currency:'PEN':'symbol-narrow':'1.2-2' }}</strong>
            </div>
            <div class="col-6 col-md-3">
              <span class="text-muted d-block">Saldo de la cuota</span>
              <strong>{{ pago.saldoCuota | currency:'PEN':'symbol-narrow':'1.2-2' }}</strong>
            </div>
          </div>
        </div>
      </div>
    }
  `
})
export class RegistrarPagoComponent implements OnInit {

  private readonly contratoService = inject(ContratoService);
  private readonly pagoService = inject(PagoService);
  private readonly notificacion = inject(NotificacionService);
  private readonly ruta = inject(ActivatedRoute);

  criterio = '';
  montoPagado = 0;

  readonly buscando = signal(false);
  readonly registrando = signal(false);
  readonly sinResultados = signal(false);
  readonly resultados = signal<Contrato[]>([]);
  readonly contrato = signal<Contrato | null>(null);
  readonly cuotasPendientes = signal<Cuota[]>([]);
  readonly ultimoPago = signal<Pago | null>(null);

  ngOnInit(): void {
    // Permite llegar desde el detalle del contrato con ?contrato=CT-2026-000001
    const numero = this.ruta.snapshot.queryParams['contrato'];
    if (numero) {
      this.criterio = numero;
      this.buscar();
    }
  }

  buscar(): void {
    const criterio = this.criterio.trim();
    if (criterio.length < 2) {
      this.notificacion.advertencia('Criterio muy corto', 'Ingrese al menos 2 caracteres.');
      return;
    }

    this.buscando.set(true);
    this.sinResultados.set(false);
    this.contrato.set(null);
    this.ultimoPago.set(null);

    this.contratoService.buscar(criterio).subscribe({
      next: contratos => {
        this.buscando.set(false);
        this.resultados.set(contratos);
        this.sinResultados.set(contratos.length === 0);

        // Un unico resultado: se selecciona solo, para ahorrar un clic al cajero.
        if (contratos.length === 1) {
          this.elegirContrato(contratos[0]);
        }
      },
      error: () => this.buscando.set(false)
    });
  }

  elegirContrato(contrato: Contrato): void {
    this.contrato.set(contrato);
    this.resultados.set([]);
    this.cargarCuotas(contrato.idContrato);
  }

  private cargarCuotas(idContrato: number): void {
    this.pagoService.cuotasPorCobrar(idContrato).subscribe(cuotas => {
      this.cuotasPendientes.set(cuotas);
      this.montoPagado = this.totalExigible();
    });
  }

  cuotaActual(): Cuota | null {
    return this.cuotasPendientes()[0] ?? null;
  }

  /** Saldo de la cuota mas la mora vigente calculada por el backend. */
  totalExigible(): number {
    const cuota = this.cuotaActual();
    if (!cuota) {
      return 0;
    }
    return this.redondear(cuota.saldoPendiente + (cuota.moraEstimada ?? 0));
  }

  cobrarTodo(): void {
    this.montoPagado = this.totalExigible();
  }

  async registrar(cuota: Cuota): Promise<void> {
    const total = this.totalExigible();
    const esParcial = this.montoPagado < total;

    const confirmacion = await this.notificacion.confirmar(
      'Confirmar el cobro',
      `Se registrara un pago de ${this.formatear(this.montoPagado)} por la cuota N ${cuota.numCuota}.`
        + (esParcial ? ' Es un pago parcial: la cuota quedara con saldo.' : ''),
      'Si, registrar'
    );
    if (!confirmacion.isConfirmed) {
      return;
    }

    this.registrando.set(true);
    this.pagoService.registrar({ idCuota: cuota.idCuota, montoPagado: this.montoPagado }).subscribe({
      next: pago => {
        this.registrando.set(false);
        this.ultimoPago.set(pago);
        this.notificacion.toast(`Pago registrado - ${pago.numeroRecibo}`);

        // Refresca contrato y cuotas: el backend pudo cancelar el contrato.
        const idContrato = this.contrato()!.idContrato;
        this.contratoService.obtener(idContrato).subscribe(c => this.contrato.set(c));
        this.cargarCuotas(idContrato);
      },
      error: () => this.registrando.set(false)
    });
  }

  limpiar(): void {
    this.contrato.set(null);
    this.cuotasPendientes.set([]);
    this.resultados.set([]);
    this.ultimoPago.set(null);
    this.criterio = '';
    this.montoPagado = 0;
  }

  imprimir(): void {
    window.print();
  }

  private redondear(valor: number): number {
    return Math.round((valor + Number.EPSILON) * 100) / 100;
  }

  private formatear(valor: number): string {
    return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(valor);
  }
}
