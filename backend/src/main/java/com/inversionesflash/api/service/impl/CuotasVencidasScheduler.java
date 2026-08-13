package com.inversionesflash.api.service.impl;

import com.inversionesflash.api.repository.CronogramaPagoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;

/**
 * RF6 - Cada madrugada marca como VENCIDAS las cuotas cuyo plazo expiro.
 * Duplica intencionalmente el EVENT de MySQL: si el event_scheduler del motor
 * esta apagado, la aplicacion mantiene los estados al dia igualmente.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class CuotasVencidasScheduler {

    private final CronogramaPagoRepository cronogramaRepository;
    private final AuditoriaContext auditoria;

    @Scheduled(cron = "0 5 0 * * *", zone = "America/Lima")
    @Transactional
    public void marcarVencidas() {
        auditoria.marcar(null);   // operacion del sistema, sin usuario asociado
        int afectadas = cronogramaRepository.marcarVencidas(LocalDate.now());
        if (afectadas > 0) {
            log.info("Proceso diario: {} cuotas pasaron a estado VENCIDA", afectadas);
        }
    }
}
