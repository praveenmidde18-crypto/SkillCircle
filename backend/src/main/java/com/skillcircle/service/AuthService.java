
package com.skillcircle.service;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import com.skillcircle.dto.AuthResponse;
import com.skillcircle.dto.LoginRequest;
import com.skillcircle.dto.RegisterRequest;
import com.skillcircle.entity.User;
import com.skillcircle.repository.UserRepository;
import com.skillcircle.security.JwtService;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    // Student Registration
    public AuthResponse register(RegisterRequest request) {

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole("STUDENT");

        User savedUser = userRepository.save(user);

        String token = jwtService.generateToken(savedUser.getEmail());

        return createAuthResponse(savedUser, token);
    }

    // Student Login
    public AuthResponse login(LoginRequest request) {

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() ->
                        new RuntimeException("Invalid email or password"));

        if (!passwordEncoder.matches(
                request.getPassword(), user.getPassword())) {
            throw new RuntimeException("Invalid email or password");
        }

        String token = jwtService.generateToken(user.getEmail());

        return createAuthResponse(user, token);
    }

    // Generate refresh token
    public String generateRefreshToken(String email) {

        return jwtService.generateRefreshToken(email);
    }

    // Refresh access token
    public AuthResponse refreshAccessToken(String refreshToken) {

        if (refreshToken == null || refreshToken.isBlank()) {
            throw new RuntimeException("Refresh token is missing.");
        }

        String email;

        try {
            email = jwtService.extractEmail(refreshToken);

            if (!jwtService.isRefreshTokenValid(refreshToken, email)) {
                throw new RuntimeException("Invalid or expired refresh token.");
            }

        } catch (io.jsonwebtoken.JwtException |
                 IllegalArgumentException ex) {
            throw new RuntimeException("Invalid or expired refresh token.");
        }

        User user = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User account not found."));

        String newAccessToken = jwtService.generateToken(user.getEmail());

        return createAuthResponse(user, newAccessToken);
    }

    // Create authentication response
    private AuthResponse createAuthResponse(
            User user, String accessToken) {

        return new AuthResponse(
                accessToken,
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getRole()
        );
    }
}
