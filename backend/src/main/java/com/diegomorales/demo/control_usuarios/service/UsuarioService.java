package com.diegomorales.demo.control_usuarios.service;
import java.util.List;
import com.diegomorales.demo.control_usuarios.model.Usuario;

public interface UsuarioService {
    List<Usuario> getAllUsuarios();
    Usuario getUsuarioById(Long id);
    Usuario createUsuario(Usuario usuario);
    Usuario updateUsuario(Long id, Usuario usuario);
    void deleteUsuario(Long id);
    void enviarRecuperacion(String correo);
    Usuario getByCorreo(String correo);
    Usuario login(String correo, String password);
}
