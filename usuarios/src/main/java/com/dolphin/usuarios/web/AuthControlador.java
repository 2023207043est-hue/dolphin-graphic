package com.dolphin.usuarios.web;

import com.dolphin.usuarios.modelo.Rol;
import com.dolphin.usuarios.modelo.Usuario;
import com.dolphin.usuarios.repositorio.UsuarioRepositorio;
import com.dolphin.usuarios.web.Dtos.Login;
import com.dolphin.usuarios.web.Dtos.Mensaje;
import com.dolphin.usuarios.web.Dtos.Registro;
import com.dolphin.usuarios.web.Dtos.Sesion;
import com.dolphin.usuarios.web.Dtos.UsuarioDto;
import jakarta.validation.Valid;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthControlador {

    private final UsuarioRepositorio usuarios;
    private final PasswordEncoder codificador;
    private final JwtEncoder jwt;

    public AuthControlador(UsuarioRepositorio usuarios, PasswordEncoder codificador, JwtEncoder jwt) {
        this.usuarios = usuarios;
        this.codificador = codificador;
        this.jwt = jwt;
    }

    @PostMapping("/registro")
    public ResponseEntity<?> registrar(@Valid @RequestBody Registro datos) {
        String correo = normalizar(datos.correo());
        if (usuarios.existsByCorreo(correo)) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(new Mensaje("Ese correo ya está registrado"));
        }
        // Desde la pagina solo se pueden crear clientes
        Usuario nuevo = usuarios.save(new Usuario(
                datos.nombre().trim(), correo, codificador.encode(datos.clave()), Rol.CLIENTE));
        return ResponseEntity.status(HttpStatus.CREATED).body(UsuarioDto.de(nuevo));
    }

    @PostMapping("/login")
    public ResponseEntity<?> ingresar(@Valid @RequestBody Login datos) {
        Usuario u = usuarios.findByCorreo(normalizar(datos.correo())).orElse(null);
        if (u == null || !codificador.matches(datos.clave(), u.getClave())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(new Mensaje("Correo o contraseña incorrectos"));
        }
        return ResponseEntity.ok(new Sesion(crearToken(u), UsuarioDto.de(u)));
    }

    private String crearToken(Usuario u) {
        Instant ahora = Instant.now();
        JwtClaimsSet datos = JwtClaimsSet.builder()
                .subject(u.getCorreo())
                .issuedAt(ahora)
                .expiresAt(ahora.plus(Duration.ofHours(2)))
                .claim("rol", u.getRol().name())
                .claim("nombre", u.getNombre())
                .build();
        JwsHeader cabecera = JwsHeader.with(MacAlgorithm.HS256).build();
        return jwt.encode(JwtEncoderParameters.from(cabecera, datos)).getTokenValue();
    }

    private static String normalizar(String correo) {
        return correo.trim().toLowerCase(Locale.ROOT);
    }
}
