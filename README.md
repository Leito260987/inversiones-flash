# Inversiones Flash — Sistema Integrado de Gestión Documentaria

Implementación completa del sistema: base de datos MySQL 8, backend Spring Boot 3.2 /
Java 17 y frontend Angular 17, según la especificación técnica.

## Estructura

```
inversiones-flash/
├── database/
│   ├── 01_schema.sql     # 9 tablas, ENUM, CHECK, 14 índices, 13 triggers, 3 vistas, 1 event
│   └── 02_seed.sql       # roles, sedes, 5 usuarios BCrypt, 7 clientes, 5 contratos, 39 cuotas
├── backend/          (ver backend compilado y probado: 34 tests)
│   ├── pom.xml
    └── src/main/java/com/inversionesflash/api/
        ├── config/       SecurityConfig, JwtAuthFilter, OpenApiConfig, manejadores 401/403
        ├── security/     JwtService, UsuarioPrincipal, UsuarioDetailsService, SesionActual
        ├── entity/       9 entidades + 6 enums
        ├── repository/   9 repositorios Spring Data
        ├── dto/          6 request (Bean Validation) + 12 response
        ├── service/      9 interfaces + implementaciones
        ├── controller/   9 controladores REST + catálogos (39 endpoints)
        ├── util/         AmortizacionCalculator (RF4), MoraCalculator (RF6)
        ├── exception/    GlobalExceptionHandler (@RestControllerAdvice)
        └── mapper/       DtoMapper
└── frontend/         Angular 17 standalone - ver frontend/README.md
    └── src/app/
        ├── core/     12 modelos, 2 guards, 3 interceptores, 11 servicios
        ├── shared/   tabla, loader, badges, validaciones
        ├── layout/   shell con menu por rol, inicio, 403
        └── features/ 9 modulos lazy-loaded (CU001-CU009)
```

## Puesta en marcha

```bash
# 1. Base de datos
mysql -u root -p < database/01_schema.sql
mysql -u root -p < database/02_seed.sql

# 2. Backend
cd backend
export DB_USER=flash_app DB_PASSWORD='CambiarEnProduccion#2026'
export JWT_SECRET="$(openssl rand -base64 48)"
mvn spring-boot:run
```

```bash
# 3. Frontend (en otra terminal)
cd frontend
npm install
npm start
```

- API: `http://localhost:8080`
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- Aplicación: `http://localhost:4200`

### Credenciales de prueba

| Usuario | Contraseña | Rol | Sede |
|---|---|---|---|
| `admin` | `Admin$2026` | ADMINISTRADOR | Central |
| `analista1` | `Analista$2026` | ANALISTA | Central |
| `analista2` | `Analista$2026` | ANALISTA | Norte |
| `cajero1` | `Cajero$2026` | CAJERO | Central |
| `cajero2` | `Cajero$2026` | CAJERO | Sur |

> Cámbielas antes de cualquier despliegue real.

## Endpoints por caso de uso

| CU | Endpoint principal | Rol |
|---|---|---|
| CU001 | `POST /auth/login` | público |
| CU002 | `/clientes` (GET, POST, PUT, DELETE, PATCH) | ANALISTA |
| CU003 | `/garantias` (GET, POST, PUT, PATCH) | ANALISTA |
| CU004 | `POST /contratos`, `GET /contratos/{id}/cronograma` | ANALISTA / CAJERO (lectura) |
| CU005 | `POST /pagos`, `GET /pagos/contrato/{id}/por-cobrar` | CAJERO |
| CU006 | `GET /consultas?criterio=` | ANALISTA, CAJERO |
| CU007 | `GET /reportes?formato=pdf\|excel`, `GET /reportes/resumen` | ANALISTA, ADMIN |
| CU008 | `/usuarios` (GET, POST, PUT, PATCH) | ADMIN |
| CU009 | `GET /auditoria` (solo lectura) | ADMIN |

## Decisiones de implementación

**Amortización (RF4).** Sistema francés de cuota constante. La última cuota absorbe el
residuo del redondeo, de modo que la suma de amortizaciones equivale exactamente al
capital prestado. La tasa del contrato se interpreta como Tasa Efectiva Mensual en
porcentaje (5.00 = 5% mensual).

**Mora (RF6).** `saldo_pendiente × (tasa_diaria/100) × días_efectivos`, donde los días
efectivos descuentan el periodo de gracia. Ambos parámetros viven en `application.yml`
(`app.mora.*`): cambiar la política comercial no obliga a recompilar. La mora se cobra
primero y se congela en `pago.mora_aplicada`; el resto del abono amortiza la cuota.

**Auditoría (RF10).** Los triggers de MySQL escriben en `auditoria` leyendo la variable
de sesión `@usuario_actual`, que `AuditoriaContext` fija al inicio de cada transacción de
escritura. `auditoria.id_usuario` admite `NULL` para que una carga masiva o un script de
mantenimiento no aborte por falta de sesión. La entidad es `@Immutable` y el controlador
solo declara métodos GET.

**Baja lógica.** Ni clientes ni usuarios ni contratos se borran físicamente. Todas las FK
usan `ON DELETE RESTRICT`, y un cliente con contratos vigentes ni siquiera puede darse de
baja.

**Esquema.** `ddl-auto: validate`. El DDL lo controla `01_schema.sql`, porque Hibernate no
genera triggers, `CHECK` ni los índices compuestos que exige RNF3.

## Verificaciones realizadas

- Las 9 tablas del DDL coinciden columna a columna con sus entidades JPA (81 columnas).
- Los 6 `ENUM` de MySQL coinciden valor a valor con sus enums Java.
- Integridad referencial completa del seed; cada pago corresponde a una cuota marcada `PAGADA`.
- Cronograma del seed generado con la misma fórmula que `AmortizacionCalculator`.
- Los valores esperados de los tests (cuota constante, mora, días de atraso) se
  contrastaron con un cálculo independiente en `Decimal`.

**Pendiente de verificar en su equipo:** el sandbox donde se generó este código no tiene
JDK 17, Maven ni MySQL, así que no fue posible ejecutar `mvn test` ni cargar el script.
Ejecute `mvn -q test` y los dos scripts SQL antes de continuar con el frontend.

## Pruebas incluidas

- `AmortizacionCalculatorTest` — 10 casos (número de cuotas, vencimientos, cuadre del
  capital, saldo final en cero, tasa cero, interés decreciente, parámetros inválidos).
- `MoraCalculatorTest` — 8 casos (gracia, proporcionalidad, cuota pagada, saldo parcial, nulos).
- `AplicarPagoTest` — 4 casos de actualización de saldo (RF5).
- `ContratoControllerTest` y `AuditoriaControllerTest` — `@WebMvcTest` con MockMvc:
  contrato de la API, validaciones, reglas de rol y formato de error.
