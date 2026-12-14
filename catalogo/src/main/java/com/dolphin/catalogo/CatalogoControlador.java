package com.dolphin.catalogo;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class CatalogoControlador {

    public record ProductoDto(String id, String nombre, String categoria, BigDecimal tarifa, String detalle) {
        static ProductoDto de(Producto p) {
            return new ProductoDto(p.getId(), p.getNombre(), p.getCategoria().getNombre(), p.getTarifa(), p.getDetalle());
        }
    }

    private final ProductoRepositorio productos;
    private final CategoriaRepositorio categorias;

    public CatalogoControlador(ProductoRepositorio productos, CategoriaRepositorio categorias) {
        this.productos = productos;
        this.categorias = categorias;
    }

    @GetMapping("/api/catalogo/categorias")
    public List<Categoria> categorias() {
        return categorias.findAllByOrderById();
    }

    @GetMapping("/api/catalogo/productos")
    public List<ProductoDto> productos() {
        return productos.findAllByOrderByOrden().stream().map(ProductoDto::de).toList();
    }

    @GetMapping("/api/catalogo/productos/{id}")
    public ProductoDto producto(@PathVariable("id") String id) {
        return ProductoDto.de(buscar(id));
    }

    /** Solo el administrador puede cambiar precios. */
    @PutMapping("/api/admin/catalogo/productos/{id}")
    public ProductoDto cambiarTarifa(@PathVariable("id") String id, @RequestBody Map<String, BigDecimal> datos) {
        BigDecimal tarifa = datos.get("tarifa");
        if (tarifa == null || tarifa.signum() < 0 || tarifa.compareTo(new BigDecimal("100000")) > 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Tarifa no válida");
        }
        Producto p = buscar(id);
        p.setTarifa(tarifa);
        return ProductoDto.de(productos.save(p));
    }

    private Producto buscar(String id) {
        return productos.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
    }
}
