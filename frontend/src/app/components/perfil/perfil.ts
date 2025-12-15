import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

interface Usuario {
  id: number;
  nombre: string;
  apellidos?: string;
  correo: string;
  password?: string;
  rol?: string;
}

@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.html',
  standalone: true,
  styleUrls: ['./perfil.scss'],
  imports: [CommonModule, FormsModule]
})
export class Perfil implements OnInit {
  currentUser: Usuario | null = null;
  nuevoCorreo: string = '';
  nuevaPassword: string = '';

  ngOnInit(): void {
    const userData = sessionStorage.getItem('currentUser');
    this.currentUser = userData ? JSON.parse(userData) : null;
  }

  actualizarDatos(): void {
    if (!this.currentUser) return;

    if (this.nuevoCorreo.trim()) {
      this.currentUser.correo = this.nuevoCorreo.trim();
    }

    if (this.nuevaPassword.trim()) {
      this.currentUser.password = this.nuevaPassword;
    }

    sessionStorage.setItem('currentUser', JSON.stringify(this.currentUser));

    alert('Datos actualizados correctamente');

    this.nuevoCorreo = '';
    this.nuevaPassword = '';
  }
}
