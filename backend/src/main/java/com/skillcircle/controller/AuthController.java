
package com.skillcircle.controller;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CookieValue;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.skillcircle.dto.AuthResponse;
import com.skillcircle.dto.LoginRequest;
import com.skillcircle.dto.RegisterRequest;
import com.skillcircle.service.AuthService;

import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    @Value("${app.jwt.refresh-expiration}")
    private long refreshExpiration;

    // Cookie settings for local and production environments
    @Value("${app.cookie.secure:false}")
    private boolean cookieSecure;

    @Value("${app.cookie.same-site:Lax}")
    private String cookieSameSite;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    // Create refresh token cookie
    private void addRefreshCookie(
            HttpServletResponse response, String refreshToken) {

        ResponseCookie cookie = ResponseCookie.from(
                "refreshToken", refreshToken)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite(cookieSameSite)
                .path("/api/v1/auth")
                .maxAge(refreshExpiration / 1000)
                .build();

        response.addHeader(
                HttpHeaders.SET_COOKIE, cookie.toString());
    }

    // Clear refresh token cookie
    private void clearRefreshCookie(HttpServletResponse response) {

        ResponseCookie cookie = ResponseCookie.from(
                "refreshToken", "")
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite(cookieSameSite)
                .path("/api/v1/auth")
                .maxAge(0)
                .build();

        response.addHeader(
                HttpHeaders.SET_COOKIE, cookie.toString());
    }

    // Student Registration
    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(
            @Valid @RequestBody RegisterRequest request,
            HttpServletResponse response) {

        AuthResponse authResponse = authService.register(request);

        String refreshToken =
                authService.generateRefreshToken(authResponse.getEmail());

        addRefreshCookie(response, refreshToken);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(authResponse);
    }

    // Student Login
    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response) {

        AuthResponse authResponse = authService.login(request);

        String refreshToken =
                authService.generateRefreshToken(authResponse.getEmail());

        addRefreshCookie(response, refreshToken);

        return ResponseEntity.ok(authResponse);
    }

    // Refresh access token
    @PostMapping("/refresh")
    public ResponseEntity<AuthResponse> refresh(
            @CookieValue(
                    name = "refreshToken",
                    required = false) String refreshToken,
            HttpServletResponse response) {

        AuthResponse authResponse =
                authService.refreshAccessToken(refreshToken);

        return ResponseEntity.ok(authResponse);
    }

    // Logout
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(
            HttpServletResponse response) {

        clearRefreshCookie(response);

        return ResponseEntity.noContent().build();
    }
}
