import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Contrato, Cuota, Pago } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { ContratoService } from '../../core/services/contrato.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { PagoService } from '../../core/services/pago.service';
import { CronogramaTablaComponent } from './cronograma-tabla.component';

/** CU004 - Ficha del contrato: datos, cronograma (RF4) e historial de pagos (RF5). */
@Component({
  selector: 'app-contrato-detalle',
  standalone: true,
  imports: [CommonModule, RouterLink, CronogramaTablaComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (contrato(); as c) {
      <div class="d-flex flex-wrap align-items-center gap-3 mb-3">
        <a routerLink="/contratos" class="btn btn-sm btn-outline-secondary" aria-label="Volver">
          <i class="bi bi-arrow-left" aria-hidden="true"></i>
        </a>
        <div class="me-auto">
          <h1 class="h4 text-marca mb-1">
            {{ c.numeroContrato }}
            <span [class]="'ms-2 estado-' + c.estado.toLowerCase()">{{ c.estado }}</span>
          </h1>
          <p class="text-muted small mb-0">
            {{ c.nombreCliente }} &middot; DNI {{ c.dniCliente }} &middot; {{ c.sede }}
          </p>
        </div>

        <div class="d-flex gap-2">
          @if (puedeCobrar() && c.estado === 'VIGENTE') {
            <a [routerLink]="['/pagos']" [queryParams]="{ contrato: c.numeroContrato }"
               class="btn btn-sm btn-marca">
              <i class="bi bi-cash-coin me-1" aria-hidden="true"></i>Registrar pago
            </a>
          }
          @if (puedeAnular() && c.estado === 'VIGENTE') {
            <button type="button" class="btn btn-sm btn-outline-danger" (click)="declararInsoluto(c)">
              <i class="bi bi-exclamation-octagon me-1" aria-hidden="true"></i>Declarar insoluto
            </button>
          }
        </div>
      </div>

      <!-- ===== Resumen ===== -->
      <div class="row g-3 mb-3">
        <div class="col-6 col-lg-3">
          <div class="card h-100"><div class="card-body py-3">
            <p class="text-muted small mb-1">Monto prestado</p>
            <p class="h5 mb-0">{{ c.monto | currency:'PEN':'symbol-narrow':'1.2-2' }}</p>
          </div></div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card h-100"><div class="card-body py-3">
            <p class="text-muted small mb-1">Tasa / plazo</p>
            <p class="h5 mb-0">{{ c.tasa }}% &middot; {{ c.plazoMeses }} meses</p>
          </div></div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card h-100"><div class="card-body py-3">
            <p class="text-muted small mb-1">Total a pagar</p>
            <p class="h5 mb-0">{{ totalAPagar() | currency:'PEN':'symbol-narrow':'1.2-2' }}</p>
          </div></div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card h-100"><div class="card-body py-3">
            <p class="text-muted small mb-1">Saldo pendiente</p>
            <p class="h5 mb-0" [class.text-danger]="saldoPendiente() > 0">
              {{ saldoPendiente() | currency:'PEN':'symbol-narrow':'1.2-2' }}
            </p>
          </div></div>
        </div>
      </div>

      <!-- ===== Garantia ===== -->
      <div class="card mb-3">
        <div class="card-body py-3 d-flex flex-wrap gap-3 align-items-center">
          <i class="bi bi-safe fs-3 text-marca" aria-hidden="true"></i>
          <div class="me-auto">
            <p class="mb-0 fw-semibold">{{ c.descripcionGarantia }}</p>
            <p class="text-muted small mb-0">
              Tasada en {{ c.valorGarantia | currency:'PEN':'symbol-narrow':'1.2-2' }}
              &middot; Emitido por {{ c.analista }} el {{ c.fechaEmision | date:'dd/MM/yyyy' }}
            </p>
          </div>
        </div>
      </div>

      <!-- ===== Cronograma ===== -->
      <div class="card mb-3">
        <div class="card-header">Cronograma de pagos (RF4)</div>
        <app-cronograma-tabla [cuotas]="cronograma()" />
      </div>

      <!-- ===== Historial ===== -->
      <div class="card">
        <div class="card-header">Historial de pagos (RF5)</div>
        <div class="table-responsive">
          <table class="table table-sm mb-0">
            <thead>
              <tr>
                <th scope="col">Recibo</th>
                <th scope="col" class="text-center">Cuota</th>
                <th scope="col">Fecha</th>
                <th scope="col" class="text-end">Pagado</th>
                <th scope="col" class="text-end">Mora</th>
                <th scope="col" class="d-none d-md-table-cell">Cajero</th>
              </tr>
            </thead>
            <tbody>
              @for (pago of pagos(); track pago.idPago) {
                <tr>
                  <td class="font-monospace small">{{ pago.numeroRecibo }}</td>
                  <td class="text-center">{{ pago.numCuota }}</td>
                  <td>{{ pago.fechaPago | date:'dd/MM/yyyy HH:mm' }}</td>
                  <td class="text-end">{{ pago.montoPagado | currency:'PEN':'symbol-narrow':'1.2-2' }}</td>
                  <td class="text-end" [class.text-danger]="pago.moraAplicada > 0">
                    {{ pago.moraAplicada | currency:'PEN':'symbol-narrow':'1.2-2' }}
                  </td>
                  <td class="d-none d-md-table-cell small text-muted">{{ pago.cajero }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="6" class="text-center text-muted py-4">
                    Este contrato aun no registra pagos.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </div>
    }
  `
})
export class ContratoDetalleComponent implements OnInit {

  private readonly contratoService = inject(ContratoService);
  private readonly pagoService = inject(PagoService);
  private readonly notificacion = inject(NotificacionService);
  private readonly auth = inject(AuthService);
  private readonly ruta = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly contrato = signal<Contrato | null>(null);
  readonly cronograma = signal<Cuota[]>([]);
  readonly pagos = signal<Pago[]>([]);

  readonly puedeCobrar = () => this.auth.tieneRol('CAJERO', 'ADMINISTRADOR');
  readonly puedeAnular = () => this.auth.tieneRol('ANALISTA', 'ADMINISTRADOR');

  private idContrato = 0;

  ngOnInit(): void {
    this.idContrato = Number(this.ruta.snapshot.paramMap.get('id'));
    this.cargar();
  }

  private cargar(): void {
    this.contratoService.obtener(this.idContrato).subscribe(contrato => {
      this.contrato.set(contrato);
      this.cronograma.set(contrato.cronograma ?? []);
    });
    this.pagoService.historial(this.idContrato).subscribe(pagos => this.pagos.set(pagos));
  }

  totalAPagar(): number {
    return this.cronograma().reduce((t, c) => t + c.montoCuota, 0);
  }

  saldoPendiente(): number {
    return this.cronograma().reduce((t, c) => t + c.saldoPendiente, 0);
  }

  async declararInsoluto(contrato: Contrato): Promise<void> {
    const resultado = await this.notificacion.confirmarPeligro(
      'Declarar contrato insoluto',
      `El contrato ${contrato.numeroContrato} pasara a INSOLUTO y la garantia a REMATADA. `
        + 'Esta accion no se puede revertir.',
      'Si, declarar insoluto'
    );
    if (!resultado.isConfirmed) {
      return;
    }

    this.contratoService.declararInsoluto(this.idContrato, 'Incumplimiento de pago')
      .subscribe(() => {
        this.notificacion.exito('Contrato declarado insoluto');
        this.cargar();
      });
  }
}
