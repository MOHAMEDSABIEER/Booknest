package com.example.demo.service;

import com.example.demo.dto.AuthRequestDto;
import com.example.demo.dto.AuthResponseDto;
import com.example.demo.dto.RegisterDto;
import com.example.demo.entity.LibraryAccount;
import com.example.demo.exception.BusinessValidationException;
import com.example.demo.exception.ResourceNotFoundException;
import com.example.demo.repository.LibraryAccountRepository;
import com.example.demo.util.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final LibraryAccountRepository libraryAccountRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    public AuthService(LibraryAccountRepository libraryAccountRepository,
                        PasswordEncoder passwordEncoder,
                        JwtService jwtService,
                        AuthenticationManager authenticationManager) {
        this.libraryAccountRepository = libraryAccountRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.authenticationManager = authenticationManager;
    }

    @Transactional
    public AuthResponseDto register(RegisterDto dto) {
        if (libraryAccountRepository.existsByEmail(dto.getEmail())) {
            throw new BusinessValidationException("An account already exists for this email address.");
        }

        LibraryAccount.Role role;
        try {
            role = LibraryAccount.Role.valueOf(dto.getRole());
        } catch (Exception ex) {
            throw new BusinessValidationException("Target role must be one of LIBRARY_PATRON, LIBRARIAN_STAFF, or CHIEF_LIBRARIAN.");
        }

        LibraryAccount account = new LibraryAccount();
        account.setFullName(dto.getFullName());
        account.setEmail(dto.getEmail());
        account.setPasswordHash(passwordEncoder.encode(dto.getPassword()));
        account.setRole(role);
        account.setActive(true);

        LibraryAccount saved = libraryAccountRepository.save(account);

        String token = jwtService.generateToken(User.builder()
                .username(saved.getEmail())
                .password(saved.getPasswordHash())
                .authorities("ROLE_" + saved.getRole().name())
                .build());

        return new AuthResponseDto(token, saved.getId(), saved.getEmail(), saved.getFullName(), saved.getRole().name());
    }

    public AuthResponseDto login(AuthRequestDto dto) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(dto.getEmail(), dto.getPassword()));

        LibraryAccount account = libraryAccountRepository.findByEmail(dto.getEmail())
                .orElseThrow(() -> new ResourceNotFoundException("Target resource identifier not found in the library."));

        String token = jwtService.generateToken(User.builder()
                .username(account.getEmail())
                .password(account.getPasswordHash())
                .authorities("ROLE_" + account.getRole().name())
                .build());

        return new AuthResponseDto(token, account.getId(), account.getEmail(), account.getFullName(), account.getRole().name());
    }
}
