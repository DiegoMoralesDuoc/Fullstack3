# Fullstack3 — Proyecto (rama: sumativa-3)

Resumen
-------
Repositorio Fullstack3: aplicación fullstack con frontend en Angular (carpeta `frontend/`) y backend Java (Maven) en la raíz (contiene `pom.xml` y `src/`). Este README describe cómo iniciar rápido, ejecutar pruebas (incluyendo cobertura con Karma y SonarQube) y cómo dockerizar frontend y backend.

Estructura del repositorio
--------------------------
- frontend/        — Aplicación Angular (package.json, angular.json, src/)
- pom.xml          — Proyecto backend (Maven)
- src/             — Código fuente backend (Java/Spring u otro framework Java)

Requisitos
----------
- Node.js (16+ recomendado)
- npm (o yarn)
- Java 17+ (según configuración de pom.xml)
- Maven
- Docker y Docker Compose (si vas a dockerizar)
- SonarQube / SonarScanner (para análisis estático)

Inicio Rápido
-------------
1. Clonar la rama (si no lo has hecho):
   ```bash
   git clone --branch sumativa-3 https://github.com/DiegoMoralesDuoc/Fullstack3.git
   cd Fullstack3
   ```

2. Frontend (Angular)
   ```bash
   cd frontend
   npm install
   npm start
   ```
   - `npm install` instala las dependencias.
   - `npm start` ejecuta el servidor de desarrollo (equivalente a `ng serve` si está configurado en package.json).
   - Accede a la app en `http://localhost:4200/` (por defecto).

3. Backend (Maven/Java)
   ```bash
   # Desde la raíz del repo
   mvn clean package
   mvn spring-boot:run
   ```
   - `mvn clean package` compila y empaqueta la aplicación.
   - `mvn spring-boot:run` arranca la aplicación en modo desarrollo (si es Spring Boot).
   - Ajusta el puerto/config según `application.properties` o variables de entorno.

Dockerización
-------------
Ambas partes (frontend y backend) están preparadas para ser dockerizadas. A continuación ejemplos mínimos de Dockerfile y docker-compose.

Ejemplo: Dockerfile (frontend)
```dockerfile
# frontend/Dockerfile
FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build -- --output-path=./dist

FROM nginx:stable-alpine
COPY --from=builder /app/dist /usr/share/nginx/html
# Exponer puerto 80
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Ejemplo: Dockerfile (backend)
```dockerfile
# Dockerfile en la raíz (backend)
FROM eclipse-temurin:17-jdk-jammy AS build
WORKDIR /app
COPY pom.xml .
COPY src ./src
RUN mvn -B -f pom.xml -DskipTests package

FROM eclipse-temurin:17-jre-jammy
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java","-jar","/app/app.jar"]
```

Ejemplo: docker-compose (iniciar frontend + backend)
```yaml
version: '3.8'
services:
  backend:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - "8080:8080"
    environment:
      - SPRING_PROFILES_ACTIVE=prod

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    ports:
      - "4200:80"
    depends_on:
      - backend
```

Comandos Docker útiles:
```bash
# Construir imágenes
docker-compose build

# Levantar servicios
docker-compose up -d

# Ver logs
docker-compose logs -f
```

Pruebas
-------
Frontend (Karma + cobertura)
- Ejecutar tests unitarios con Karma:
  ```bash
  cd frontend
  ng test --watch=false
  ```
- Generar reporte de cobertura (Karma/Angular):
  ```bash
  ng test --watch=false --code-coverage
  ```
  Esto normalmente genera la carpeta `coverage/` dentro de `frontend/` con el informe HTML.

Integración con SonarQube
- Frontend:
  - Puedes usar SonarScanner (o SonarCloud) para analizar resultados y cobertura.
  - Ejemplo con sonar-scanner (desde la raíz o CI), ajusta propiedades:
    ```text
    sonar.projectKey=NombreProyecto
    sonar.sources=frontend/src
    sonar.tests=frontend/src
    sonar.javascript.lcov.reportPaths=frontend/coverage/lcov.info
    ```
  - Alternativamente subir resultados desde pipeline CI (ej. GitHub Actions) y configurar token y `sonar.host.url`.

- Backend (Java / Maven):
  - Para análisis con SonarQube desde local o CI usa el SonarScanner (CLI) — por ejemplo:
    ```bash
    npx sonar-scanner
    ```
  - Asegúrate de publicar los reportes de cobertura de pruebas unitarias (por ejemplo JaCoCo) y configurar `sonar.jacoco.reportPaths` o la propiedad correspondiente en la versión de Sonar/Maven usada.

Pruebas en CI
-------------
- Recomendado ejecutar:
  1. Tests unitarios frontend con generación de `lcov` (para Sonar).
  2. Tests unitarios backend (JUnit) con JaCoCo para cobertura.
  3. Ejecución de `npx sonar-scanner` o `mvn sonar:sonar` en el pipeline con variables seguras (token) en el pipeline.
- Para Karma en CI, usa ChromeHeadless y `--watch=false`.

Notas y recomendaciones
----------------------
- Ajusta puertos y variables de entorno según tus configuraciones locales / de producción.
- Si quieres que prepare los Dockerfiles / docker-compose o haga el commit del README en la rama `sumativa-3`, indícamelo y lo agrego.
- Para SonarQube, configura un proyecto en tu servidor Sonar y crea un token para usar en CI.

Licencia
--------
(Agregar información de licencia si aplica)

Contacto
--------
Diego Morales — https://github.com/DiegoMoralesDuoc
