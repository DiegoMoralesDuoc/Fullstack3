package com.diegomorales.demo.control_vehiculos.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.diegomorales.demo.control_vehiculos.model.Vehiculo;
import com.diegomorales.demo.control_vehiculos.repository.VehiculoRepository;
import com.diegomorales.demo.exception.ResourceNotFoundException;

import java.util.List;

@Service
public class VehiculoServiceImpl implements VehiculoService {

    @Autowired
    private VehiculoRepository vehiculoRepository;

    @Override
    public List<Vehiculo> getAllVehiculos() {
        return vehiculoRepository.findAll();
    }

    @Override
    public Vehiculo getVehiculoById(Long id) {
        return vehiculoRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Vehículo no encontrado con id: " + id)
                );
    }

    @Override
    public Vehiculo createVehiculo(Vehiculo vehiculo) {
        return vehiculoRepository.save(vehiculo);
    }

    @Override
    public Vehiculo updateVehiculo(Long id, Vehiculo vehiculo) {
        return vehiculoRepository.findById(id)
                .map(existing -> {
                    if (vehiculo.getPatente() != null) {
                        existing.setPatente(vehiculo.getPatente());
                    }
                    if (vehiculo.getLinea() != null) {
                        existing.setLinea(vehiculo.getLinea());
                    }
                    if (vehiculo.getEstado() != null) {
                        existing.setEstado(vehiculo.getEstado());
                    }
                    if (vehiculo.getLatitud() != null) {
                        existing.setLatitud(vehiculo.getLatitud());
                    }
                    if (vehiculo.getLongitud() != null) {
                        existing.setLongitud(vehiculo.getLongitud());
                    }
                    return vehiculoRepository.save(existing);
                })
                .orElseThrow(() ->
                        new ResourceNotFoundException("Vehículo no encontrado con id: " + id)
                );
    }

    @Override
    public Vehiculo actualizarUbicacion(Long id, Double latitud, Double longitud) {
        Vehiculo vehiculo = getVehiculoById(id);
        vehiculo.setLatitud(latitud);
        vehiculo.setLongitud(longitud);
        return vehiculoRepository.save(vehiculo);
    }

    @Override
    public void deleteVehiculo(Long id) {
        vehiculoRepository.deleteById(id);
    }

    @Override
    public Vehiculo getByPatente(String patente) {
        return vehiculoRepository.findByPatente(patente).orElse(null);
    }

    @Override
    public List<Vehiculo> getByLinea(String linea) {
        return vehiculoRepository.findByLinea(linea);
    }

    @Override
    public List<Vehiculo> getByEstado(String estado) {
        return vehiculoRepository.findByEstado(estado);
    }
}
