package br.com.fatec.api.controller;

import br.com.fatec.api.dto.LoginRequestDTO;
import br.com.fatec.api.dto.LoginResponseDTO;
import br.com.fatec.api.model.Usuario;
import br.com.fatec.api.repository.UsuarioRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@Tag(name = "Autenticação", description = "Endpoints de login do sistema")
public class AuthController {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @PostMapping("/login")
    @Operation(summary = "Valida as credenciais (email/senha) contra o banco")
    public ResponseEntity<?> login(@RequestBody @Valid LoginRequestDTO dto) {
        Optional<Usuario> optUsuario = usuarioRepository.findByEmail(dto.email());

        if (optUsuario.isEmpty()
                || !passwordEncoder.matches(dto.senha(), optUsuario.get().getSenha())) {
            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Usuário ou senha inválidos"));
        }

        return ResponseEntity.ok(LoginResponseDTO.fromEntity(optUsuario.get()));
    }
}
