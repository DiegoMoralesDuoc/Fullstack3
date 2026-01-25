import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import Swal from 'sweetalert2';

import { Vehiculo } from '../../models/vehiculo';
import { VehiculoTipo } from '../../models/vehiculo-tipo.enum';
import { VehiculoEstado } from '../../models/vehiculo-estado.enum';
import { VehiculosService } from '../../services/vehiculos.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-vehiculos',
  templateUrl: './vehiculos.html',
    imports: [
    CommonModule,
    ReactiveFormsModule
  ],
})
export class Vehiculos implements OnInit {

  vehiculos: Vehiculo[] = [];
  vehiculoForm!: FormGroup;

  editMode = false;
  vehiculoEditandoId?: number;

  showAdminSection = true;

  // enums expuestos al HTML
  tiposVehiculo = Object.values(VehiculoTipo);
  estadosVehiculo = Object.values(VehiculoEstado);

  constructor(
    private fb: FormBuilder,
    private vehiculosService: VehiculosService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.cargarVehiculos();
  }

  private initForm(): void {
    this.vehiculoForm = this.fb.group({
      patente: ['', Validators.required],
      tipo: [null, Validators.required],
      linea: [''],
      latitud: [null],
      longitud: [null],
      estado: [null],
    });
  }

  cargarVehiculos(): void {
    this.vehiculosService.getAllVehiculos().subscribe({
      next: (data) => this.vehiculos = data,
      error: () =>
        Swal.fire('Error', 'No se pudieron cargar los vehículos', 'error')
    });
  }

  guardarVehiculo(): void {
    if (this.vehiculoForm.invalid) return;

    const vehiculo: Vehiculo = this.vehiculoForm.value;

    if (this.editMode && this.vehiculoEditandoId) {
      this.vehiculosService.updateVehiculo(this.vehiculoEditandoId, vehiculo)
        .subscribe({
          next: () => {
            Swal.fire('Actualizado', 'Vehículo actualizado correctamente', 'success');
            this.resetForm();
            this.cargarVehiculos();
          },
          error: () =>
            Swal.fire('Error', 'No se pudo actualizar el vehículo', 'error')
        });
    } else {
      this.vehiculosService.createVehiculo(vehiculo).subscribe({
        next: () => {
          Swal.fire('Creado', 'Vehículo agregado correctamente', 'success');
          this.resetForm();
          this.cargarVehiculos();
        },
        error: () =>
          Swal.fire('Error', 'No se pudo crear el vehículo', 'error')
      });
    }
  }

  editarVehiculo(v: Vehiculo): void {
    this.editMode = true;
    this.vehiculoEditandoId = v.id;

    this.vehiculoForm.patchValue({
      patente: v.patente,
      tipo: v.tipo,
      linea: v.linea,
      latitud: v.latitud,
      longitud: v.longitud,
      estado: v.estado
    });
  }

  eliminarVehiculo(id?: number): void {
    if (!id) return;

    Swal.fire({
      title: '¿Eliminar vehículo?',
      text: 'Esta acción no se puede deshacer',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    }).then(result => {
      if (result.isConfirmed) {
        this.vehiculosService.deleteVehiculo(id).subscribe({
          next: () => {
            Swal.fire('Eliminado', 'Vehículo eliminado', 'success');
            this.cargarVehiculos();
          },
          error: () =>
            Swal.fire('Error', 'No se pudo eliminar el vehículo', 'error')
        });
      }
    });
  }

  cancelEdit(): void {
    this.resetForm();
  }

  private resetForm(): void {
    this.editMode = false;
    this.vehiculoEditandoId = undefined;
    this.vehiculoForm.reset();
  }
}
