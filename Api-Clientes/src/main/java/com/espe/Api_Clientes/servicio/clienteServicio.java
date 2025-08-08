package com.espe.Api_Clientes.servicio;

import com.espe.Api_Clientes.modelo.cliente;
import java.util.List;
import java.util.Optional;

public interface clienteServicio {
    
    List<cliente> listarTodos();
    
    Optional<cliente> obtenerPorId(Long id);
    
    cliente guardar(cliente cliente);
    
    void eliminar(Long id);
}
