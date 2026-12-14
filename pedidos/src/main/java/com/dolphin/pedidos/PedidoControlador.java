package com.dolphin.pedidos;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
public class PedidoControlador {

    public record Item(String productoId, BigDecimal ancho, BigDecimal alto, String unidad, Integer cantidad,
                       String opciones) {
    }

    public record NuevoPedido(String tipo, String entrega, String agencia, String direccion, String contacto,
                              String observaciones, List<Item> items) {
    }

    public record Cambios(String estado, String estadoCotizacion, BigDecimal total, String guia) {
    }

    private static final List<String> ESTADOS = List.of("Solicitud recibida", "Cotización en revisión",
            "Cotización enviada", "Pendiente de aprobación", "Diseño en revisión", "Diseño aprobado",
            "En fabricación", "Control de calidad", "Preparado para despacho", "Enviado", "Entregado");
    private static final List<String> ESTADOS_COTIZACION = List.of("Pendiente", "Aprobada", "Rechazada");
    private static final Map<String, BigDecimal> ENVIOS = Map.of(
            "Shalom", BigDecimal.valueOf(25), "Olva Courier", BigDecimal.valueOf(30), "Marvisur", BigDecimal.valueOf(28));
    /** Cuantos metros mide cada unidad. */
    private static final Map<String, BigDecimal> METROS = Map.of(
            "cm", new BigDecimal("0.01"), "m", BigDecimal.ONE, "in", new BigDecimal("0.0254"));

    private final PedidoRepositorio pedidos;
    private final CatalogoCliente catalogo;

    public PedidoControlador(PedidoRepositorio pedidos, CatalogoCliente catalogo) {
        this.pedidos = pedidos;
        this.catalogo = catalogo;
    }

    @PostMapping("/api/pedidos")
    public Pedido crear(@RequestBody NuevoPedido datos, JwtAuthenticationToken sesion) {
        boolean cotizacion = "COTIZACION".equals(datos.tipo());
        exigir(cotizacion || "PEDIDO".equals(datos.tipo()), "Tipo de solicitud no válido");
        exigir(datos.items() != null && !datos.items().isEmpty() && datos.items().size() <= 30, "No hay productos");

        Pedido pedido = new Pedido();
        pedido.setTipo(datos.tipo());
        // El cliente sale del token, nunca de lo que envia el navegador
        pedido.setCorreo(sesion.getName());
        pedido.setCliente(sesion.getToken().getClaimAsString("nombre"));
        pedido.setFecha(LocalDate.now(ZoneId.of("America/Lima")));
        pedido.setEstado(ESTADOS.get(0));
        pedido.setEstadoCotizacion(cotizacion ? "Pendiente" : null);
        pedido.setEntrega(texto(datos.entrega(), 100));
        pedido.setDireccion(texto(datos.direccion(), 500));
        pedido.setContacto(texto(datos.contacto(), 500));
        pedido.setObservaciones(texto(datos.observaciones(), 2000));

        BigDecimal total = BigDecimal.ZERO;
        for (Item item : datos.items()) {
            Detalle d = detalle(item, cotizacion);
            pedido.getDetalles().add(d);
            total = total.add(d.getSubtotal());
        }
        if ("Envío por agencia".equals(datos.entrega())) {
            exigir(datos.agencia() != null && ENVIOS.containsKey(datos.agencia()), "Agencia no válida");
            pedido.setAgencia(datos.agencia());
            if (total.signum() > 0) {
                total = total.add(ENVIOS.get(datos.agencia()));
            }
        }
        pedido.setTotal(total);
        return pedidos.save(pedido);
    }

    private Detalle detalle(Item item, boolean cotizacion) {
        exigir(item != null && item.productoId() != null, "Producto no válido");
        CatalogoCliente.ProductoCatalogo producto = catalogo.buscar(item.productoId());
        int cantidad = item.cantidad() == null ? 1 : item.cantidad();
        exigir(cantidad >= 1 && cantidad <= 10000, "Cantidad no válida");
        String unidad = item.unidad() == null ? "cm" : item.unidad();
        exigir(METROS.containsKey(unidad), "Unidad no válida");

        BigDecimal subtotal = BigDecimal.ZERO;
        if (producto.tarifa().signum() > 0) {
            exigir(medidaValida(item.ancho()) && medidaValida(item.alto()), "Revisa las medidas");
            BigDecimal factor = METROS.get(unidad);
            subtotal = item.ancho().multiply(factor)
                    .multiply(item.alto().multiply(factor))
                    .multiply(producto.tarifa())
                    .multiply(BigDecimal.valueOf(cantidad))
                    .setScale(2, RoundingMode.HALF_UP);
        } else {
            exigir(cotizacion, "Ese producto requiere una cotización");
        }

        Detalle d = new Detalle();
        d.setProductoId(producto.id());
        d.setNombre(producto.nombre());
        d.setAncho(item.ancho());
        d.setAlto(item.alto());
        d.setUnidad(unidad);
        d.setCantidad(cantidad);
        d.setOpciones(texto(item.opciones(), 2000));
        d.setSubtotal(subtotal);
        return d;
    }

    @GetMapping("/api/pedidos/mios")
    public List<Pedido> mios(JwtAuthenticationToken sesion) {
        return pedidos.findByCorreoOrderByIdDesc(sesion.getName());
    }

    @GetMapping("/api/admin/pedidos")
    public List<Pedido> todos() {
        return pedidos.findAllByOrderByIdDesc();
    }

    @PutMapping("/api/admin/pedidos/{id}")
    public Pedido actualizar(@PathVariable("id") Long id, @RequestBody Cambios cambios) {
        Pedido p = pedidos.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pedido no encontrado"));
        if (cambios.estado() != null) {
            exigir(ESTADOS.contains(cambios.estado()), "Estado no válido");
            p.setEstado(cambios.estado());
        }
        if (cambios.estadoCotizacion() != null) {
            exigir(ESTADOS_COTIZACION.contains(cambios.estadoCotizacion()), "Estado no válido");
            p.setEstadoCotizacion(cambios.estadoCotizacion());
        }
        if (cambios.total() != null) {
            exigir(cambios.total().signum() >= 0 && cambios.total().compareTo(new BigDecimal("1000000")) <= 0,
                    "Importe no válido");
            p.setTotal(cambios.total());
        }
        if (cambios.guia() != null) {
            exigir(cambios.guia().matches("[A-Za-z0-9-]{0,40}"), "La guía solo admite letras, números y guiones");
            p.setGuia(cambios.guia());
        }
        return pedidos.save(p);
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, String>> error(ResponseStatusException e) {
        return ResponseEntity.status(e.getStatusCode()).body(Map.of("mensaje", String.valueOf(e.getReason())));
    }

    private static boolean medidaValida(BigDecimal m) {
        return m != null && m.signum() > 0 && m.compareTo(new BigDecimal("100000")) <= 0;
    }

    private static String texto(String valor, int maximo) {
        if (valor == null) {
            return "";
        }
        return valor.length() > maximo ? valor.substring(0, maximo) : valor;
    }

    private static void exigir(boolean condicion, String mensaje) {
        if (!condicion) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, mensaje);
        }
    }
}
