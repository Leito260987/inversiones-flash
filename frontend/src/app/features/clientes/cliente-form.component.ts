import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { ClienteRequest } from '../../core/models';
import { ClienteService } from '../../core/services/cliente.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { CampoErrorComponent } from '../../shared/components/campo-error.component';
import { claseValidacion, marcarTodoComoTocado } from '../../shared/utils/validaciones';

/**
 * CU002 - Alta y edicion de clientes.
 *
 * RNF4 - Las validaciones son un espejo exacto de las de ClienteRequest en el
 * backend: mismo patron de DNI y telefono, mismas longitudes. Validar aqui
 * evita un viaje al servidor; validar alla evita que nadie salte el formulario.
 */
@Component({
  selector: 'app-cliente-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, CampoErrorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="d-flex align-items-center gap-3 mb-3">
      <a routerLink="/clientes" class="btn btn-sm btn-outline-secondary" aria-label="Volver">
        <i class="bi bi-arrow-left" aria-hidden="true"></i>
      </a>
      <div>
        <h1 class="h4 text-marca mb-1">{{ esEdicion() ? 'Editar cliente' : 'Nuevo cliente' }}</h1>
        <p class="text-muted small mb-0">Los campos marcados con * son obligatorios</p>
      </div>
    </div>

    <div class="card">
      <div class="card-body">
        <form [formGroup]="formulario" (ngSubmit)="guardar()" novalidate>
          <div class="row g-3">

            <div class="col-12 col-md-4">
              <label for="dni" class="form-label obligatorio">DNI</label>
              <input id="dni" type="text" inputmode="numeric" maxlength="8"
                     class="form-control" [class]="'form-control ' + clase('dni')"
                     formControlName="dni" placeholder="8 digitos">
              <app-campo-error [control]="formulario.controls.dni"
                               etiqueta="El DNI" [enviado]="enviado()" />
            </div>

            <div class="col-12 col-md-4">
              <label for="nombres" class="form-label obligatorio">Nombres</label>
              <input id="nombres" type="text" maxlength="100"
                     class="form-control" [class]="'form-control ' + clase('nombres')"
                     formControlName="nombres">
              <app-campo-error [control]="formulario.controls.nombres"
                               etiqueta="Los nombres" [enviado]="enviado()" />
            </div>

            <div class="col-12 col-md-4">
              <label for="apellidos" class="form-label obligatorio">Apellidos</label>
              <input id="apellidos" type="text" maxlength="100"
                     class="form-control" [class]="'form-control ' + clase('apellidos')"
                     formControlName="apellidos">
              <app-campo-error [control]="formulario.controls.apellidos"
                               etiqueta="Los apellidos" [enviado]="enviado()" />
            </div>

            <div class="col-12 col-md-4">
              <label for="telefono" class="form-label obligatorio">Telefono</label>
              <input id="telefono" type="tel" inputmode="numeric" maxlength="9"
                     class="form-control" [class]="'form-control ' + clase('telefono')"
                     formControlName="telefono" placeholder="9 digitos">
              <app-campo-error [control]="formulario.controls.telefono"
                               etiqueta="El telefono" [enviado]="enviado()" />
            </div>

            <div class="col-12 col-md-8">
              <label for="email" class="form-label">Correo electronico</label>
              <input id="email" type="email" maxlength="100"
                     class="form-control" [class]="'form-control ' + clase('email')"
                     formControlName="email" placeholder="opcional">
              <app-campo-error [control]="formulario.controls.email"
                               etiqueta="El correo" [enviado]="enviado()" />
            </div>

            <div class="col-12">
              <label for="direccion" class="form-label">Direccion</label>
              <input id="direccion" type="text" maxlength="150"
                     class="form-control" [class]="'form-control ' + clase('direccion')"
                     formControlName="direccion" placeholder="opcional">
              <app-campo-error [control]="formulario.controls.direccion"
                               etiqueta="La direccion" [enviado]="enviado()" />
            </div>
          </div>

          <hr class="my-4">

          <div class="d-flex flex-wrap gap-2 justify-content-end">
            <a routerLink="/clientes" class="btn btn-outline-secondary">Cancelar</a>
            <button type="submit" class="btn btn-marca" [disabled]="guardando()">
              @if (guardando()) {
                <span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
              } @else {
                <i class="bi bi-check-lg me-2" aria-hidden="true"></i>
              }
              {{ esEdicion() ? 'Guardar cambios' : 'Registrar cliente' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class ClienteFormComponent implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly clienteService = inject(ClienteService);
  private readonly notificacion = inject(NotificacionService);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);

  readonly guardando = signal(false);
  readonly enviado = signal(false);
  readonly esEdicion = signal(false);

  private idCliente: number | null = null;

  readonly formulario = this.fb.nonNullable.group({
    dni:       ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
    nombres:   ['', [Validators.required, Validators.maxLength(100)]],
    apellidos: ['', [Validators.required, Validators.maxLength(100)]],
    telefono:  ['', [Validators.required, Validators.pattern(/^\d{9}$/)]],
    email:     ['', [Validators.email, Validators.maxLength(100)]],
    direccion: ['', [Validators.maxLength(150)]]
  });

  ngOnInit(): void {
    const id = this.ruta.snapshot.paramMap.get('id');
    if (!id) {
      return;
    }
    this.idCliente = Number(id);
    this.esEdicion.set(true);

    this.clienteService.obtener(this.idCliente).subscribe(cliente => {
      this.formulario.patchValue({
        dni: cliente.dni,
        nombres: cliente.nombres,
        apellidos: cliente.apellidos,
        telefono: cliente.telefono ?? '',
        email: cliente.email ?? '',
        direccion: cliente.direccion ?? ''
      });
    });
  }

  guardar(): void {
    this.enviado.set(true);

    if (this.formulario.invalid) {
      marcarTodoComoTocado(this.formulario);
      this.notificacion.advertencia('Revise los datos', 'Hay campos con errores en el formulario.');
      return;
    }

    const dto = this.formulario.getRawValue() as ClienteRequest;
    this.guardando.set(true);

    const peticion = this.esEdicion() && this.idCliente !== null
      ? this.clienteService.actualizar(this.idCliente, dto)
      : this.clienteService.crear(dto);

    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.notificacion.exito(
          this.esEdicion() ? 'Cliente actualizado' : 'Cliente registrado',
          `${dto.apellidos}, ${dto.nombres}`
        );
        void this.router.navigate(['/clientes']);
      },
      error: () => this.guardando.set(false)   // el mensaje lo muestra el interceptor
    });
  }

  clase(campo: keyof typeof this.formulario.controls): string {
    return claseValidacion(this.formulario.controls[campo], this.enviado());
  }
}
