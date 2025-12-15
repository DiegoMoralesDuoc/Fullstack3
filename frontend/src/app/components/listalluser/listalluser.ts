import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import Swal from 'sweetalert2';

/**
 * Componente que lista todos los usuarios del sistema
 * también permite eliminar según el rol
 */

interface Usuario {
  id: number;
  nombre: string;
  apellidos: string;
  correo: string;
  password: string;
  rol: string;
}

@Component({
  selector: 'app-listalluser',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './listalluser.html',
  styleUrls: ['./listalluser.scss'],
})
export class Listalluser implements OnInit {
  usuarios: Usuario[] = [];

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    this.cargarUsuarios();
  }

  cargarUsuarios() {
    this.http.get<Usuario[]>('http://localhost:8080/usuarios').subscribe({
      next: (data) => {
        this.usuarios = data;  // Aquí ya asignamos el array directamente
      },
      error: (err) => {
        console.error(err);
        Swal.fire('Error', 'No se pudieron cargar los usuarios', 'error');
      }
    });
  }

  eliminarUsuario(id: number) {
    Swal.fire({
      title: '¿Seguro que quieres eliminar este usuario?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    }).then((result) => {
      if (result.isConfirmed) {
        this.http.delete(`http://localhost:8080/usuarios/${id}`).subscribe({
          next: () => {
            Swal.fire('Eliminado', 'Usuario eliminado correctamente', 'success');
            this.cargarUsuarios();  // Recargar la lista después de eliminar
          },
          error: (err) => {
            console.error(err);
            Swal.fire('Error', 'No se pudo eliminar el usuario', 'error');
          }
        });
      }
    });
  }
}
