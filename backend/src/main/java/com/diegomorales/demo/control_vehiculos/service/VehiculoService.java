package com.diegomorales.demo.control_vehiculos.service;

import java.util.List;
import com.diegomorales.demo.control_vehiculos.model.Vehiculo;

public interface VehiculoService {

    List<Vehiculo> getAllVehiculos();
    Vehiculo getVehiculoById(Long id);
    Vehiculo createVehiculo(Vehiculo vehiculo);
    Vehiculo updateVehiculo(Long id, Vehiculo vehiculo);
    Vehiculo actualizarUbicacion(Long id, Double latitud, Double longitud);
    void deleteVehiculo(Long id);
    Vehiculo getByPatente(String patente);
    List<Vehiculo> getByLinea(String linea);
    List<Vehiculo> getByEstado(String estado);
}
