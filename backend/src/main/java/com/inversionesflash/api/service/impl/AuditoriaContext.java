package com.inversionesflash.api.service.impl;

import com.inversionesflash.api.security.SesionActual;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

/**
 * RF10 - Publica el id del usuario autenticado en la variable de sesion MySQL
 * @usuario_actual, que los triggers de auditoria leen al insertar en la bitacora.
 *
 * Debe invocarse al inicio de cada metodo @Transactional de escritura: la variable
 * es por conexion, y HikariCP reutiliza conexiones entre peticiones.
 */
@Component
@Slf4j
public class AuditoriaContext {

    @PersistenceContext
    private EntityManager em;

    /** Marca la conexion actual con el usuario en sesion. */
    public void marcarUsuarioActual() {
        SesionActual.idUsuario().ifPresentOrElse(this::marcar, () -> marcar(null));
    }

    public void marcar(Integer idUsuario) {
        try {
            em.createNativeQuery("SET @usuario_actual = :id")
              .setParameter("id", idUsuario)
              .executeUpdate();
        } catch (Exception ex) {
            // La auditoria no debe tumbar la operacion de negocio: se registra y continua.
            log.warn("No se pudo fijar @usuario_actual para la auditoria: {}", ex.getMessage());
        }
    }
}
