import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { JsonService } from '../../services/json.service';
import { LaboratorioService } from '../../services/laboratorios.service';
import { Laboratorio } from '../../models/laboratorio';
import { UsuarioService } from '../../services/usuarios.service';
import { Usuario } from '../../models/usuario';
import { AnalisisService } from '../../services/analisis.service';
import { Analisis } from '../../models/analisis';

@Component({
  selector: 'app-laboratorios',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './laboratorios.html',
  styleUrls: ['./laboratorios.scss']
})
export class Laboratorios implements OnInit {
  laboratorioForm!: FormGroup;
  laboratorios: Laboratorio[] = [];
  regiones: string[] = [];
  comunasPorRegion: { [region: string]: string[] } = {};
  comunasFiltradas: string[] = [];
  jefes: Usuario[] = [];
  analisis: Analisis[] = []; // Array de análisis disponibles
  showAdminSection: boolean = false;

  editMode: boolean = false;
  laboratorioEditId: number | null = null;

  constructor(
    private fb: FormBuilder,
    @Inject(PLATFORM_ID) private platformId: Object,
    private jsonService: JsonService,
    private laboratorioService: LaboratorioService,
    private usuarioService: UsuarioService,
    private analisisService: AnalisisService
  ) {}

  ngOnInit(): void {
    this.laboratorioForm = this.fb.group({
      nombre: ['', Validators.required],
      region: ['', Validators.required],
      comuna: ['', Validators.required],
      direccion: ['', Validators.required],
      tipoanalisis: ['', Validators.required],
      jefe: [null, Validators.required],
      analisis: [null, Validators.required]
    });

    // Cargar regiones y comunas
    this.jsonService.getRegionesYComunas().subscribe(data => {
      data.forEach(item => {
        this.regiones.push(item.region);
        this.comunasPorRegion[item.region] = item.comunas;
      });
    });

    // Filtrar comunas al cambiar región
    this.laboratorioForm.get('region')?.valueChanges.subscribe(() => this.onRegionChange());

    // Completar tipoanalisis al seleccionar un análisis
    this.laboratorioForm.get('analisis')?.valueChanges.subscribe(selectedAnalisis => {
      if (selectedAnalisis) {
        this.laboratorioForm.patchValue({ tipoanalisis: selectedAnalisis.tipo });
      } else {
        this.laboratorioForm.patchValue({ tipoanalisis: '' });
      }
    });

    this.cargarLaboratorios();
    this.cargarJefes();
    this.cargarAnalisis();

    const user = JSON.parse(sessionStorage.getItem('currentUser') || 'null');
    this.showAdminSection = !!(user && (user.rol === 'admin' || user.rol === 'jefatura'));
  }

  cargarLaboratorios() {
    this.laboratorioService.getLaboratorios().subscribe(data => this.laboratorios = data);
  }

  cargarJefes() {
    this.usuarioService.getUsuarios().subscribe({
      next: usuarios => this.jefes = usuarios.filter(u => u.rol.toLowerCase() === 'jefatura'),
      error: err => console.error(err)
    });
  }

  cargarAnalisis() {
    this.analisisService.getAnalisis().subscribe({
      next: data => this.analisis = data,
      error: err => console.error(err)
    });
  }

  onRegionChange() {
    const regionSeleccionada = this.laboratorioForm.get('region')?.value;
    this.comunasFiltradas = this.comunasPorRegion[regionSeleccionada] || [];
    this.laboratorioForm.patchValue({ comuna: '' });
  }

  guardarLaboratorio() {
    if (!this.laboratorioForm.valid) return;

    const labData = this.laboratorioForm.value;

    if (this.editMode && this.laboratorioEditId !== null) {
      this.laboratorioService.updateLaboratorio(this.laboratorioEditId, labData)
        .subscribe(updatedLab => {
          const index = this.laboratorios.findIndex(l => l.id === this.laboratorioEditId);
          if (index !== -1) this.laboratorios[index] = updatedLab;
          this.cancelEdit();
        });
    } else {
      this.laboratorioService.createLaboratorio(labData)
        .subscribe(nuevoLab => {
          this.laboratorios.push(nuevoLab);
          this.laboratorioForm.reset();
          this.comunasFiltradas = [];
        });
    }
  }

  editarLaboratorio(lab: Laboratorio) {
    this.editMode = true;
    this.laboratorioEditId = lab.id;
    this.laboratorioForm.patchValue({
      nombre: lab.nombre,
      region: lab.region,
      comuna: lab.comuna,
      direccion: lab.direccion,
      tipoanalisis: lab.tipoanalisis,
      jefe: lab.jefe,
      analisis: lab.analisis
    });
    this.comunasFiltradas = this.comunasPorRegion[lab.region] || [];
  }

  cancelEdit() {
    this.editMode = false;
    this.laboratorioEditId = null;
    this.laboratorioForm.reset();
    this.comunasFiltradas = [];
  }

  eliminarLaboratorio(id: number) {
    if (confirm('¿Seguro que quieres eliminar este laboratorio?')) {
      this.laboratorioService.deleteLaboratorio(id).subscribe(() => {
        this.laboratorios = this.laboratorios.filter(l => l.id !== id);
        if (this.editMode && this.laboratorioEditId === id) this.cancelEdit();
      });
    }
  }

  getNombreJefe(lab: Laboratorio) {
    return lab.jefe ? `${lab.jefe.nombre} ${lab.jefe.apellidos}` : '-';
  }

  getNombreAnalisis(lab: Laboratorio) {
    return lab.analisis ? lab.analisis.nombre : '-';
  }
}
