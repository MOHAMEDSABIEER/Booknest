package com.example.demo.config;

import com.example.demo.entity.LibraryAccount;
import com.example.demo.repository.LibraryAccountRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final LibraryAccountRepository libraryAccountRepository;

    public CustomUserDetailsService(LibraryAccountRepository libraryAccountRepository) {
        this.libraryAccountRepository = libraryAccountRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        LibraryAccount account = libraryAccountRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Account not found for email: " + email));

        return User.builder()
                .username(account.getEmail())
                .password(account.getPasswordHash())
                .authorities(new SimpleGrantedAuthority("ROLE_" + account.getRole().name()))
                .disabled(!account.isActive())
                .build();
    }
}
