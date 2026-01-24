package com.diegomorales.demo.control_vehiculos.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.diegomorales.demo.control_vehiculos.model.Vehiculo;

import java.util.List;
import java.util.Optional;

public interface VehiculoRepository extends JpaRepository<Vehiculo, Long> {

    Optional<Vehiculo> findByPatente(String patente);

    List<Vehiculo> findByLinea(String linea);

    List<Vehiculo> findByEstado(String estado);
}
