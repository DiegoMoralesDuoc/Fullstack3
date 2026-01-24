package com.diegomorales.demo.control_horarios.service;

import java.util.List;
import com.diegomorales.demo.control_horarios.model.Horario;

public interface HorarioService {

    List<Horario> getAll();
    Horario getById(Long id);
    Horario create(Horario horario);
    Horario update(Long id, Horario horario);
    void delete(Long id);
    List<Horario> getByLinea(String linea);
    List<Horario> getByLineaAndDia(String linea, String dia);
}
