package com.diegomorales.demo.control_horarios.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.diegomorales.demo.control_horarios.model.Horario;
import com.diegomorales.demo.control_horarios.service.HorarioService;

@RestController
@RequestMapping("/api/horarios")
@CrossOrigin(origins = "*")
public class HorarioController {

    @Autowired
    private HorarioService horarioService;

    // Obtener todos los horarios
    @GetMapping
    public List<Horario> getAll() {
        return horarioService.getAll();
    }

    // Obtener horario por ID
    @GetMapping("/{id}")
    public ResponseEntity<Horario> getById(@PathVariable Long id) {
        return ResponseEntity.ok(horarioService.getById(id));
    }

    // Crear horario
    @PostMapping
    public ResponseEntity<Horario> create(@RequestBody Horario horario) {
        return ResponseEntity.ok(horarioService.create(horario));
    }

    // Actualizar horario
    @PutMapping("/{id}")
    public ResponseEntity<Horario> update(
            @PathVariable Long id,
            @RequestBody Horario horario) {

        return ResponseEntity.ok(horarioService.update(id, horario));
    }

    // Eliminar horario
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        horarioService.delete(id);
        return ResponseEntity.noContent().build();
    }

    // Obtener horarios por línea
    @GetMapping("/linea/{linea}")
    public List<Horario> getByLinea(@PathVariable String linea) {
        return horarioService.getByLinea(linea);
    }

    // Obtener horarios por línea y día
    @GetMapping("/linea/{linea}/dia/{dia}")
    public List<Horario> getByLineaAndDia(
            @PathVariable String linea,
            @PathVariable String dia) {

        return horarioService.getByLineaAndDia(linea, dia);
    }
}
