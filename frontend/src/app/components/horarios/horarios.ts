import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { Horario } from '../../models/horario';
import { HorariosService } from '../../services/horarios.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-horarios',
  templateUrl: './horarios.html',
    imports: [
    CommonModule,
    ReactiveFormsModule
  ],
})
export class Horarios implements OnInit {

  horarios: Horario[] = [];

  horarioForm!: FormGroup;
  editMode = false;
  horarioIdEditando: number | null = null;

  showAdminSection = true;

  diasSemana: string[] = [
    'LUNES',
    'MARTES',
    'MIERCOLES',
    'JUEVES',
    'VIERNES',
    'SABADO',
    'DOMINGO'
  ];

  estados: string[] = ['ACTIVO', 'INACTIVO'];

  constructor(
    private fb: FormBuilder,
    private horariosService: HorariosService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.cargarHorarios();
  }

  private initForm(): void {
    this.horarioForm = this.fb.group({
      linea: ['', Validators.required],
      dia: ['', Validators.required],
      horaInicio: ['', Validators.required],
      horaFin: ['', Validators.required],
      estado: ['ACTIVO', Validators.required]
    });
  }

  cargarHorarios(): void {
    this.horariosService.getAll().subscribe({
      next: data => this.horarios = data,
      error: err => console.error('Error al cargar horarios', err)
    });
  }

  guardarHorario(): void {
    if (this.horarioForm.invalid) {
      return;
    }

    const horario: Horario = this.horarioForm.value;

    if (this.editMode && this.horarioIdEditando !== null) {
      this.horariosService.update(this.horarioIdEditando, horario)
        .subscribe(() => {
          this.resetForm();
          this.cargarHorarios();
        });
    } else {
      this.horariosService.create(horario)
        .subscribe(() => {
          this.resetForm();
          this.cargarHorarios();
        });
    }
  }

  editarHorario(horario: Horario): void {
    this.editMode = true;
    this.horarioIdEditando = horario.id ?? null;

    this.horarioForm.patchValue(horario);
  }

  eliminarHorario(id?: number): void {
    if (!id) return;

    if (!confirm('¿Eliminar este horario?')) return;

    this.horariosService.delete(id)
      .subscribe(() => this.cargarHorarios());
  }

  cancelarEdicion(): void {
    this.resetForm();
  }

  private resetForm(): void {
    this.editMode = false;
    this.horarioIdEditando = null;
    this.horarioForm.reset({
      estado: 'ACTIVO'
    });
  }
}
