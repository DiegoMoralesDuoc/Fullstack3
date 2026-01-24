package com.diegomorales.demo.control_usuarios.service;

import com.diegomorales.demo.control_usuarios.model.Usuario;
import com.diegomorales.demo.control_usuarios.repository.UsuarioRepository;
import com.diegomorales.demo.exception.ResourceNotFoundException;
import com.diegomorales.demo.service.MailService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UsuarioServiceImpl implements UsuarioService {

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private MailService mailService;

    @Override
    public List<Usuario> getAllUsuarios() {
        return usuarioRepository.findAll();
    }

    @Override
    public Usuario getUsuarioById(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Usuario no encontrado con id: " + id)
                );
    }

    @Override
    public Usuario createUsuario(Usuario usuario) {
        return usuarioRepository.save(usuario);
    }

    @Override
    public Usuario updateUsuario(Long id, Usuario usuario) {
        return usuarioRepository.findById(id)
                .map(existing -> {
                    if (usuario.getNombre() != null) existing.setNombre(usuario.getNombre());
                    if (usuario.getApellidos() != null) existing.setApellidos(usuario.getApellidos());
                    if (usuario.getCorreo() != null) existing.setCorreo(usuario.getCorreo());
                    if (usuario.getPassword() != null) existing.setPassword(usuario.getPassword());
                    if (usuario.getRol() != null) existing.setRol(usuario.getRol());

                    return usuarioRepository.save(existing);
                })
                .orElseThrow(() ->
                        new ResourceNotFoundException("Usuario no encontrado con id: " + id)
                );
    }

    @Override
    public void deleteUsuario(Long id) {
        usuarioRepository.deleteById(id);
    }

    @Override
    public Usuario getByCorreo(String correo) {
        return usuarioRepository.findByCorreo(correo)
                .orElse(null);
    }

    @Override
    public Usuario login(String correo, String password) {
        return usuarioRepository.findByCorreoAndPassword(correo, password)
                .orElse(null);
    }

    @Override
    public void enviarRecuperacion(String correo) {
        Usuario usuario = getByCorreo(correo);

        if (usuario == null) {
            throw new RuntimeException("Correo no registrado");
        }

        String mensaje = "Hola " + usuario.getNombre() +
                ",\n\nTu contraseña es: " + usuario.getPassword() +
                "\nNo compartas este correo con nadie.";

        mailService.enviarCorreo(
                usuario.getCorreo(),
                "Recuperación de contraseña",
                mensaje
        );
    }
}
