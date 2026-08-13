package com.inversionesflash.api.controller;

import com.inversionesflash.api.config.AppProperties;
import com.inversionesflash.api.config.JwtAuthFilter;
import com.inversionesflash.api.dto.response.AuditoriaResponse;
import com.inversionesflash.api.dto.response.PageResponse;
import com.inversionesflash.api.security.JwtService;
import com.inversionesflash.api.service.AuditoriaService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.*;
import static org.mockito.BDDMockito.given;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** CU009 - RF10: la bitacora debe ser consultable solo por el administrador e inmodificable. */
@WebMvcTest(AuditoriaController.class)
@Import({com.inversionesflash.api.config.SecurityConfig.class,
         com.inversionesflash.api.config.RestAuthenticationEntryPoint.class,
         com.inversionesflash.api.config.RestAccessDeniedHandler.class,
         com.inversionesflash.api.exception.GlobalExceptionHandler.class,
         JwtAuthFilter.class,
         AppProperties.class})
class AuditoriaControllerTest {

    @Autowired private MockMvc mockMvc;

    @MockBean private AuditoriaService auditoriaService;
    @MockBean private JwtService jwtService;

    @Test
    @DisplayName("El administrador puede consultar la bitacora")
    @WithMockUser(roles = "ADMINISTRADOR")
    void adminConsulta() throws Exception {
        given(auditoriaService.consultar(any(), any(), any(), any(), any()))
                .willReturn(PageResponse.<AuditoriaResponse>builder()
                        .contenido(List.of()).pagina(0).tamanio(20)
                        .totalElementos(0).totalPaginas(0).ultima(true).build());

        mockMvc.perform(get("/auditoria")).andExpect(status().isOk());
    }

    @Test
    @DisplayName("El analista no tiene acceso a la bitacora")
    @WithMockUser(roles = "ANALISTA")
    void analistaSinAcceso() throws Exception {
        mockMvc.perform(get("/auditoria")).andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("No existe forma de escribir en la bitacora: POST y DELETE responden 405")
    @WithMockUser(roles = "ADMINISTRADOR")
    void bitacoraInmodificable() throws Exception {
        mockMvc.perform(post("/auditoria").with(csrf()))
                .andExpect(status().isMethodNotAllowed());
        mockMvc.perform(delete("/auditoria").with(csrf()))
                .andExpect(status().isMethodNotAllowed());
    }
}
