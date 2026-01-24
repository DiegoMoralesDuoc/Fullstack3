package com.diegomorales.demo.control_vehiculos.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.diegomorales.demo.control_vehiculos.model.Vehiculo;
import com.diegomorales.demo.control_vehiculos.service.VehiculoService;

@RestController
@RequestMapping("/api/vehiculos")
@CrossOrigin(origins = "*")
public class VehiculoController {

    @Autowired
    private VehiculoService vehiculoService;

    // Listar todos los vehículos
    @GetMapping
    public List<Vehiculo> getAllVehiculos() {
        return vehiculoService.getAllVehiculos();
    }

    // Obtener vehículo por ID
    @GetMapping("/{id}")
    public ResponseEntity<Vehiculo> getVehiculoById(@PathVariable Long id) {
        Vehiculo vehiculo = vehiculoService.getVehiculoById(id);
        return ResponseEntity.ok(vehiculo);
    }

    // Crear vehículo
    @PostMapping
    public ResponseEntity<Vehiculo> createVehiculo(@RequestBody Vehiculo vehiculo) {
        Vehiculo nuevoVehiculo = vehiculoService.createVehiculo(vehiculo);
        return ResponseEntity.ok(nuevoVehiculo);
    }

    // Actualizar vehículo completo
    @PutMapping("/{id}")
    public ResponseEntity<Vehiculo> updateVehiculo(
            @PathVariable Long id,
            @RequestBody Vehiculo vehiculo) {

        Vehiculo actualizado = vehiculoService.updateVehiculo(id, vehiculo);
        return ResponseEntity.ok(actualizado);
    }

    // Actualizar SOLO ubicación 
    @PutMapping("/{id}/ubicacion")
    public ResponseEntity<Vehiculo> actualizarUbicacion(
            @PathVariable Long id,
            @RequestParam Double latitud,
            @RequestParam Double longitud) {

        Vehiculo vehiculo = vehiculoService.actualizarUbicacion(id, latitud, longitud);
        return ResponseEntity.ok(vehiculo);
    }

    // Eliminar vehículo
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteVehiculo(@PathVariable Long id) {
        vehiculoService.deleteVehiculo(id);
        return ResponseEntity.noContent().build();
    }
}
