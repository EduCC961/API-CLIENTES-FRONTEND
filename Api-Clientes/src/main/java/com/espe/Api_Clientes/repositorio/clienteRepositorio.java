package com.espe.Api_Clientes.repositorio;

import com.espe.Api_Clientes.modelo.cliente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface clienteRepositorio extends JpaRepository<cliente, Long> {
    
    // Aquí puedes agregar métodos personalizados si es necesario  
}
