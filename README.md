# 🌋 El Volcán — Sistema de Venta y Distribución de Gas Licuado

Plataforma integral de comercio electrónico, gestión de inventario y logística de distribución con seguimiento GPS en vivo para **El Volcán**. Construida bajo una **arquitectura distribuida de microservicios con persistencia políglota** combinando **Oracle Autonomous Database (SQL / JPA / Flyway)** y **MongoDB Atlas (NoSQL / GeoJSON / TTL)** sobre **Java 17 / Spring Boot 3.4**, **Spring Cloud 2024**, **Docker Compose** y un **Frontend SPA en React 19 + Vite**, con zona horaria oficial unificada en **`America/Santiago`**.

---

## 🏗️ Arquitectura del Sistema

```mermaid
flowchart TB
    subgraph Frontend_Layer ["Frontend Local (React 19 + Vite 8 + Tailwind CSS 4)"]
        SPA["Cliente Web SPA (npm run dev · :5173)<br/>• Catálogo & Carrito<br/>• Seguimiento Cliente (Leaflet) y Consola Repartidor 3D (MapLibre GL)<br/>• Planificador de Rutas Óptimas & Panel Admin"]
    end

    subgraph Gateway_Discovery ["Enrutamiento y Descubrimiento (Docker Local)"]
        GW["Spring Cloud Gateway MVC<br/>:8080"]
        EUR["Eureka Service Registry<br/>:8761"]
    end

    subgraph SQL_Services ["Microservicios Transaccionales (Oracle SQL + Flyway)"]
        USU["ms-usuario :8081<br/>Usuarios, BCrypt & Roles"]
        INV["ms-inventario :8083<br/>Stock ACID & Movimientos"]
        PAG["ms-pago :8086<br/>Pasarela Webpay (BigDecimal)"]
    end

    subgraph NoSQL_Services ["Microservicios Documentales (MongoDB Atlas)"]
        AUTH["ms-auth :8082<br/>Sesiones JWT (TTL)"]
        CAT["ms-catalogo :8084<br/>Catálogo de Productos"]
        VEN["ms-venta :8085<br/>Pedidos, Alertas & GPS 2dsphere"]
    end

    subgraph Data_Layer ["Capa de Persistencia Políglota"]
        ORACLE[("Oracle Autonomous DB 26ai<br/>mTLS Wallet · 3 Esquemas Dedicados")]
        MONGO[("MongoDB Atlas<br/>el_volcan_db · TZ America/Santiago")]
    end

    SPA -->|REST / HTTP| GW
    GW <-->|Registro / Heartbeat| EUR
    GW --> USU & INV & PAG & AUTH & CAT & VEN

    AUTH -. OpenFeign .-> USU
    CAT -. OpenFeign .-> INV
    VEN -. OpenFeign .-> INV & CAT
    PAG -. OpenFeign .-> VEN

    USU & INV & PAG --> ORACLE
    AUTH & CAT & VEN --> MONGO
```

---

## 🛠️ Tecnologías Utilizadas

### 🔹 Backend & Persistencia Políglota (Docker Compose)
- **Java 17 & Spring Boot 3.4.0** con **Spring Boot Actuator** (`/actuator/health`) en los 8 servicios.
- **Spring Cloud 2024.0.0**: **Netflix Eureka Server**, **Spring Cloud Gateway MVC**, **OpenFeign** y **Spring Cloud LoadBalancer**.
- **Persistencia Relacional (Oracle ADB 26ai)**: **Spring Data JPA**, **ojdbc11 + oraclepki (mTLS Wallet)** y **Flyway** en `ms-usuario` (`ELVOLCAN_USUARIO`), `ms-inventario` (`ELVOLCAN_INVENTARIO` con `@Version`, bloqueo pesimista `FOR UPDATE` y FK real) y `ms-pago` (`ELVOLCAN_PAGO` con `NUMBER(12,2)` / `BigDecimal`).
- **Persistencia Documental (MongoDB Atlas)**: **Spring Data MongoDB** en `ms-catalogo`, `ms-venta` (pedidos embebidos, alertas en ruta e índices `2dsphere`) y `ms-auth` (sesiones JWT con índice TTL automático).
- **Seguridad**: **JJWT 0.12.6** (tokens firmados y revocación en logout/cambio de clave), **BCrypt** (`Spring Security Crypto`) y Wallet excluida de Git vía `.gitignore`.
- **Herramientas**: **MapStruct 1.5.5**, **Lombok 1.18.34**, **Springdoc OpenAPI 2.8.0 (Swagger UI)**, **Maven Wrapper (`mvnw`)** y **Docker Compose** con contenedores Alpine en `TZ=America/Santiago`.

### 🔹 Frontend Local (React 19 + Vite)
- **React 19 (`19.2.8`)**, **Vite 8 (`8.3.0`)**, **React Router DOM 7 (`7.18.4`)** y **Tailwind CSS 4 (`4.1.14`)**.
- **Leaflet (`1.9.4`) + MapLibre GL + CartoDB + OSRM**: Mapas interactivos y seguimiento sincronizado en vivo con `ms-venta`.
- **Calidad y Testing**: **Vitest 5.0**, **Testing Library** y **ESLint 10** (0 errores).

---

## 📂 Estructura del Repositorio

```text
ElVolcanDB/
├── backend/
│   ├── eureka-server/           # Registro de servicios Eureka (:8761)
│   ├── gateway-service/         # Spring Cloud Gateway MVC (:8080)
│   ├── ms-auth/                 # Autenticación, sesiones y JWT (:8082)
│   ├── ms-usuario/              # Usuarios, roles y BCrypt (:8081)
│   ├── ms-catalogo/             # Catálogo de cilindros y accesorios (:8084)
│   ├── ms-inventario/           # Stock y movimientos de bodega (:8083)
│   ├── ms-venta/                # Pedidos, seguimiento GPS en vivo y auditoría (:8085)
│   ├── ms-pago/                 # Pagos Webpay y reembolsos (:8086)
│   ├── mongodb/                 # Datos semilla JSON y script Atlas
│   ├── scripts/                 # Inicialización de esquemas Oracle y migración de datos
│   ├── docker-compose.yml       # Orquestador Docker local (TZ America/Santiago)
│   └── .env.example             # Plantilla de variables de entorno backend
├── frontend/
│   ├── src/                     # SPA React 19 (components, context, pages, service, __tests__)
│   ├── vite.config.js           # Servidor de desarrollo Vite (:5173) y Vitest
│   └── .env.example             # Plantilla VITE_API_URL y VITE_CARTO_API_KEY
├── .gitattributes               # Normalización de saltos de línea LF para contenedores Docker
├── .gitignore                   # Protección de credenciales y exclusiones
└── README.md                    # Documentación general del proyecto
```

---

## 🚀 Ejecución Local

### 1. Backend (Docker Compose)
```bash
cd backend
cp .env.example .env   # Configura MONGO_URI y credenciales ORACLE_*
# Descomprime tu Wallet de Oracle en backend/wallet/
docker compose up --build -d
```

### 2. Frontend (Vite)
```bash
cd frontend
npm install
npm run dev
```

Al levantar ambos entornos:
- **Frontend (Vite)**: `http://localhost:5173`
- **API Gateway**: `http://localhost:8080/api/v1`
- **Eureka Dashboard**: `http://localhost:8761`

### 3. Calidad y Pruebas del Frontend
```bash
cd frontend
npm run lint
npm test
```
