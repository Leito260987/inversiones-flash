@echo off
REM =====================================================================
REM  Inversiones Flash - Verificacion de base de datos y backend
REM
REM  Ubicacion: este archivo debe estar en la carpeta inversiones-flash,
REM             al mismo nivel que las carpetas backend\ y database\
REM
REM  Uso:       doble clic, o desde CMD:  verificar.bat
REM
REM  Resultado: verificacion.log con la salida completa de los 3 pasos
REM =====================================================================

setlocal enabledelayedexpansion
cd /d "%~dp0"

set "LOG=%~dp0verificacion.log"
set "FALLOS=0"
if exist "%LOG%" del "%LOG%" >nul 2>&1

echo.
echo ==========================================================
echo   VERIFICACION - Inversiones Flash
echo ==========================================================
echo.

REM =====================================================================
REM  PASO 0 - Estructura y herramientas
REM =====================================================================
echo [0/4] Comprobando estructura y herramientas...
echo ===== ENTORNO ===== >> "%LOG%"

if not exist "database\01_schema.sql" goto :sinEstructura
if not exist "database\02_seed.sql"   goto :sinEstructura
if not exist "backend\pom.xml"        goto :sinEstructura
goto :estructuraOk

:sinEstructura
echo       ERROR: no encuentro las carpetas del proyecto.
echo       Copie verificar.bat DENTRO de la carpeta inversiones-flash,
echo       junto a backend\ y database\.
goto :final

:estructuraOk

REM --- Java ---
where java >nul 2>&1
if errorlevel 1 (
    echo       ERROR: 'java' no esta en el PATH.
    echo       Instale el JDK 17 y agregue su carpeta bin al PATH.
    goto :final
)

REM --- Maven ---
where mvn >nul 2>&1
if errorlevel 1 (
    echo       ERROR: 'mvn' no esta en el PATH.
    echo       Agregue la carpeta bin de Maven al PATH.
    goto :final
)

REM --- MySQL: primero el PATH, luego las rutas de instalacion habituales ---
set "MYSQL="
where mysql >nul 2>&1 && set "MYSQL=mysql"

if not defined MYSQL (
    for %%V in ("MySQL Server 8.0" "MySQL Server 8.4" "MySQL Server 9.0") do (
        if not defined MYSQL (
            if exist "%ProgramFiles%\MySQL\%%~V\bin\mysql.exe" (
                set "MYSQL=%ProgramFiles%\MySQL\%%~V\bin\mysql.exe"
            )
        )
    )
)

if not defined MYSQL (
    echo       ERROR: no encuentro mysql.exe.
    echo       Agregue al PATH la carpeta bin de MySQL, por ejemplo:
    echo       C:\Program Files\MySQL\MySQL Server 8.0\bin
    goto :final
)

java -version        >> "%LOG%" 2>&1
mvn -version         >> "%LOG%" 2>&1
"%MYSQL%" --version  >> "%LOG%" 2>&1
echo       OK
echo.

REM =====================================================================
REM  Contrasena de MySQL
REM  Se pide una sola vez con la entrada oculta y se pasa por la variable
REM  MYSQL_PWD, que solo vive dentro de este script: el 'endlocal' final
REM  la elimina. Asi no queda escrita en el archivo ni en el historial.
REM =====================================================================
echo Ingrese la contrasena de MySQL (usuario root). No se mostrara en pantalla.
for /f "usebackq delims=" %%P in (`powershell -NoProfile -Command ^
    "$s = Read-Host -Prompt 'Contrasena' -AsSecureString; [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($s))"`) do set "MYSQL_PWD=%%P"
echo.

REM --- Probar la conexion antes de cargar nada ---
echo [1/4] Probando conexion con MySQL...
echo. >> "%LOG%"
echo ===== CONEXION ===== >> "%LOG%"
"%MYSQL%" -u root -e "SELECT VERSION();" >> "%LOG%" 2>&1
if errorlevel 1 (
    echo       ERROR: no se pudo conectar. Contrasena incorrecta o servicio detenido.
    echo       Verifique que el servicio MySQL80 este en ejecucion.
    goto :final
)
echo       OK
echo.

REM =====================================================================
REM  PASO 2 - Esquema
REM =====================================================================
echo [2/4] Cargando database\01_schema.sql ...
echo. >> "%LOG%"
echo ===== 01_schema.sql ===== >> "%LOG%"
"%MYSQL%" -u root --default-character-set=utf8mb4 < "database\01_schema.sql" >> "%LOG%" 2>&1
if errorlevel 1 (
    echo       FALLO - vea el detalle en verificacion.log
    set /a FALLOS+=1
    goto :final
)
echo       OK - base de datos, triggers, vistas e indices creados
echo.

REM =====================================================================
REM  PASO 3 - Datos semilla
REM =====================================================================
echo [3/4] Cargando database\02_seed.sql ...
echo. >> "%LOG%"
echo ===== 02_seed.sql ===== >> "%LOG%"
"%MYSQL%" -u root --default-character-set=utf8mb4 < "database\02_seed.sql" >> "%LOG%" 2>&1
if errorlevel 1 (
    echo       FALLO - vea el detalle en verificacion.log
    set /a FALLOS+=1
    goto :final
)
echo       OK - conteo de filas por tabla:
"%MYSQL%" -u root -N -B -e "SELECT CONCAT('        ', tabla, ': ', filas) FROM (SELECT 'clientes' AS tabla, COUNT(*) AS filas FROM inversiones_flash.cliente UNION ALL SELECT 'garantias', COUNT(*) FROM inversiones_flash.garantia UNION ALL SELECT 'contratos', COUNT(*) FROM inversiones_flash.contrato UNION ALL SELECT 'cuotas', COUNT(*) FROM inversiones_flash.cronograma_pago UNION ALL SELECT 'pagos', COUNT(*) FROM inversiones_flash.pago UNION ALL SELECT 'auditoria', COUNT(*) FROM inversiones_flash.auditoria) t;" 2>>"%LOG%"
echo.

REM =====================================================================
REM  PASO 4 - Pruebas del backend
REM =====================================================================
echo [4/4] Ejecutando las pruebas del backend...
echo       (la primera vez Maven descarga dependencias: puede tardar varios minutos)
echo. >> "%LOG%"
echo ===== MVN TEST ===== >> "%LOG%"

pushd backend
call mvn test >> "%LOG%" 2>&1
set "RESULTADO=%errorlevel%"
popd

echo.
findstr /C:"Tests run:" "%LOG%"
echo.

if "%RESULTADO%"=="0" (
    echo       OK - todas las pruebas pasaron
) else (
    echo       FALLO - Maven termino con codigo %RESULTADO%
    echo.
    echo       Primeros errores encontrados:
    findstr /C:"ERROR" /C:"FAILURE" "%LOG%" | more +0
    set /a FALLOS+=1
)

REM =====================================================================
:final
echo.
echo ==========================================================
if "%FALLOS%"=="0" (
    echo   RESULTADO: sin errores
) else (
    echo   RESULTADO: %FALLOS% paso^(s^) con errores
)
echo   Salida completa: verificacion.log
echo ==========================================================
echo.
pause
endlocal
