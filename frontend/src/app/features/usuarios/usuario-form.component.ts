import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { RolCatalogo, SedeCatalogo, UsuarioRequest } from '../../core/models';
import { CatalogoService } from '../../core/services/catalogo.service';
import { NotificacionService } from '../../core/services/notificacion.service';
import { UsuarioService } from '../../core/services/usuario.service';
import { CampoErrorComponent } from '../../shared/components/campo-error.component';
import { claseValidacion, marcarTodoComoTocado } from '../../shared/utils/validaciones';

/**
 * CU008 - Alta y edicion de usuarios.
 *
 * En edicion la contrasena es opcional: si se deja vacia, el backend conserva
 * el hash actual. Nunca se muestra ni se recupera la contrasena existente,
 * porque en la base solo vive su hash BCrypt (RNF8).
 */
@Component({
  selector: 'app-usuario-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, CampoErrorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="d-flex align-items-center gap-3 mb-3">
      <a routerLink="/usuarios" class="btn btn-sm btn-outline-secondary" aria-label="Volver">
        <i class="bi bi-arrow-left" aria-hidden="true"></i>
      </a>
      <div>
        <h1 class="h4 text-marca mb-1">{{ esEdicion() ? 'Editar usuario' : 'Nuevo usuario' }}</h1>
        <p class="text-muted small mb-0">El rol determina a que modulos podra ingresar</p>
      </div>
    </div>

    <div class="card">
      <div class="card-body">
        <form [formGroup]="formulario" (ngSubmit)="guardar()" novalidate>
          <div class="row g-3">

            <div class="col-12 col-md-6">
              <label for="usuario" class="form-label obligatorio">Nombre de usuario</label>
              <input id="usuario" type="text" maxlength="50" autocomplete="off"
                     class="form-control" [class]="'form-control ' + clase('usuario')"
                     formControlName="usuario">
              <div class="form-text">Entre 4 y 50 caracteres: letras, numeros, punto, guion o guion bajo.</div>
              <app-campo-error [control]="formulario.controls.usuario"
                               etiqueta="El usuario" [enviado]="enviado()" />
            </div>

            <div class="col-12 col-md-6">
              <label for="nombreCompleto" class="form-label obligatorio">Nombre completo</label>
              <input id="nombreCompleto" type="text" maxlength="150"
                     class="form-control" [class]="'form-control ' + clase('nombreCompleto')"
                     formControlName="nombreCompleto">
              <app-campo-error [control]="formulario.controls.nombreCompleto"
                               etiqueta="El nombre completo" [enviado]="enviado()" />
            </div>

            <div class="col-12 col-md-6">
              <label for="idRol" class="form-label obligatorio">Rol</label>
              <select id="idRol" class="form-select" [class]="'form-select ' + clase('idRol')"
                      formControlName="idRol">
                <option [ngValue]="0">Seleccione...</option>
                @for (rol of roles(); track rol.idRol) {
                  <option [ngValue]="rol.idRol">{{ rol.nombreRol }}</option>
                }
              </select>
              @if (descripcionRol(); as descripcion) {
                <div class="form-text">{{ descripcion }}</div>
              }
              <app-campo-error [control]="formulario.controls.idRol"
                               etiqueta="El rol" [enviado]="enviado()" />
            </div>

            <div class="col-12 col-md-6">
              <label for="idSede" class="form-label obligatorio">Sede</label>
              <select id="idSede" class="form-select" [class]="'form-select ' + clase('idSede')"
                      formControlName="idSede">
                <option [ngValue]="0">Seleccione...</option>
                @for (sede of sedes(); track sede.idSede) {
                  <option [ngValue]="sede.idSede">{{ sede.nombreSede }}</option>
                }
              </select>
              <app-campo-error [control]="formulario.controls.idSede"
                               etiqueta="La sede" [enviado]="enviado()" />
            </div>

            <div class="col-12 col-md-6">
              <label for="password" class="form-label" [class.obligatorio]="!esEdicion()">
                Contrasena
              </label>
              <div class="input-group">
                <input id="password" [type]="verPassword() ? 'text' : 'password'"
                       maxlength="100" autocomplete="new-password"
                       class="form-control" [class]="'form-control ' + clase('password')"
                       formControlName="password"
                       [placeholder]="esEdicion() ? 'Dejar vacio para conservar la actual' : ''">
                <button type="button" class="btn btn-outline-secondary"
                        (click)="verPassword.set(!verPassword())"
                        [attr.aria-label]="verPassword() ? 'Ocultar' : 'Mostrar'">
                  <i class="bi" [class.bi-eye]="!verPassword()" [class.bi-eye-slash]="verPassword()"
                     aria-hidden="true"></i>
                </button>
              </div>
              <div class="form-text">
                Minimo 8 caracteres. Se almacena cifrada con BCrypt; nadie puede recuperarla.
              </div>
              <app-campo-error [control]="formulario.controls.password"
                               etiqueta="La contrasena" [enviado]="enviado()" />
            </div>
          </div>

          <hr class="my-4">

          <div class="d-flex flex-wrap gap-2 justify-content-end">
            <a routerLink="/usuarios" class="btn btn-outline-secondary">Cancelar</a>
            <button type="submit" class="btn btn-marca" [disabled]="guardando()">
              @if (guardando()) {
                <span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
              } @else {
                <i class="bi bi-check-lg me-2" aria-hidden="true"></i>
              }
              {{ esEdicion() ? 'Guardar cambios' : 'Crear usuario' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class UsuarioFormComponent implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly usuarioService = inject(UsuarioService);
  private readonly catalogoService = inject(CatalogoService);
  private readonly notificacion = inject(NotificacionService);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);

  readonly guardando = signal(false);
  readonly enviado = signal(false);
  readonly esEdicion = signal(false);
  readonly verPassword = signal(false);
  readonly roles = signal<RolCatalogo[]>([]);
  readonly sedes = signal<SedeCatalogo[]>([]);

  private idUsuario: number | null = null;

  readonly formulario = this.fb.nonNullable.group({
    usuario:        ['', [Validators.required, Validators.pattern(/^[a-zA-Z0-9._-]{4,50}$/)]],
    password:       ['', [Validators.required, Validators.minLength(8), Validators.maxLength(100)]],
    nombreCompleto: ['', [Validators.required, Validators.maxLength(150)]],
    idRol:          [0, [Validators.required, Validators.min(1)]],
    idSede:         [0, [Validators.required, Validators.min(1)]]
  });

  ngOnInit(): void {
    this.catalogoService.roles().subscribe(roles => this.roles.set(roles));
    this.catalogoService.sedes().subscribe(sedes => this.sedes.set(sedes));

    const id = this.ruta.snapshot.paramMap.get('id');
    if (!id) {
      return;
    }
    this.idUsuario = Number(id);
    this.esEdicion.set(true);

    // En edicion la contrasena deja de ser obligatoria.
    const control = this.formulario.controls.password;
    control.setValidators([Validators.minLength(8), Validators.maxLength(100)]);
    control.updateValueAndValidity();

    this.usuarioService.obtener(this.idUsuario).subscribe(usuario => {
      this.formulario.patchValue({
        usuario: usuario.usuario,
        nombreCompleto: usuario.nombreCompleto,
        idRol: usuario.idRol,
        idSede: usuario.idSede
      });
    });
  }

  descripcionRol(): string {
    const id = Number(this.formulario.controls.idRol.value);
    return this.roles().find(r => r.idRol === id)?.descripcion ?? '';
  }

  guardar(): void {
    this.enviado.set(true);

    if (this.formulario.invalid) {
      marcarTodoComoTocado(this.formulario);
      return;
    }

    const valores = this.formulario.getRawValue();
    const dto: UsuarioRequest = {
      usuario: valores.usuario,
      nombreCompleto: valores.nombreCompleto,
      idRol: Number(valores.idRol),
      idSede: Number(valores.idSede)
    };
    // Solo se envia la contrasena si el administrador escribio una nueva.
    if (valores.password) {
      dto.password = valores.password;
    }

    this.guardando.set(true);
    const peticion = this.esEdicion() && this.idUsuario !== null
      ? this.usuarioService.actualizar(this.idUsuario, dto)
      : this.usuarioService.crear(dto);

    peticion.subscribe({
      next: () => {
        this.guardando.set(false);
        this.notificacion.exito(this.esEdicion() ? 'Usuario actualizado' : 'Usuario creado');
        void this.router.navigate(['/usuarios']);
      },
      error: () => this.guardando.set(false)
    });
  }

  clase(campo: keyof typeof this.formulario.controls): string {
    return claseValidacion(this.formulario.controls[campo], this.enviado());
  }
}
