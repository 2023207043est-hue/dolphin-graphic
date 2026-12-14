package com.dolphin.usuarios.seguridad;

import com.dolphin.usuarios.modelo.Rol;
import com.dolphin.usuarios.modelo.Usuario;
import com.dolphin.usuarios.repositorio.UsuarioRepositorio;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/** Crea la cuenta de administrador si todavia no existe. */
@Component
public class AdminInicial implements CommandLineRunner {

    private final UsuarioRepositorio usuarios;
    private final PasswordEncoder codificador;
    private final String correo;
    private final String clave;

    public AdminInicial(UsuarioRepositorio usuarios, PasswordEncoder codificador,
                        @Value("${app.admin.correo}") String correo,
                        @Value("${app.admin.clave}") String clave) {
        this.usuarios = usuarios;
        this.codificador = codificador;
        this.correo = correo;
        this.clave = clave;
    }

    @Override
    public void run(String... args) {
        if (!usuarios.existsByCorreo(correo)) {
            usuarios.save(new Usuario("Administrador", correo, codificador.encode(clave), Rol.ADMIN));
        }
    }
}
