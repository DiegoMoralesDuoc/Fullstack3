package com.diegomorales.demo.control_horarios.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

import com.diegomorales.demo.control_horarios.model.Horario;

public interface HorarioRepository extends JpaRepository<Horario, Long> {

    List<Horario> findByLinea(String linea);
    List<Horario> findByLineaAndDia(String linea, String dia);
    List<Horario> findByEstado(String estado);
}
