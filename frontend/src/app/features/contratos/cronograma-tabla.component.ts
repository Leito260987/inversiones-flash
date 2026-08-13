import { ChangeDetectionStrategy, Component, Input, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

import { Cuota } from '../../core/models';

/**
 * RF4 - Tabla del cronograma de amortizacion.
 *
 * Se reutiliza en el detalle del contrato, en el simulador previo a la emision
 * y en la pantalla de cobro, por eso recibe las cuotas como entrada y no
 * consulta nada por su cuenta.
 */
@Component({
  selector: 'app-cronograma-tabla',
  standalone: true,
  imports: [CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="table-responsive">
      <table class="table table-sm table-hover align-middle mb-0">
        <thead>
          <tr>
            <th scope="col" class="text-center">N</th>
            <th scope="col">Vencimiento</th>
            <th scope="col" class="text-end">Cuota</th>
            <th scope="col" class="text-end d-none d-md-table-cell">Amortizacion</th>
            <th scope="col" class="text-end d-none d-md-table-cell">Interes</th>
            <th scope="col" class="text-end d-none d-lg-table-cell">Saldo capital</th>
            <th scope="col" class="text-end">Por pagar</th>
            <th scope="col" class="text-center">Estado</th>
          </tr>
        </thead>

        <tbody>
          @for (cuota of cuotas; track cuota.numCuota) {
            <tr [class.table-warning]="cuota.estado === 'VENCIDA'">
              <td class="text-center fw-semibold">{{ cuota.numCuota }}</td>
              <td>
                {{ cuota.fechaVenc | date:'dd/MM/yyyy' }}
                @if (cuota.diasAtraso && cuota.diasAtraso > 0) {
                  <span class="badge bg-danger ms-1">{{ cuota.diasAtraso }}d</span>
                }
              </td>
              <td class="text-end">{{ cuota.montoCuota | currency:'PEN':'symbol-narrow':'1.2-2' }}</td>
              <td class="text-end d-none d-md-table-cell text-muted">
                {{ cuota.amortizacion | currency:'PEN':'symbol-narrow':'1.2-2' }}
              </td>
              <td class="text-end d-none d-md-table-cell text-muted">
                {{ cuota.interes | currency:'PEN':'symbol-narrow':'1.2-2' }}
              </td>
              <td class="text-end d-none d-lg-table-cell text-muted">
                {{ cuota.saldoCapital | currency:'PEN':'symbol-narrow':'1.2-2' }}
              </td>
              <td class="text-end" [class.fw-semibold]="cuota.saldoPendiente > 0">
                {{ cuota.saldoPendiente | currency:'PEN':'symbol-narrow':'1.2-2' }}
                @if (cuota.moraEstimada && cuota.moraEstimada > 0) {
                  <span class="d-block small text-danger">
                    + {{ cuota.moraEstimada | currency:'PEN':'symbol-narrow':'1.2-2' }} mora
                  </span>
                }
              </td>
              <td class="text-center">
                <span [class]="'estado-' + cuota.estado.toLowerCase()">{{ cuota.estado }}</span>
              </td>
            </tr>
          }
        </tbody>

        <tfoot class="table-light fw-semibold">
          <tr>
            <td colspan="2" class="text-end">Totales</td>
            <td class="text-end">{{ totalCuotas() | currency:'PEN':'symbol-narrow':'1.2-2' }}</td>
            <td class="text-end d-none d-md-table-cell">
              {{ totalAmortizacion() | currency:'PEN':'symbol-narrow':'1.2-2' }}
            </td>
            <td class="text-end d-none d-md-table-cell">
              {{ totalInteres() | currency:'PEN':'symbol-narrow':'1.2-2' }}
            </td>
            <td class="d-none d-lg-table-cell"></td>
            <td class="text-end">{{ totalPendiente() | currency:'PEN':'symbol-narrow':'1.2-2' }}</td>
            <td></td>
          </tr>
        </tfoot>
      </table>
    </div>
  `
})
export class CronogramaTablaComponent {

  private readonly _cuotas = signal<Cuota[]>([]);

  @Input({ required: true }) set cuotas(valor: Cuota[] | null) {
    this._cuotas.set(valor ?? []);
  }
  get cuotas(): Cuota[] {
    return this._cuotas();
  }

  readonly totalCuotas = computed(() => this.sumar(c => c.montoCuota));
  readonly totalAmortizacion = computed(() => this.sumar(c => c.amortizacion));
  readonly totalInteres = computed(() => this.sumar(c => c.interes));
  readonly totalPendiente = computed(() => this.sumar(c => c.saldoPendiente));

  private sumar(extractor: (c: Cuota) => number): number {
    return this._cuotas().reduce((acumulado, cuota) => acumulado + (extractor(cuota) ?? 0), 0);
  }
}
