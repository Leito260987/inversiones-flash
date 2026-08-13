import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { ResultadoBusqueda } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { ConsultaService } from '../../core/services/consulta.service';
import { VacioComponent } from '../../shared/components/vacio.component';

/**
 * CU006 - Buscador global.
 *
 * Una sola caja consulta clientes y contratos a la vez: es el patron que
 * describe el caso de uso, donde el operador tiene un dato suelto (un DNI, un
 * apellido, un numero de contrato) y no sabe de antemano en que modulo esta.
 */
@Component({
  selector: 'app-buscador-global',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, VacioComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mb-3">
      <h1 class="h4 text-marca mb-1">Consultas</h1>
      <p class="text-muted small mb-0">Busqueda unificada de clientes y contratos (RF9)</p>
    </div>

    <div class="card mb-3">
      <div class="card-body">
        <div class="input-group input-group-lg">
          <span class="input-group-text bg-white">
            <i class="bi bi-search text-marca" aria-hidden="true"></i>
          </span>
          <input type="search" class="form-control"
                 placeholder="DNI, nombre, apellido o numero de contrato"
                 [(ngModel)]="criterio" (input)="alEscribir()" (keyup.enter)="buscar()"
                 aria-label="Criterio de busqueda">
          @if (buscando()) {
            <span class="input-group-text bg-white">
              <span class="spinner-border spinner-border-sm text-marca" aria-hidden="true"></span>
            </span>
          }
        </div>
        <div class="form-text">Escriba al menos 2 caracteres. La busqueda se ejecuta sola.</div>
      </div>
    </div>

    @if (resultado(); as r) {
      @if (r.totalResultados === 0) {
        <app-vacio icono="bi-search"
                   titulo="Sin coincidencias"
                   [descripcion]="'No se encontraron registros para \\'' + r.criterio + '\\'.'" />
      } @else {
        <p class="text-muted small mb-3">
          {{ r.totalResultados }} resultado(s) para <strong>{{ r.criterio }}</strong>
        </p>

        <!-- Clientes -->
        @if (r.clientes.length > 0) {
          <div class="card mb-3">
            <div class="card-header">
              <i class="bi bi-people me-2" aria-hidden="true"></i>
              Clientes ({{ r.clientes.length }})
            </div>
            <div class="list-group list-group-flush">
              @for (cliente of r.clientes; track cliente.idCliente) {
                <div class="list-group-item d-flex flex-wrap gap-2 justify-content-between align-items-center">
                  <div>
                    <strong>{{ cliente.nombreCompleto }}</strong>
                    <span [class]="'ms-2 estado-' + cliente.estado.toLowerCase()">{{ cliente.estado }}</span>
                    <div class="small text-muted">
                      DNI {{ cliente.dni }}
                      @if (cliente.telefono) { &middot; Tel. {{ cliente.telefono }} }
                      @if (cliente.direccion) { &middot; {{ cliente.direccion }} }
                    </div>
                  </div>
                  @if (puedeEditarClientes()) {
                    <a [routerLink]="['/clientes', cliente.idCliente, 'editar']"
                       class="btn btn-sm btn-outline-primary">
                      <i class="bi bi-pencil me-1" aria-hidden="true"></i>Ver ficha
                    </a>
                  }
                </div>
              }
            </div>
          </div>
        }

        <!-- Contratos -->
        @if (r.contratos.length > 0) {
          <div class="card">
            <div class="card-header">
              <i class="bi bi-file-earmark-text me-2" aria-hidden="true"></i>
              Contratos ({{ r.contratos.length }})
            </div>
            <div class="list-group list-group-flush">
              @for (contrato of r.contratos; track contrato.idContrato) {
                <div class="list-group-item d-flex flex-wrap gap-2 justify-content-between align-items-center">
                  <div>
                    <strong>{{ contrato.numeroContrato }}</strong>
                    <span [class]="'ms-2 estado-' + contrato.estado.toLowerCase()">{{ contrato.estado }}</span>
                    <div class="small text-muted">
                      {{ contrato.nombreCliente }} &middot; DNI {{ contrato.dniCliente }}
                      &middot; {{ contrato.monto | currency:'PEN':'symbol-narrow':'1.2-2' }}
                      a {{ contrato.plazoMeses }} meses &middot; {{ contrato.sede }}
                    </div>
                  </div>
                  <a [routerLink]="['/contratos', contrato.idContrato]"
                     class="btn btn-sm btn-outline-primary">
                    <i class="bi bi-list-columns-reverse me-1" aria-hidden="true"></i>Cronograma
                  </a>
                </div>
              }
            </div>
          </div>
        }
      }
    } @else if (!buscando()) {
      <app-vacio icono="bi-search"
                 titulo="Realice una busqueda"
                 descripcion="Los resultados apareceran aqui." />
    }
  `
})
export class BuscadorGlobalComponent {

  private readonly consultaService = inject(ConsultaService);
  private readonly auth = inject(AuthService);

  criterio = '';

  readonly buscando = signal(false);
  readonly resultado = signal<ResultadoBusqueda | null>(null);

  readonly puedeEditarClientes = () => this.auth.tieneRol('ANALISTA', 'ADMINISTRADOR');

  private temporizador?: ReturnType<typeof setTimeout>;

  /** RNF3 - debounce de 400 ms para no lanzar una consulta por pulsacion. */
  alEscribir(): void {
    clearTimeout(this.temporizador);
    if (this.criterio.trim().length < 2) {
      this.resultado.set(null);
      return;
    }
    this.temporizador = setTimeout(() => this.buscar(), 400);
  }

  buscar(): void {
    const criterio = this.criterio.trim();
    if (criterio.length < 2) {
      return;
    }
    clearTimeout(this.temporizador);
    this.buscando.set(true);

    this.consultaService.buscar(criterio).subscribe({
      next: resultado => {
        this.resultado.set(resultado);
        this.buscando.set(false);
      },
      error: () => this.buscando.set(false)
    });
  }
}
