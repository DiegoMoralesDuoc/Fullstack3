package com.diegomorales.demo.control_usuarios.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.diegomorales.demo.control_usuarios.model.Usuario;
import java.util.Optional;

public interface UsuarioRepository extends JpaRepository<Usuario, Long>{
    // Buscar usuario por correo
    Optional<Usuario> findByCorreo(String correo);

    // Login: correo + password
    Optional<Usuario> findByCorreoAndPassword(String correo, String password);
}
