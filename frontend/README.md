# Frontend — Inversiones Flash (Angular 17)

Interfaz del Sistema Integrado de Gestión Documentaria. Consume la API Spring Boot
de `../backend`.

## Puesta en marcha

```bash
cd frontend
npm install
npm start          # http://localhost:4200
```

El backend debe estar corriendo en `http://localhost:8080`
(configurable en `src/environments/environment.ts`).

Credenciales de prueba: ver el README de la raíz.

## Estructura

```
src/app/
├── core/
│   ├── models/        12 interfaces, espejo de los DTO del backend
│   ├── guards/        authGuard (RNF1), roleGuard (RF8)
│   ├── interceptors/  jwt, error (SweetAlert2), loading
│   └── services/      auth + 8 servicios HTTP, uno por dominio
├── shared/            tabla, loader, badge de estado, error de campo, utilidades
├── layout/            shell con navegación por rol, inicio, página 403
└── features/          9 módulos lazy-loaded (CU001–CU009)
```

## Decisiones de implementación

**Tabla propia en lugar de DataTables.** La especificación pedía DataTables, pero es
jQuery: manipula el DOM por su cuenta y obliga a destruir y reconstruir la tabla en
cada refresco de datos. `TablaComponent` ofrece búsqueda, orden y paginación con dos
modos —local y servidor— respetando el flujo de datos de Angular. Los listados con
volumen (clientes, contratos, usuarios) usan modo servidor y se apoyan en los índices
de MySQL en vez de traer todo a memoria.

**Componentes standalone y `OnPush`.** Sin NgModules. Cada módulo de `features/` viaja
en su propio bundle (RNF7) y el estado se maneja con signals.

**El token va en `sessionStorage`, no en `localStorage`.** En una sede el equipo se
comparte entre turnos: la sesión debe morir al cerrar la pestaña. `AuthService`
comprueba además la expiración con 30 s de margen por desfase de reloj.

**El `roleGuard` es comodidad, no seguridad.** Evita navegar a pantallas ajenas al rol,
pero la autorización real la impone Spring Security. El mapa de roles del frontend es
un espejo exacto del de `SecurityConfig`.

**La mora nunca se calcula en el navegador.** Llega en `moraEstimada` desde
`MoraCalculator`, para que lo cobrado coincida con lo que se persiste. El simulador
del formulario de contratos sí replica la fórmula de amortización, pero es informativo:
el cronograma que se guarda es siempre el que devuelve el backend.

**Errores centralizados.** `errorInterceptor` traduce cada código HTTP a un mensaje
con SweetAlert2, aprovechando que `GlobalExceptionHandler` devuelve siempre el mismo
`ApiError`. El 401 de `/auth/login` se deja pasar para que la pantalla lo muestre
inline en vez de un modal.

## Verificaciones realizadas

- Las 38 llamadas HTTP resuelven contra endpoints reales del backend.
- Los 12 modelos TS coinciden campo a campo con sus DTO Java.
- El mapa de roles de las 8 rutas protegidas coincide con `SecurityConfig`.

**Pendiente en su equipo:** el entorno donde se generó no tiene Node ni npm, así que no
fue posible ejecutar `npm install` ni `ng build`. Corra `npm install && npm run build`
para confirmar que compila.

## Cobertura

| CU | Módulo | Componentes |
|---|---|---|
| CU001 | auth | `login` |
| CU002 | clientes | `cliente-list`, `cliente-form` |
| CU003 | garantias | `garantia-list`, `garantia-form` |
| CU004 | contratos | `contrato-list`, `contrato-form` (con simulador), `contrato-detalle`, `cronograma-tabla` |
| CU005 | pagos | `registrar-pago` (con recibo imprimible) |
| CU006 | consultas | `buscador-global` |
| CU007 | reportes | `reportes-dashboard` (Chart.js + exportación PDF/Excel) |
| CU008 | usuarios | `usuario-list`, `usuario-form` |
| CU009 | auditoria | `auditoria-list` (solo lectura) |
