import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';
import { CampoErrorComponent } from '../../shared/components/campo-error.component';
import { claseValidacion, marcarTodoComoTocado } from '../../shared/utils/validaciones';

/**
 * CU001 - Pantalla de ingreso.
 *
 * El error de credenciales se muestra en la propia tarjeta y no con SweetAlert2:
 * el usuario ya esta mirando el formulario y un modal solo agrega un clic.
 * El errorInterceptor deja pasar el 401 de /auth/login justamente por esto.
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, CampoErrorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-vh-100 d-flex align-items-center justify-content-center p-3"
         style="background: linear-gradient(135deg, #154379 0%, #0e2f55 100%);">

      <div class="card shadow-lg border-0" style="max-width: 26rem; width: 100%;">
        <div class="card-body p-4 p-md-5">

          <div class="text-center mb-4">
            <i class="bi bi-cash-coin text-marca" style="font-size: 3rem;" aria-hidden="true"></i>
            <h1 class="h4 mt-2 mb-1 text-marca fw-bold">Inversiones Flash</h1>
            <p class="text-muted small mb-0">Sistema Integrado de Gestion Documentaria</p>
          </div>

          @if (errorCredenciales()) {
            <div class="alert alert-danger d-flex align-items-center gap-2 py-2" role="alert">
              <i class="bi bi-exclamation-triangle-fill" aria-hidden="true"></i>
              <span class="small">{{ errorCredenciales() }}</span>
            </div>
          }

          <form [formGroup]="formulario" (ngSubmit)="ingresar()" novalidate>

            <div class="mb-3">
              <label for="usuario" class="form-label obligatorio">Usuario</label>
              <div class="input-group">
                <span class="input-group-text"><i class="bi bi-person" aria-hidden="true"></i></span>
                <input id="usuario" type="text" class="form-control" formControlName="usuario"
                       [class]="'form-control ' + clase('usuario')"
                       autocomplete="username" autofocus>
              </div>
              <app-campo-error [control]="formulario.controls.usuario"
                               etiqueta="El usuario" [enviado]="enviado()" />
            </div>

            <div class="mb-4">
              <label for="password" class="form-label obligatorio">Contrasena</label>
              <div class="input-group">
                <span class="input-group-text"><i class="bi bi-lock" aria-hidden="true"></i></span>
                <input id="password" [type]="verPassword() ? 'text' : 'password'"
                       class="form-control" formControlName="password"
                       [class]="'form-control ' + clase('password')"
                       autocomplete="current-password">
                <button type="button" class="btn btn-outline-secondary"
                        (click)="verPassword.set(!verPassword())"
                        [attr.aria-label]="verPassword() ? 'Ocultar contrasena' : 'Mostrar contrasena'">
                  <i class="bi" [class.bi-eye]="!verPassword()" [class.bi-eye-slash]="verPassword()"
                     aria-hidden="true"></i>
                </button>
              </div>
              <app-campo-error [control]="formulario.controls.password"
                               etiqueta="La contrasena" [enviado]="enviado()" />
            </div>

            <button type="submit" class="btn btn-marca w-100 py-2" [disabled]="cargando()">
              @if (cargando()) {
                <span class="spinner-border spinner-border-sm me-2" aria-hidden="true"></span>
                Verificando...
              } @else {
                <i class="bi bi-box-arrow-in-right me-2" aria-hidden="true"></i>Ingresar
              }
            </button>
          </form>

          <p class="text-center text-muted small mt-4 mb-0">
            Acceso restringido al personal autorizado
          </p>
          <p class="text-center mt-2 mb-0">
            <a routerLink="/" class="text-decoration-none small text-marca">
              <i class="bi bi-arrow-left me-1" aria-hidden="true"></i>Volver a la pagina principal
            </a>
          </p>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent implements OnInit {

  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly ruta = inject(ActivatedRoute);

  readonly cargando = signal(false);
  readonly enviado = signal(false);
  readonly verPassword = signal(false);
  readonly errorCredenciales = signal<string | null>(null);

  private urlRetorno = '/inicio';

  readonly formulario = this.fb.nonNullable.group({
    usuario: ['', [Validators.required, Validators.maxLength(50)]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  ngOnInit(): void {
    // Si ya hay sesion activa, no tiene sentido mostrar el login.
    if (this.auth.autenticado()) {
      void this.router.navigate(['/inicio']);
      return;
    }
    this.urlRetorno = this.ruta.snapshot.queryParams['retorno'] ?? '/inicio';
  }

  ingresar(): void {
    this.enviado.set(true);
    this.errorCredenciales.set(null);

    if (this.formulario.invalid) {
      marcarTodoComoTocado(this.formulario);
      return;
    }

    this.cargando.set(true);
    this.auth.login(this.formulario.getRawValue()).subscribe({
      next: () => {
        this.cargando.set(false);
        void this.router.navigateByUrl(this.urlRetorno);
      },
      error: respuesta => {
        this.cargando.set(false);
        this.errorCredenciales.set(
          respuesta.status === 401
            ? 'Usuario o contrasena incorrectos.'
            : respuesta.status === 403
              ? 'Su usuario se encuentra inactivo. Contacte al administrador.'
              : 'No se pudo completar el ingreso. Intente nuevamente.'
        );
        this.formulario.controls.password.reset();
      }
    });
  }

  clase(campo: 'usuario' | 'password'): string {
    return claseValidacion(this.formulario.controls[campo], this.enviado());
  }
}
