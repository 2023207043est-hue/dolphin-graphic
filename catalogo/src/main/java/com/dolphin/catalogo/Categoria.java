package com.dolphin.catalogo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "categorias")
public class Categoria {

    @Id
    private Integer id;

    @Column(nullable = false, length = 60)
    private String nombre;

    @Column(length = 10)
    private String icono;

    @Column(length = 255)
    private String descripcion;

    public Integer getId() { return id; }
    public String getNombre() { return nombre; }
    public String getIcono() { return icono; }
    public String getDescripcion() { return descripcion; }
}
