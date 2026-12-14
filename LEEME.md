# Dolphin Graphic - Versión local

## Ejecutar (en este orden, esperando "Started" en cada uno)
| # | Clase | Puerto |
|---|-------|--------|
| 1 | EurekaServerApplication | 8761 |
| 2 | UsuariosApplication | 8081 |
| 3 | CatalogoApplication | 8082 |
| 4 | PedidosApplication | 8083 |
| 5 | GatewayApplication | 8080 |

Abrir **http://localhost:8080** (esperar unos 30 segundos tras el último). Si se ve el diseño antiguo, presionar Ctrl+F5.

Antes: en IntelliJ, File > Project Structure > SDK 17, y "Load Maven Project".
Base de datos: la misma `dolphin_graphic`. Las tablas y los 15 productos se crean solos.

Administrador: `admin@dolphin.com` / `Admin2026*`

## Qué hace cada parte
- eureka-server: directorio de los servicios.
- usuarios: registro, login y roles.
- catalogo: categorías, productos y precios (`data.sql` son los datos iniciales).
- pedidos: pedidos y cotizaciones; calcula el total en el servidor.
- gateway: entrada única; contiene la página (`resources/static`).
  - `conexion.js` une tu diseño con los servicios.

## Ver los pedidos en pgAdmin
    SELECT id, tipo, cliente, fecha, total, estado FROM pedidos;
    SELECT * FROM pedido_detalle;

## Diseño
- Bootstrap 5.3.3 incluido en el proyecto (`static/vendor`), modo nocturno.
- Colores: magenta #EC008C, amarillo #FFD100, negro y blanco. Letra Montserrat (necesita internet; sin él usa otra letra).
- `static/diseno.js`: inicio, ficha de producto, ingreso, contacto y pie de página.
- `static/dolphin.css`: estilos de marca. `static/img`: logo, fotos e iconos.
- Las fotos son referenciales (hechas con IA) y los neones son dibujos: cambiarlos por trabajos reales.
- El botón "Escríbenos" abre WhatsApp al 934 628 500. Comprobar que ese número sea correcto.

## Antes de compartir
La contraseña de PostgreSQL está en los `application.properties`: no subirlos a un repositorio público.

## Pendiente
- Subir archivos de diseño y aprobarlos (solo se guarda el nombre del archivo).
- Manual de usuario y versión en la nube.
- Confirmar con el profesor si acepta PostgreSQL (Zea mencionó MySQL).
- Los precios son de ejemplo.
