import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

import { AuthService } from '../../core/services/auth.service';

interface Modulo {
  titulo: string;
  descripcion: string;
  icono: string;
  color: string;
}

interface Ventaja {
  titulo: string;
  descripcion: string;
  icono: string;
}

/**
 * Pagina de bienvenida publica (previa al login).
 *
 * Es la portada de la marca: presenta el sistema, sus modulos y sus garantias
 * de seguridad antes de pedir credenciales. El CTA cambia segun exista o no una
 * sesion activa, para que un usuario ya autenticado entre directo al panel.
 */
@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="landing">

      <!-- ======================= NAV ======================= -->
      <nav class="navbar navbar-expand-lg landing-nav sticky-top">
        <div class="container">
          <a class="navbar-brand d-flex align-items-center gap-2 fw-bold" routerLink="/">
            <i class="bi bi-cash-coin fs-3" aria-hidden="true"></i>
            <span>Inversiones Flash</span>
          </a>
          <div class="d-flex align-items-center gap-3">
            <a href="#modulos" class="nav-enlace d-none d-md-inline">Modulos</a>
            <a href="#seguridad" class="nav-enlace d-none d-md-inline">Seguridad</a>
            <a [routerLink]="cta.ruta" class="btn btn-acento fw-semibold px-3">
              <i class="bi" [class]="cta.icono" aria-hidden="true"></i>
              {{ cta.texto }}
            </a>
          </div>
        </div>
      </nav>

      <!-- ======================= HERO ======================= -->
      <header class="hero">
        <div class="container">
          <div class="row align-items-center g-5 py-5">

            <div class="col-lg-6 text-center text-lg-start">
              <span class="badge-hero mb-3">
                <i class="bi bi-shield-lock-fill me-1" aria-hidden="true"></i>
                Gestion documentaria segura
              </span>
              <h1 class="display-4 fw-bold mb-3">
                Prestamos con garantia,
                <span class="text-acento">bajo control total</span>
              </h1>
              <p class="lead text-blanco-suave mb-4">
                Registre clientes, custodie garantias, emita contratos y cobre cuotas
                desde una sola plataforma. Con cronogramas automaticos, calculo de mora
                y auditoria completa de cada operacion.
              </p>
              <div class="d-flex flex-wrap gap-3 justify-content-center justify-content-lg-start">
                <a [routerLink]="cta.ruta" class="btn btn-acento btn-lg fw-semibold px-4">
                  <i class="bi" [class]="cta.icono" aria-hidden="true"></i>
                  {{ cta.texto }}
                </a>
                <a href="#modulos" class="btn btn-outline-claro btn-lg px-4">
                  Conocer mas
                </a>
              </div>
            </div>

            <div class="col-lg-6">
              <!-- ==== VISUAL DEL HERO ====
                   Usa la imagen real src/assets/landing/hero.png. -->
              <img src="assets/landing/hero.png"
                   alt="Panel del sistema Inversiones Flash"
                   class="hero-img img-fluid rounded-4 shadow-lg">
            </div>

          </div>
        </div>
        <div class="hero-onda" aria-hidden="true">
          <svg viewBox="0 0 1440 80" preserveAspectRatio="none">
            <path d="M0,40 C360,90 1080,-10 1440,40 L1440,80 L0,80 Z" fill="#f4f6f9"></path>
          </svg>
        </div>
      </header>

      <!-- ======================= MODULOS ======================= -->
      <section id="modulos" class="py-5">
        <div class="container py-4">
          <div class="text-center mb-5">
            <h2 class="h1 fw-bold text-marca">Todo el ciclo del prestamo</h2>
            <p class="text-muted lead mb-0">Nueve modulos integrados, un mismo flujo de trabajo.</p>
          </div>

          <div class="row g-4">
            @for (m of modulos; track m.titulo) {
              <div class="col-12 col-sm-6 col-lg-4">
                <div class="card modulo-card h-100">
                  <div class="card-body p-4">
                    <span class="modulo-icono mb-3" [style.background-color]="m.color + '1a'">
                      <i class="bi {{ m.icono }}" [style.color]="m.color" aria-hidden="true"></i>
                    </span>
                    <h3 class="h5 fw-semibold text-dark mb-2">{{ m.titulo }}</h3>
                    <p class="text-muted small mb-0">{{ m.descripcion }}</p>
                  </div>
                </div>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- ======================= SEGURIDAD ======================= -->
      <section id="seguridad" class="seguridad py-5">
        <div class="container py-4">
          <div class="row g-4">
            @for (v of ventajas; track v.titulo) {
              <div class="col-12 col-md-6 col-lg-3">
                <div class="ventaja text-center text-md-start">
                  <i class="bi {{ v.icono }} ventaja-icono" aria-hidden="true"></i>
                  <h3 class="h6 fw-bold mt-3 mb-2">{{ v.titulo }}</h3>
                  <p class="small text-blanco-suave mb-0">{{ v.descripcion }}</p>
                </div>
              </div>
            }
          </div>
        </div>
      </section>

      <!-- ======================= CTA FINAL ======================= -->
      <section class="py-5">
        <div class="container py-4">
          <div class="cta-final text-center p-5 rounded-4">
            <h2 class="h1 fw-bold text-marca mb-3">Acceda a su cuenta</h2>
            <p class="lead text-muted mb-4">
              El ingreso esta restringido al personal autorizado de Inversiones Flash.
            </p>
            <a [routerLink]="cta.ruta" class="btn btn-marca btn-lg px-5 py-2 fw-semibold">
              <i class="bi" [class]="cta.icono" aria-hidden="true"></i>
              {{ cta.texto }}
            </a>
          </div>
        </div>
      </section>

      <!-- ======================= FOOTER ======================= -->
      <footer class="landing-footer py-4">
        <div class="container d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
          <span class="d-flex align-items-center gap-2 fw-semibold">
            <i class="bi bi-cash-coin" aria-hidden="true"></i> Inversiones Flash
          </span>
          <span class="small text-blanco-suave">
            &copy; {{ anio }} Inversiones Flash &middot; Sistema Integrado de Gestion Documentaria
          </span>
        </div>
      </footer>

    </div>
  `,
  styles: [`
    .landing {
      --if-primario: #154379;
      --if-primario-oscuro: #0e2f55;
      --if-acento: #f0a500;
      overflow-x: hidden;
    }
    .text-acento { color: var(--if-acento) !important; }
    .text-marca  { color: var(--if-primario) !important; }
    .text-blanco-suave { color: rgba(255, 255, 255, .8) !important; }

    /* ---------- Navbar ---------- */
    .landing-nav {
      background: var(--if-primario-oscuro);
      padding-top: .85rem; padding-bottom: .85rem;
    }
    .landing-nav .navbar-brand { color: #fff; }
    .landing-nav .navbar-brand i { color: var(--if-acento); }
    .nav-enlace {
      color: rgba(255, 255, 255, .85); text-decoration: none; font-weight: 500;
      transition: color .15s ease;
    }
    .nav-enlace:hover { color: var(--if-acento); }

    /* ---------- Botones ---------- */
    .btn-acento {
      background: var(--if-acento); border: 1px solid var(--if-acento); color: #1c1300;
    }
    .btn-acento:hover { background: #d99400; border-color: #d99400; color: #1c1300; }
    .btn-outline-claro { border: 1px solid rgba(255,255,255,.6); color: #fff; }
    .btn-outline-claro:hover { background: rgba(255,255,255,.12); color: #fff; }
    .btn-acento i, .btn-marca i, .btn-outline-claro i { margin-right: .4rem; }
    .btn-marca { background: var(--if-primario); border-color: var(--if-primario); color: #fff; }
    .btn-marca:hover { background: var(--if-primario-oscuro); border-color: var(--if-primario-oscuro); color: #fff; }

    /* ---------- Hero ---------- */
    .hero {
      position: relative;
      background: linear-gradient(135deg, #154379 0%, #0e2f55 100%);
      color: #fff;
      padding-bottom: 3.5rem;
    }
    .hero h1 { line-height: 1.15; }
    .badge-hero {
      display: inline-block;
      background: rgba(240, 165, 0, .15);
      color: var(--if-acento);
      border: 1px solid rgba(240, 165, 0, .4);
      border-radius: 2rem;
      padding: .4rem 1rem;
      font-size: .85rem;
      font-weight: 600;
    }
    .hero-onda { position: absolute; left: 0; right: 0; bottom: -1px; line-height: 0; }
    .hero-onda svg { width: 100%; height: 60px; display: block; }

    .hero-img { width: 100%; height: auto; }

    /* ---------- Modulos ---------- */
    .modulo-card { transition: transform .18s ease, box-shadow .18s ease; }
    .modulo-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 28px rgba(16, 24, 40, .12);
    }
    .modulo-icono {
      width: 3.25rem; height: 3.25rem;
      display: inline-flex; align-items: center; justify-content: center;
      border-radius: .75rem; font-size: 1.5rem;
    }

    /* ---------- Seguridad ---------- */
    .seguridad { background: linear-gradient(135deg, #0e2f55 0%, #154379 100%); color: #fff; }
    .ventaja-icono { font-size: 2.25rem; color: var(--if-acento); }

    /* ---------- CTA final ---------- */
    .cta-final { background: #fff; border: 1px solid var(--if-borde, #dfe3ea); box-shadow: 0 8px 30px rgba(16,24,40,.06); }

    /* ---------- Footer ---------- */
    .landing-footer { background: var(--if-primario-oscuro); color: #fff; }
    .landing-footer i { color: var(--if-acento); }

    @media (max-width: 991.98px) {
      .hero-img { margin-top: 1rem; }
    }
  `]
})
export class LandingComponent {

  private readonly auth = inject(AuthService);

  readonly anio = new Date().getFullYear();

  /** Si ya hay sesion, el CTA lleva al panel; si no, al login. */
  readonly cta = this.auth.autenticado()
    ? { ruta: '/inicio', texto: 'Ir al panel', icono: 'bi-speedometer2' }
    : { ruta: '/login',  texto: 'Ingresar',    icono: 'bi-box-arrow-in-right' };

  readonly modulos: Modulo[] = [
    { titulo: 'Clientes',   descripcion: 'Registro y actualizacion de clientes con historial completo.',     icono: 'bi-people',            color: '#154379' },
    { titulo: 'Garantias',  descripcion: 'Custodia de joyas, artefactos y vehiculos recibidos en prenda.',   icono: 'bi-safe',              color: '#0d9488' },
    { titulo: 'Contratos',  descripcion: 'Emision de prestamos con cronograma frances automatico.',          icono: 'bi-file-earmark-text', color: '#7c3aed' },
    { titulo: 'Pagos y mora',descripcion: 'Cobro de cuotas con calculo de mora y recibos al instante.',      icono: 'bi-cash-stack',        color: '#f0a500' },
    { titulo: 'Reportes',   descripcion: 'Recaudacion y morosidad por sede en PDF o Excel.',                 icono: 'bi-bar-chart',         color: '#059669' },
    { titulo: 'Auditoria',  descripcion: 'Bitacora inalterable de cada operacion del sistema.',              icono: 'bi-clipboard-check',   color: '#475569' }
  ];

  readonly ventajas: Ventaja[] = [
    { titulo: 'Acceso por rol',    descripcion: 'Administrador, analista y cajero ven solo lo que les corresponde.', icono: 'bi-person-badge' },
    { titulo: 'Auditoria total',   descripcion: 'Cada alta, cambio y cobro queda registrado con su responsable.',    icono: 'bi-shield-check' },
    { titulo: 'Multi-sede',        descripcion: 'Opere Sede Central, Norte y Sur desde una misma plataforma.',       icono: 'bi-building' },
    { titulo: 'Calculo exacto',    descripcion: 'Amortizacion y mora calculadas con precision decimal.',             icono: 'bi-calculator' }
  ];
}
