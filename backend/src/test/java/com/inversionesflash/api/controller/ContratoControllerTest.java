package com.inversionesflash.api.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.inversionesflash.api.config.AppProperties;
import com.inversionesflash.api.config.JwtAuthFilter;
import com.inversionesflash.api.dto.request.ContratoRequest;
import com.inversionesflash.api.dto.response.ContratoResponse;
import com.inversionesflash.api.exception.NegocioException;
import com.inversionesflash.api.exception.NotFoundException;
import com.inversionesflash.api.security.JwtService;
import com.inversionesflash.api.service.ContratoService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyInt;
import static org.mockito.BDDMockito.given;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * CU004 - Pruebas de la capa web: contrato de la API, validaciones y reglas de rol.
 * Se usa @WebMvcTest para no depender de MySQL.
 */
@WebMvcTest(ContratoController.class)
@Import({com.inversionesflash.api.config.SecurityConfig.class,
         com.inversionesflash.api.config.RestAuthenticationEntryPoint.class,
         com.inversionesflash.api.config.RestAccessDeniedHandler.class,
         com.inversionesflash.api.exception.GlobalExceptionHandler.class,
         JwtAuthFilter.class,
         AppProperties.class})
class ContratoControllerTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    @MockBean private ContratoService contratoService;
    @MockBean private JwtService jwtService;

    private ContratoRequest requestValido() {
        ContratoRequest r = new ContratoRequest();
        r.setIdCliente(1);
        r.setIdGarantia(1);
        r.setIdSede(1);
        r.setMonto(new BigDecimal("1500.00"));
        r.setTasa(new BigDecimal("5.00"));
        r.setPlazoMeses(6);
        r.setFechaEmision(LocalDate.of(2026, 2, 10));
        return r;
    }

    @Test
    @DisplayName("POST /contratos devuelve 201 cuando el analista envia datos validos")
    @WithMockUser(roles = "ANALISTA")
    void generaContrato() throws Exception {
        given(contratoService.generar(any(ContratoRequest.class))).willReturn(
                ContratoResponse.builder()
                        .idContrato(1)
                        .numeroContrato("CT-2026-000001")
                        .monto(new BigDecimal("1500.00"))
                        .plazoMeses(6)
                        .estado("VIGENTE")
                        .build());

        mockMvc.perform(post("/contratos").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestValido())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.numeroContrato").value("CT-2026-000001"))
                .andExpect(jsonPath("$.estado").value("VIGENTE"));
    }

    @Test
    @DisplayName("POST /contratos devuelve 400 y el detalle por campo si el monto es negativo")
    @WithMockUser(roles = "ANALISTA")
    void rechazaMontoInvalido() throws Exception {
        ContratoRequest r = requestValido();
        r.setMonto(new BigDecimal("-100.00"));

        mockMvc.perform(post("/contratos").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(r)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.campos.monto").exists());
    }

    @Test
    @DisplayName("POST /contratos devuelve 403 si quien lo intenta es un cajero (RF8)")
    @WithMockUser(roles = "CAJERO")
    void cajeroNoPuedeEmitirContratos() throws Exception {
        mockMvc.perform(post("/contratos").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestValido())))
                .andExpect(status().isForbidden());
    }

    @Test
    @DisplayName("GET /contratos/{id}/cronograma es accesible para el cajero")
    @WithMockUser(roles = "CAJERO")
    void cajeroConsultaCronograma() throws Exception {
        given(contratoService.cronograma(anyInt())).willReturn(java.util.List.of());

        mockMvc.perform(get("/contratos/1/cronograma"))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("Un contrato inexistente responde 404 con el formato de error uniforme")
    @WithMockUser(roles = "ANALISTA")
    void contratoInexistente() throws Exception {
        given(contratoService.obtener(anyInt()))
                .willThrow(NotFoundException.de("Contrato", 99));

        mockMvc.perform(get("/contratos/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.mensaje").exists());
    }

    @Test
    @DisplayName("Una regla de negocio incumplida responde 400 con el mensaje del servicio")
    @WithMockUser(roles = "ANALISTA")
    void garantiaNoDisponible() throws Exception {
        given(contratoService.generar(any(ContratoRequest.class)))
                .willThrow(new NegocioException("La garantia ya respalda un contrato vigente."));

        mockMvc.perform(post("/contratos").with(csrf())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(requestValido())))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.mensaje").value("La garantia ya respalda un contrato vigente."));
    }
}
