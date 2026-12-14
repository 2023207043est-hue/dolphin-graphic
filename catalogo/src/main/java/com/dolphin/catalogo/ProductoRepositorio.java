package com.dolphin.catalogo;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductoRepositorio extends JpaRepository<Producto, String> {

    List<Producto> findAllByOrderByOrden();
}
