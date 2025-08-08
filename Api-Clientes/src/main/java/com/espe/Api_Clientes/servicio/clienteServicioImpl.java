package com.espe.Api_Clientes.servicio;

import com.espe.Api_Clientes.modelo.cliente;
import com.espe.Api_Clientes.repositorio.clienteRepositorio;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class clienteServicioImpl implements clienteServicio {

    @Autowired
    private clienteRepositorio clienteRepositorio;

    @Override
    public List<cliente> listarTodos() {
        return clienteRepositorio.findAll();
    }

    @Override
    public Optional<cliente> obtenerPorId(Long id) {
        return clienteRepositorio.findById(id);
    }

    @Override
    public cliente guardar(cliente cliente) {
        return clienteRepositorio.save(cliente);
    }

    @Override
    public void eliminar(Long id) {
        clienteRepositorio.deleteById(id);
    }
}
