package com.espe.Api_Clientes.controlador;

import com.espe.Api_Clientes.modelo.cliente;
import com.espe.Api_Clientes.servicio.clienteServicio;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/clientes")
@CrossOrigin(origins = "*")
public class clienteControlador {

    @Autowired
    private clienteServicio clienteServicio;

    @GetMapping
    public List<cliente> listarTodos() {
        return clienteServicio.listarTodos();
    }

    @GetMapping("/{id}")
    public ResponseEntity<cliente> obtenerPorId(@PathVariable Long id) {
        return clienteServicio.obtenerPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<cliente> crear(@Valid @RequestBody cliente cliente) {
        cliente creado = clienteServicio.guardar(cliente);
        return ResponseEntity.created(URI.create("/api/clientes/" + creado.getId())).body(creado);
    }

    @PutMapping("/{id}")
    public ResponseEntity<cliente> actualizar(@PathVariable Long id, @Valid @RequestBody cliente cliente) {
        return clienteServicio.obtenerPorId(id)
                .map(c -> {
                    c.setCi(cliente.getCi());
                    c.setNombres(cliente.getNombres());
                    c.setApellidos(cliente.getApellidos());
                    c.setContacto(cliente.getContacto());
                    return ResponseEntity.ok(clienteServicio.guardar(c));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (clienteServicio.obtenerPorId(id).isPresent()) {
            clienteServicio.eliminar(id);
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}

