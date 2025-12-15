import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { JsonService } from '../../services/json.service';

/* Conexion con backend */
import { Analisis } from '../../models/analisis';
import { AnalisisService } from '../../services/analisis.service';

/**
 * Interfaces de usuario y analisis
 */
interface Usuario {
  name: string;
  email: string;
  rol: string;
}

@Component({
  selector: 'app-analisis',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './analisis.html',
  styleUrls: ['./analisis.scss']
})
export class AnalisisComponent implements OnInit {
  analisiForm!: FormGroup;
  analisis: Analisis[] = [];
  jefes: Usuario[] = [];
  showAdminSection: boolean = false;

  editMode: boolean = false;
  editId: number | null = null;

  constructor(
    private fb: FormBuilder,
    @Inject(PLATFORM_ID) private platformId: Object,
    private jsonService: JsonService,
    private analisisService: AnalisisService
  ) {}

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      const user = JSON.parse(sessionStorage.getItem('currentUser') || 'null');
      this.showAdminSection = !!(user && (user.rol === 'admin' || user.rol === 'jefatura'));

      const usuarios: Usuario[] = JSON.parse(localStorage.getItem('usuarios') || '[]');
      this.jefes = usuarios.filter(u => u.rol === 'jefatura');

      this.cargarAnalisis();
    } else {
      this.analisis = [];
    }

    this.analisiForm = this.fb.group({
      nombre: ['', Validators.required],
      tipo: ['', Validators.required],
    });
  }

  cargarAnalisis() {
    this.analisisService.getAnalisis().subscribe(data => {
      this.analisis = data.map(a => ({
        ...a,
        fechaCreacion: new Date(a.fechaCreacion)
      }));
    });
  }

  agregarAnalisi() {
    if (!this.analisiForm.valid) return;

    if (this.editMode && this.editId !== null) {
      // Actualizar análisis existente
      const updatedAnalisis: Analisis = {
        ...this.analisiForm.value,
        id: this.editId,
        fechaCreacion: this.analisis.find(a => a.id === this.editId)?.fechaCreacion.toISOString() || new Date().toISOString()
      };

      this.analisisService.updateAnalisis(this.editId, updatedAnalisis).subscribe(res => {
        const index = this.analisis.findIndex(a => a.id === this.editId);
        if (index !== -1) this.analisis[index] = { ...res, fechaCreacion: new Date(res.fechaCreacion) };
        this.cancelEdit();
      });

    } else {
      // Crear nuevo análisis
      const nuevoAnalisis: Analisis = {
        ...this.analisiForm.value,
        fechaCreacion: new Date().toISOString()
      };

      this.analisisService.createAnalisis(nuevoAnalisis).subscribe(res => {
        this.analisis.push({ ...res, fechaCreacion: new Date(res.fechaCreacion) });
        this.analisiForm.reset();
      });
    }
  }

  eliminarAnalisi(id: number) {
    if (confirm('¿Seguro que quieres eliminar este análisis?')) {
      this.analisisService.deleteAnalisis(id).subscribe(() => {
        this.analisis = this.analisis.filter(a => a.id !== id);
      });
    }
  }

  editarAnalisi(a: Analisis) {
    this.editMode = true;
    this.editId = a.id;
    this.analisiForm.patchValue({
      nombre: a.nombre,
      tipo: a.tipo
    });
  }

  cancelEdit() {
    this.editMode = false;
    this.editId = null;
    this.analisiForm.reset();
  }
}
