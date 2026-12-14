package com.dolphin.usuarios.web;

import com.dolphin.usuarios.repositorio.UsuarioRepositorio;
import com.dolphin.usuarios.web.Dtos.UsuarioDto;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class UsuarioControlador {

    private final UsuarioRepositorio usuarios;

    public UsuarioControlador(UsuarioRepositorio usuarios) {
        this.usuarios = usuarios;
    }

    /** Datos del usuario que inicio sesion. */
    @GetMapping("/api/usuarios/yo")
    public ResponseEntity<UsuarioDto> yo(Authentication sesion) {
        return usuarios.findByCorreo(sesion.getName())
                .map(u -> ResponseEntity.ok(UsuarioDto.de(u)))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.UNAUTHORIZED).build());
    }

    /** Solo el administrador puede ver la lista. */
    @GetMapping("/api/admin/usuarios")
    public List<UsuarioDto> todos() {
        return usuarios.findAll().stream().map(UsuarioDto::de).toList();
    }
}
