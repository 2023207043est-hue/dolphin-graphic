package com.dolphin.pedidos;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PedidoRepositorio extends JpaRepository<Pedido, Long> {

    List<Pedido> findByCorreoOrderByIdDesc(String correo);

    List<Pedido> findAllByOrderByIdDesc();
}
