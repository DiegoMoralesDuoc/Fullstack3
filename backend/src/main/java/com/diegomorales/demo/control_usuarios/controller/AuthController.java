package com.diegomorales.demo.control_usuarios.controller;

import com.diegomorales.demo.control_usuarios.model.Usuario;
import com.diegomorales.demo.control_usuarios.service.UsuarioService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
@CrossOrigin(origins = "http://localhost:4200")
public class AuthController {

    @Autowired
    private UsuarioService usuarioService;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {

        String correo = body.get("correo");
        String password = body.get("password");

        Usuario usuario = usuarioService.login(correo, password);

        if (usuario == null) {
            return ResponseEntity.status(401).body("Credenciales inválidas");
        }

        // Respuesta simple para Angular
        Map<String, Object> response = new HashMap<>();
        response.put("id", usuario.getId());
        response.put("nombre", usuario.getNombre());
        response.put("correo", usuario.getCorreo());
        response.put("rol", usuario.getRol());

        return ResponseEntity.ok(response);
    }
}
