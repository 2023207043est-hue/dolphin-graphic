package com.dolphin.catalogo;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;

@Entity
@Table(name = "productos")
public class Producto {

    @Id
    @Column(length = 10)
    private String id;

    @Column(nullable = false, length = 120)
    private String nombre;

    @ManyToOne(optional = false)
    @JoinColumn(name = "categoria_id")
    private Categoria categoria;

    @Column(nullable = false)
    private Integer orden;

    /** Precio por metro cuadrado. Cero significa "a cotizar". */
    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal tarifa;

    /** Datos del formulario de cotizacion, en formato JSON. */
    @Column(nullable = false, columnDefinition = "text")
    private String detalle;

    public String getId() { return id; }
    public String getNombre() { return nombre; }
    public Categoria getCategoria() { return categoria; }
    public Integer getOrden() { return orden; }
    public BigDecimal getTarifa() { return tarifa; }
    public String getDetalle() { return detalle; }
    public void setTarifa(BigDecimal tarifa) { this.tarifa = tarifa; }
}
