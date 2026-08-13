package com.inversionesflash.api.service;

import com.inversionesflash.api.dto.request.LoginRequest;
import com.inversionesflash.api.dto.response.LoginResponse;

/** CU001 */
public interface AuthService {
    LoginResponse login(LoginRequest request);
}
