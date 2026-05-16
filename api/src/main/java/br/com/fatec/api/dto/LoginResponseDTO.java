package br.com.fatec.api.dto;

import br.com.fatec.api.model.Role;
import br.com.fatec.api.model.Usuario;

public record LoginResponseDTO(
        Long id,
        String nome,
        String email,
        Role role,
        String token
) {
    public static LoginResponseDTO fromEntity(Usuario usuario) {
        // Token simples (não-JWT) apenas para identificar a sessão no front.
        // Em produção use JWT — esta API usa permitAll para fins didáticos.
        String fakeToken = "session-" + usuario.getId() + "-" + System.currentTimeMillis();
        return new LoginResponseDTO(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getRole(),
                fakeToken
        );
    }
}
