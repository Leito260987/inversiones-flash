import {
  AfterViewInit, ChangeDetectionStrategy, Component, ElementRef,
  OnDestroy, ViewChild, inject, signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import Chart from 'chart.js/auto';

import { ResumenReporte, SedeCatalogo } from '../../core/models';
import { CatalogoService } from '../../core/services/catalogo.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { ReporteService } from '../../core/services/reporte.service';
import { descargarBlob, hoyIso, inicioDeMesIso } from '../../shared/utils/descargas';

/**
 * CU007 - Tablero de recaudacion y morosidad.
 *
 * Los graficos se destruyen y recrean en cada consulta: Chart.js mantiene su
 * propia instancia sobre el canvas y, sin destroy(), quedan listeners vivos y
 * el grafico anterior se superpone al nuevo.
 */
@Component({
  selector: 'app-reportes-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="d-flex flex-wrap gap-2 justify-content-between align-items-center mb-3">
      <div>
        <h1 class="h4 text-marca mb-1">Reportes</h1>
        <p class="text-muted small mb-0">Recaudacion, colocacion y morosidad por sede (RF7)</p>
      </div>

      <div class="btn-group">
        <button type="button" class="btn btn-outline-danger" (click)="exportar('pdf')"
                [disabled]="exportando()">
          <i class="bi bi-file-earmark-pdf me-1" aria-hidden="true"></i>PDF
        </button>
        <button type="button" class="btn btn-outline-success" (click)="exportar('excel')"
                [disabled]="exportando()">
          <i class="bi bi-file-earmark-excel me-1" aria-hidden="true"></i>Excel
        </button>
      </div>
    </div>

    <!-- ===== Filtros ===== -->
    <div class="card mb-3">
      <div class="card-body">
        <div class="row g-3 align-items-end">
          <div class="col-6 col-md-3">
            <label for="desde" class="form-label small">Desde</label>
            <input id="desde" type="date" class="form-control" [(ngModel)]="desde" [max]="hoy">
          </div>
          <div class="col-6 col-md-3">
            <label for="hasta" class="form-label small">Hasta</label>
            <input id="hasta" type="date" class="form-control" [(ngModel)]="hasta" [max]="hoy">
          </div>
          <div class="col-12 col-md-4">
            <label for="sede" class="form-label small">Sede</label>
            <select id="sede" class="form-select" [(ngModel)]="idSede">
              <option [ngValue]="null">Todas las sedes</option>
              @for (sede of sedes(); track sede.idSede) {
                <option [ngValue]="sede.idSede">{{ sede.nombreSede }}</option>
              }
            </select>
          </div>
          <div class="col-12 col-md-2 d-grid">
            <button type="button" class="btn btn-marca" (click)="consultar()">
              <i class="bi bi-funnel me-1" aria-hidden="true"></i>Aplicar
            </button>
          </div>
        </div>
      </div>
    </div>

    @if (resumen(); as r) {
      <!-- ===== Indicadores ===== -->
      <div class="row g-3 mb-3">
        <div class="col-6 col-lg-3">
          <div class="card h-100"><div class="card-body py-3">
            <p class="text-muted small mb-1">
              <i class="bi bi-cash-stack me-1" aria-hidden="true"></i>Colocado
            </p>
            <p class="h5 mb-0">{{ r.totalColocado | currency:'PEN':'symbol-narrow':'1.2-2' }}</p>
            <p class="small text-muted mb-0">{{ r.contratosEmitidos }} contrato(s)</p>
          </div></div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card h-100"><div class="card-body py-3">
            <p class="text-muted small mb-1">
              <i class="bi bi-arrow-down-circle me-1" aria-hidden="true"></i>Recaudado
            </p>
            <p class="h5 mb-0 text-success">
              {{ r.totalRecaudado | currency:'PEN':'symbol-narrow':'1.2-2' }}
            </p>
            <p class="small text-muted mb-0">{{ r.contratosVigentes }} vigente(s)</p>
          </div></div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card h-100"><div class="card-body py-3">
            <p class="text-muted small mb-1">
              <i class="bi bi-exclamation-triangle me-1" aria-hidden="true"></i>Mora cobrada
            </p>
            <p class="h5 mb-0 text-warning">
              {{ r.totalMora | currency:'PEN':'symbol-narrow':'1.2-2' }}
            </p>
          </div></div>
        </div>
        <div class="col-6 col-lg-3">
          <div class="card h-100"><div class="card-body py-3">
            <p class="text-muted small mb-1">
              <i class="bi bi-person-exclamation me-1" aria-hidden="true"></i>Clientes en mora
            </p>
            <p class="h5 mb-0 text-danger">{{ r.clientesEnMora }}</p>
            <p class="small text-muted mb-0">con cuotas vencidas hoy</p>
          </div></div>
        </div>
      </div>

      <!-- ===== Graficos ===== -->
      <div class="row g-3 mb-3">
        <div class="col-12 col-xl-7">
          <div class="card h-100">
            <div class="card-header">Colocacion y recaudacion por sede</div>
            <div class="card-body">
              <canvas #graficoBarras height="260" aria-label="Grafico de colocacion y recaudacion"></canvas>
            </div>
          </div>
        </div>
        <div class="col-12 col-xl-5">
          <div class="card h-100">
            <div class="card-header">Participacion en la recaudacion</div>
            <div class="card-body">
              <canvas #graficoTorta height="260" aria-label="Grafico de participacion por sede"></canvas>
            </div>
          </div>
        </div>
      </div>

      <!-- ===== Detalle ===== -->
      <div class="card">
        <div class="card-header">Detalle por sede &mdash; {{ r.periodo }}</div>
        <div class="table-responsive">
          <table class="table table-sm mb-0">
            <thead>
              <tr>
                <th scope="col">Sede</th>
                <th scope="col" class="text-center">Contratos</th>
                <th scope="col" class="text-end">Colocado</th>
                <th scope="col" class="text-end">Recaudado</th>
                <th scope="col" class="text-end">Mora pendiente</th>
              </tr>
            </thead>
            <tbody>
              @for (item of r.porSede; track item.idSede) {
                <tr>
                  <td>{{ item.sede }}</td>
                  <td class="text-center">{{ item.contratos }}</td>
                  <td class="text-end">{{ item.colocado | currency:'PEN':'symbol-narrow':'1.2-2' }}</td>
                  <td class="text-end text-success">
                    {{ item.recaudado | currency:'PEN':'symbol-narrow':'1.2-2' }}
                  </td>
                  <td class="text-end" [class.text-danger]="item.mora > 0">
                    {{ item.mora | currency:'PEN':'symbol-narrow':'1.2-2' }}
                  </td>
                </tr>
              }
            </tbody>
            <tfoot class="table-light fw-semibold">
              <tr>
                <td>Total</td>
                <td class="text-center">{{ r.contratosEmitidos }}</td>
                <td class="text-end">{{ r.totalColocado | currency:'PEN':'symbol-narrow':'1.2-2' }}</td>
                <td class="text-end">{{ r.totalRecaudado | currency:'PEN':'symbol-narrow':'1.2-2' }}</td>
                <td></td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    }
  `
})
export class ReportesDashboardComponent implements AfterViewInit, OnDestroy {

  private readonly reporteService = inject(ReporteService);
  private readonly catalogoService = inject(CatalogoService);
  private readonly notificacion = inject(NotificacionService);

  @ViewChild('graficoBarras') canvasBarras?: ElementRef<HTMLCanvasElement>;
  @ViewChild('graficoTorta') canvasTorta?: ElementRef<HTMLCanvasElement>;

  readonly hoy = hoyIso();
  desde = inicioDeMesIso();
  hasta = hoyIso();
  idSede: number | null = null;

  readonly resumen = signal<ResumenReporte | null>(null);
  readonly sedes = signal<SedeCatalogo[]>([]);
  readonly exportando = signal(false);

  private barras?: Chart;
  private torta?: Chart;

  ngAfterViewInit(): void {
    this.catalogoService.sedes().subscribe(sedes => this.sedes.set(sedes));
    this.consultar();
  }

  ngOnDestroy(): void {
    this.barras?.destroy();
    this.torta?.destroy();
  }

  consultar(): void {
    if (this.desde > this.hasta) {
      this.notificacion.advertencia(
        'Rango invalido',
        'La fecha inicial no puede ser posterior a la final.'
      );
      return;
    }

    this.reporteService.resumen({
      desde: this.desde,
      hasta: this.hasta,
      idSede: this.idSede ?? undefined
    }).subscribe(resumen => {
      this.resumen.set(resumen);
      // El @if del template crea los canvas: se espera al siguiente ciclo.
      setTimeout(() => this.dibujar(resumen), 0);
    });
  }

  private dibujar(resumen: ResumenReporte): void {
    const etiquetas = resumen.porSede.map(s => s.sede);

    this.barras?.destroy();
    if (this.canvasBarras) {
      this.barras = new Chart(this.canvasBarras.nativeElement, {
        type: 'bar',
        data: {
          labels: etiquetas,
          datasets: [
            { label: 'Colocado',  data: resumen.porSede.map(s => s.colocado),  backgroundColor: '#154379' },
            { label: 'Recaudado', data: resumen.porSede.map(s => s.recaudado), backgroundColor: '#0d9488' },
            { label: 'Mora',      data: resumen.porSede.map(s => s.mora),      backgroundColor: '#dc2626' }
          ]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom' } },
          scales: {
            y: {
              beginAtZero: true,
              ticks: { callback: valor => 'S/ ' + Number(valor).toLocaleString('es-PE') }
            }
          }
        }
      });
    }

    this.torta?.destroy();
    if (this.canvasTorta) {
      this.torta = new Chart(this.canvasTorta.nativeElement, {
        type: 'doughnut',
        data: {
          labels: etiquetas,
          datasets: [{
            data: resumen.porSede.map(s => s.recaudado),
            backgroundColor: ['#154379', '#0d9488', '#f0a500', '#7c3aed', '#dc2626']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom' } }
        }
      });
    }
  }

  exportar(formato: 'pdf' | 'excel'): void {
    this.exportando.set(true);
    this.reporteService.exportar(formato, {
      desde: this.desde,
      hasta: this.hasta,
      idSede: this.idSede ?? undefined
    }).subscribe({
      next: blob => {
        this.exportando.set(false);
        const extension = formato === 'pdf' ? 'pdf' : 'xlsx';
        descargarBlob(blob, `reporte-inversiones-flash-${this.hoy}.${extension}`);
        this.notificacion.toast('Reporte descargado');
      },
      error: () => this.exportando.set(false)
    });
  }
}
