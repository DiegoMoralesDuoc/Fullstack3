package com.diegomorales.demo.control_horarios.service;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

import com.diegomorales.demo.control_horarios.model.Horario;
import com.diegomorales.demo.control_horarios.repository.HorarioRepository;
import com.diegomorales.demo.exception.ResourceNotFoundException;

@Service
public class HorarioServiceImpl implements HorarioService {

    @Autowired
    private HorarioRepository horarioRepository;

    @Override
    public List<Horario> getAll() {
        return horarioRepository.findAll();
    }

    @Override
    public Horario getById(Long id) {
        return horarioRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Horario no encontrado con id: " + id)
                );
    }

    @Override
    public Horario create(Horario horario) {
        return horarioRepository.save(horario);
    }

    @Override
    public Horario update(Long id, Horario horario) {
        return horarioRepository.findById(id)
                .map(existing -> {

                    if (horario.getLinea() != null) existing.setLinea(horario.getLinea());
                    if (horario.getDia() != null) existing.setDia(horario.getDia());
                    if (horario.getHoraInicio() != null) existing.setHoraInicio(horario.getHoraInicio());
                    if (horario.getHoraFin() != null) existing.setHoraFin(horario.getHoraFin());
                    if (horario.getEstado() != null) existing.setEstado(horario.getEstado());

                    return horarioRepository.save(existing);
                })
                .orElseThrow(() ->
                        new ResourceNotFoundException("Horario no encontrado con id: " + id)
                );
    }

    @Override
    public void delete(Long id) {
        horarioRepository.deleteById(id);
    }

    @Override
    public List<Horario> getByLinea(String linea) {
        return horarioRepository.findByLinea(linea);
    }

    @Override
    public List<Horario> getByLineaAndDia(String linea, String dia) {
        return horarioRepository.findByLineaAndDia(linea, dia);
    }
}
