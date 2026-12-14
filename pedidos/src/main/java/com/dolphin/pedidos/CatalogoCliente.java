package com.dolphin.pedidos;

import java.math.BigDecimal;
import org.springframework.cloud.client.ServiceInstance;
import org.springframework.cloud.client.loadbalancer.LoadBalancerClient;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.client.HttpClientErrorException;
import org.springframework.web.client.RestClient;
import org.springframework.web.server.ResponseStatusException;

/** Pregunta a Eureka donde esta "catalogo" y le pide el precio real. */
@Component
public class CatalogoCliente {

    public record ProductoCatalogo(String id, String nombre, BigDecimal tarifa) {
    }

    private final LoadBalancerClient directorio;
    private final RestClient http = RestClient.create();

    public CatalogoCliente(LoadBalancerClient directorio) {
        this.directorio = directorio;
    }

    public ProductoCatalogo buscar(String id) {
        ServiceInstance catalogo = directorio.choose("catalogo");
        if (catalogo == null) {
            throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "El catálogo todavía no está disponible. Intenta en unos segundos.");
        }
        try {
            return http.get()
                    .uri(catalogo.getUri() + "/api/catalogo/productos/{id}", id)
                    .retrieve()
                    .body(ProductoCatalogo.class);
        } catch (HttpClientErrorException.NotFound e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Producto no encontrado");
        }
    }
}
