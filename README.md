# 🐬 Dolphin Graphic

Plataforma web de marketing industrial y solicitudes gráficas. Permite explorar un catálogo de productos (impresiones, letreros y neón LED), configurar medidas y opciones, solicitar cotizaciones, registrar pedidos y hacer seguimiento de su estado.

> Proyecto académico del curso **Gestión de Tecnologías de Información**.

![Java](https://img.shields.io/badge/Java-17-orange)
![Spring Boot](https://img.shields.io/badge/Spring%20Boot-Microservicios-brightgreen)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-5432-blue)
![Maven](https://img.shields.io/badge/Maven-Multimódulo-red)

---

## Tabla de contenido

1. [Características](#características)
2. [Arquitectura](#arquitectura)
3. [Tecnologías](#tecnologías)
4. [Estructura del repositorio](#estructura-del-repositorio)
5. [Requisitos previos](#requisitos-previos)
6. [Instalación y ejecución](#instalación-y-ejecución)
7. [Configuración](#configuración)
8. [Roles y seguridad](#roles-y-seguridad)
9. [Estados de un pedido](#estados-de-un-pedido)
10. [Límites conocidos](#límites-conocidos)
11. [Documentación](#documentación)
12. [Equipo](#equipo)

---

## Características

- **Catálogo** de 3 categorías y 15 productos iniciales, con búsqueda, filtro y ordenamiento.
  - Impresiones
  - Letreros y estructuras
  - Neón LED
- **Ficha de producto** con configuración de medidas, cantidad y opciones.
- **Carrito** y **asistente de cotización** paso a paso.
- **Registro e inicio de sesión** de clientes con autenticación mediante JWT.
- **Panel del cliente** y **seguimiento de pedidos** por código.
- **Panel administrativo** para gestionar pedidos, cotizaciones, estados y tarifas.
- Información de **contacto y envíos**.

---

## Arquitectura

El proyecto es una solución **Maven multimódulo** con cinco aplicaciones Spring Boot que se comunican mediante Eureka y un Gateway.

| Módulo | Responsabilidad | Puerto |
|---|---|---|
| `eureka-server` | Registro y descubrimiento de servicios. | 8761 |
| `usuarios` | Registro, autenticación, roles y datos de usuario. | 8081 |
| `catalogo` | Consulta de categorías y productos; actualización administrativa de tarifas. | 8082 |
| `pedidos` | Registro y consulta de pedidos/cotizaciones; actualización administrativa de estados. | 8083 |
| `gateway` | Punto de entrada web, recursos estáticos y enrutamiento de las rutas `/api`. | 8080 |

```
Navegador ──► Gateway :8080 ──► usuarios  :8081 ─┐
                  │          ├► catalogo  :8082 ─┼─► PostgreSQL :5432
                  │          └► pedidos   :8083 ─┘
                  └──► Eureka :8761 (descubrimiento de servicios)

pedidos ──► catalogo   (valida producto y calcula detalles)
```

---

## Tecnologías

- Java 17
- Spring Boot (MVC, Data JPA, Security, OAuth2 Resource Server, Validation)
- Spring Cloud (Eureka Server/Client, Gateway Server WebMVC)
- PostgreSQL
- Maven
- Interfaz web (HTML, CSS y JavaScript) servida desde el Gateway

---

## Estructura del repositorio

```
dolphin-graphic/
├── base-de-datos/     # Script para crear la base (crear_base.sql)
├── catalogo/          # Servicio de catálogo (incluye data.sql con datos iniciales)
├── eureka-server/     # Registro de servicios
├── gateway/           # Entrada HTTP y interfaz web
├── pedidos/           # Servicio de pedidos y cotizaciones
├── usuarios/          # Servicio de usuarios y autenticación
└── pom.xml            # POM raíz (agregador de los cinco módulos)
```

---

## Requisitos previos

| Componente | Versión / nota |
|---|---|
| Sistema operativo | Windows 64 bits (procedimiento preparado para Windows) |
| Java JDK | 17 |
| IntelliJ IDEA | Edición gratuita (o cualquier IDE con soporte Maven) |
| Maven | Integrado en IntelliJ o instalación local compatible |
| PostgreSQL | Instalación local, puerto 5432 |
| pgAdmin 4 | Recomendado |
| Navegador | Actualizado, con JavaScript habilitado |
| Puertos libres | 5432, 8080, 8081, 8082, 8083 y 8761 |

---

## Instalación y ejecución

### 1. Obtener el código

```bash
git clone https://github.com/2023207043est-hue/dolphin-graphic.git
cd dolphin-graphic
```

### 2. Crear la base de datos

Cree una base vacía llamada `dolphin_graphic`, desde pgAdmin 4 o ejecutando `base-de-datos/crear_base.sql` conectado a la base `postgres`:

```sql
CREATE DATABASE dolphin_graphic;
```

Las tablas se crean automáticamente al iniciar los servicios y el catálogo se carga desde `catalogo/src/main/resources/data.sql`.

### 3. Configurar las credenciales

Edite el `application.properties` de `usuarios`, `catalogo` y `pedidos` (ver [Configuración](#configuración)).

### 4. Abrir el proyecto

Abra la **carpeta raíz** `dolphin-graphic` en IntelliJ IDEA (no una subcarpeta), establezca el SDK en Java 17 y espere a que Maven descargue las dependencias.

### 5. Iniciar los servicios (en este orden)

| Orden | Clase principal | Puerto |
|---|---|---|
| 1 | `EurekaServerApplication` | 8761 |
| 2 | `UsuariosApplication` | 8081 |
| 3 | `CatalogoApplication` | 8082 |
| 4 | `PedidosApplication` | 8083 |
| 5 | `GatewayApplication` | 8080 |

### 6. Verificar

- Eureka: <http://localhost:8761> → deben aparecer los servicios registrados.
- Plataforma: <http://localhost:8080> → debe cargar el catálogo.
- Pruebe registrarse, iniciar sesión y crear una solicitud de cotización.

---

## Configuración

> ⚠️ **Este repositorio es público.** No suba contraseñas reales, la clave JWT ni la clave administrativa. Mantenga en el repositorio únicamente valores de ejemplo.

**Base de datos** (en `usuarios`, `catalogo` y `pedidos`):

```properties
spring.datasource.url=jdbc:postgresql://localhost:5432/dolphin_graphic
spring.datasource.username=postgres
spring.datasource.password=SU_CONTRASEÑA_LOCAL
```

**Eureka** (en los cuatro servicios cliente):

```properties
eureka.client.service-url.defaultZone=http://localhost:8761/eureka
```

**Seguridad:**

- `app.jwt.secreto` debe ser **idéntico** en `usuarios`, `catalogo` y `pedidos`.
- `app.admin.correo` y `app.admin.clave` definen la cuenta administrativa inicial (se crea una sola vez, en el primer arranque de `usuarios`). Cambie la clave antes de entregar o exponer el sistema.

---

## Roles y seguridad

| Rol | Permisos principales |
|---|---|
| `CLIENTE` | Acceso a endpoints protegidos y consulta de sus propios pedidos. |
| `ADMIN` | Acceso a `/api/admin/**`: consultar todos los pedidos, actualizar estados y cotizaciones, cambiar tarifas. |

- Rutas públicas: `/api/auth/**` y `/api/catalogo/**`.
- Las demás rutas requieren un token JWT válido.

---

## Estados de un pedido

1. Solicitud recibida
2. Cotización en revisión
3. Cotización enviada
4. Pendiente de aprobación
5. Diseño en revisión
6. Diseño aprobado
7. En fabricación
8. Control de calidad
9. Preparado para despacho
10. Enviado

---

## Límites conocidos

- La configuración está preparada para ejecución **local** (`localhost`); un despliegue en otra máquina requiere ajustar direcciones, firewall y servicios.
- El formulario de contacto es demostrativo: no envía mensajes a ningún correo ni CRM.
- Los archivos de diseño elegidos en la cotización **no se suben al servidor**; solo se guardan sus nombres en las observaciones.
- Las integraciones con transportistas (Shalom, Olva Courier, Marvisur) **no son conexiones oficiales**.
- La pasarela de pago no está implementada.
- Los precios y tarifas cargados son datos de ejemplo y deben validarse antes de un uso comercial real.

---

## Documentación

Manuales completos del sistema (versión 1.0, diciembre de 2026):

- **Manual de Instalación** – preparación del entorno y puesta en marcha.
- **Manual de Configuración** – conexiones, puertos, seguridad y datos.
- **Manual de Uso** – guía para visitantes, clientes y administradores.

---

## Equipo

| Integrante |
|---|
| Condori Pari Ronal Ivan |
| Kenedy Ivan Huanacani Laura |
| Zea Mamani Willy Omar |
| Alexander Coaquira Paccori Alexander |

**Docente:** Dr. Roel Dante Gómez Apaza
**Curso:** Gestión de Tecnologías de Información
