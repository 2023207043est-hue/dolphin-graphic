package com.dolphin.catalogo;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CategoriaRepositorio extends JpaRepository<Categoria, Integer> {

    List<Categoria> findAllByOrderById();
}
