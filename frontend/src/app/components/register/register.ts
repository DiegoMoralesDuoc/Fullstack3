import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { UsuarioService } from '../../services/usuarios.service';
import { Usuario } from '../../models/usuario';

@Component({
  selector: 'app-register',
  standalone: true,
  templateUrl: './register.html',
  styleUrls: ['./register.scss'],
  imports: [CommonModule, FormsModule]
})
export class Register {

  nombre = '';
  apellidos = '';
  email = '';
  password = '';
  rol: string = 'USUARIO';

  alerta: { mensaje: string; tipo: 'success' | 'danger' | 'warning' } | null = null;

  constructor(
    private usuarioService: UsuarioService,
    private router: Router
  ) {}

  mostrarAlerta(mensaje: string, tipo: 'success' | 'danger' | 'warning') {
    this.alerta = { mensaje, tipo };
    setTimeout(() => (this.alerta = null), 5000);
  }

  validarPassword(password: string): boolean {
    const regex = /^(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    return regex.test(password);
  }

  registrar() {
    if (!this.nombre || !this.apellidos || !this.email || !this.password) {
      this.mostrarAlerta('Completa todos los campos', 'danger');
      return;
    }

    if (!this.validarPassword(this.password)) {
      this.mostrarAlerta(
        'La contraseña debe tener al menos 8 caracteres, una mayúscula, un número y un símbolo.',
        'danger'
      );
      return;
    }

    // 👇 Usuario LOCAL (registro clásico)
    const usuario: Usuario & { password: string } = {
      nombre: this.nombre,
      apellidos: this.apellidos,
      correo: this.email,
      rol: this.rol,
      provider: 'LOCAL',
      activo: true,
      password: this.password
    };

    this.usuarioService.createUsuario(usuario).subscribe({
      next: () => {
        this.mostrarAlerta('Registro exitoso, ahora puedes iniciar sesión', 'success');
        setTimeout(() => this.router.navigate(['/login']), 1500);
      },
      error: (err) => {
        console.error(err);
        this.mostrarAlerta('Error al registrar usuario', 'danger');
      }
    });
  }

  registrarConIaas() {
    // 👇 Usuario para IaaS (Google / GitHub)
    const usuario: Usuario = {
      nombre: this.nombre || 'Usuario',
      apellidos: this.apellidos || 'IaaS',
      correo: this.email,
      rol: this.rol,
      provider: 'GOOGLE',
      activo: true
    };

    this.usuarioService.registrarConIaas(usuario).subscribe({
      next: () => this.router.navigate(['/dashboard']),
      error: () =>
        this.mostrarAlerta('Error al registrar con proveedor externo', 'danger')
    });
  }

  volverLogin() {
    this.router.navigate(['/login']);
  }
}
