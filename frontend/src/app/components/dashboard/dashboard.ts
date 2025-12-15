import { Component, OnInit, Inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PLATFORM_ID } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

/**
 * Componente que se utiliza como pagina inicial del sistema
 * muestra 4 cuadros con informacion del sistema
 */

interface SmallBox {
  number: number | string;
  sup?: string;
  text: string;
  bgClass: string;
  svgPath: string;
  linkClass: string;
}

interface DashboardStats {
  usuarios: number;
  tickets: number;
  laboratorios: number;
  analisis: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss'],
  imports: [
    CommonModule,
    FormsModule
  ],
})
export class Dashboard implements OnInit {

  smallBoxes: SmallBox[] = [];

  private apiUrl = `${environment.apiUrl}/dashboard/stats`;

  constructor(
    private router: Router,
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Validación de sesión (puedes eliminarla cuando uses AuthGuard)
    const user = JSON.parse(sessionStorage.getItem('currentUser') || 'null');
    if (!user && this.router.url !== '/login') {
      alert('Debes iniciar sesión para acceder a esta página.');
      this.router.navigate(['/login']);
      return;
    }

    this.cargarDashboard();
  }

  /**
   * Obtiene las estadísticas reales desde la base de datos
   */
  private cargarDashboard(): void {
    this.http.get<DashboardStats>(this.apiUrl).subscribe({
      next: (data) => {
        this.smallBoxes = [
          {
            number: data.usuarios,
            text: 'Usuarios Registrados',
            bgClass: 'primary',
            svgPath: `<path d="M6.25 6.375a4.125 4.125 0 118.25 0 ..."></path>`,
            linkClass: 'link-light link-underline-opacity-0 link-underline-opacity-50-hover'
          },
          {
            number: data.tickets,
            text: 'Tickets Levantados',
            bgClass: 'success',
            svgPath: `<path d="M18.375 2.25c-1.035 0-1.875.84-1.875 1.875v15.75c..."></path>`,
            linkClass: 'link-light link-underline-opacity-0 link-underline-opacity-50-hover'
          },
          {
            number: data.laboratorios,
            text: 'Laboratorios',
            bgClass: 'warning',
            svgPath: `<path d="M18.375 2.25c-1.035 0-1.875.84-1.875 1.875v15.75c..."></path>`,
            linkClass: 'link-light link-underline-opacity-0 link-underline-opacity-50-hover'
          },
          {
            number: data.analisis,
            text: 'Análisis',
            bgClass: 'danger',
            svgPath: `<path d="M18.375 2.25c-1.035 0-1.875.84-1.875 1.875v15.75c..."></path>`,
            linkClass: 'link-light link-underline-opacity-0 link-underline-opacity-50-hover'
          }
        ];
      },
      error: (err) => {
        console.error('Error cargando dashboard', err);
      }
    });
  }
}
