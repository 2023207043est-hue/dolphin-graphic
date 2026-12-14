package com.dolphin.usuarios.web;

import com.dolphin.usuarios.modelo.Usuario;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Datos que entran y salen de la API. */
public final class Dtos {

    private Dtos() {
    }

    public record Registro(
            @NotBlank(message = "Escribe tu nombre") @Size(max = 80, message = "Nombre demasiado largo") @Pattern(regexp = "[\\p{L}\\p{M} .-]+", message = "El nombre solo admite letras y espacios") String nombre,
            @NotBlank(message = "Escribe tu correo") @Email(message = "Correo no válido") @Size(max = 120, message = "Correo demasiado largo") String correo,
            @NotBlank(message = "Escribe una contraseña") @Size(min = 8, max = 60, message = "La contraseña debe tener entre 8 y 60 caracteres") String clave) {
    }

    public record Login(
            @NotBlank(message = "Escribe tu correo") String correo,
            @NotBlank(message = "Escribe tu contraseña") String clave) {
    }

    /** Se devuelve el usuario sin la contrasena. */
    public record UsuarioDto(Long id, String nombre, String correo, String rol) {
        static UsuarioDto de(Usuario u) {
            return new UsuarioDto(u.getId(), u.getNombre(), u.getCorreo(), u.getRol().name());
        }
    }

    public record Sesion(String token, UsuarioDto usuario) {
    }

    public record Mensaje(String mensaje) {
    }
}
