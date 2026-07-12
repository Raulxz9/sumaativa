# Sumaativa - Plataforma Premium de Gestión de Tareas y Clima

**Sumaativa** es una aplicación web completa desarrollada como caso de estudio. Este documento sirve como una **guía detallada de evaluación**, diseñada para que cualquier persona pueda verificar punto por punto que todos los requerimientos técnicos y de negocio han sido cumplidos a cabalidad, indicando exactamente en qué archivo se encuentra la evidencia.

---

## 📋 Guía de Verificación de Requerimientos

A continuación, se detalla cómo se cumplió cada requerimiento y **dónde revisarlo** dentro del código fuente.

### 1. Aplicación de un Flujo de Trabajo y Control de Versiones
- **Cómo se cumplió:** Se utilizó un flujo de trabajo iterativo utilizando **Git**. El proyecto contiene su directorio `.git` con el historial de commits. Se aplicaron buenas prácticas separando configuraciones sensibles y cachés mediante un archivo `.gitignore`.
- **Dónde verificarlo:** 
  - Ejecuta `git log` en la terminal para ver el historial de commits (ej: "feat: complete application with frontend, backend, security and tests").
  - Revisa el archivo `.gitignore` en la raíz del proyecto.

### 2. Arquitectura de Software y Patrones de Diseño
- **Cómo se cumplió (Arquitectura en Capas / MVC):** Se separó estrictamente la responsabilidad del código. No hay consultas SQL dentro del HTML ni dentro de los controladores.
- **Dónde verificarlo:**
  - **Front Controller:** `public/index.php` intercepta todas las peticiones y las enruta.
  - **Controllers:** `src/Controllers/` (contiene la lógica de las peticiones HTTP).
  - **Models:** `src/Models/` (objetos simples que representan a las tablas).
- **Cómo se cumplieron los Patrones de Diseño:**
  - **Singleton (Instancia Única):** Verifica el archivo `src/Config/Database.php` (línea 8 y 29). Garantiza que solo exista una única conexión a la base de datos para no saturar el servidor.
  - **Repository Pattern:** Verifica `src/Repositories/UserRepository.php`. Este patrón aísla las consultas SQL de la lógica de negocio. El controlador no sabe cómo se guardan los datos, solo le pide al "Repositorio" que lo haga.
  - **Inyección de Dependencias:** En los constructores de los controladores (ej. `TaskController.php`) se inyectan las clases repositorio.

### 3. Mecanismos de Seguridad
- **Cómo se cumplió:** La aplicación no guarda contraseñas en texto plano, protege contra ataques de inyección y utiliza tokens criptográficos.
- **Dónde verificarlo:**
  - **Autenticación JWT (JSON Web Tokens):** Revisa `src/Utils/JwtUtil.php`. El backend genera un token encriptado tras un login exitoso y lo exige en cada petición subsiguiente. 
  - **Evidencia de bloqueo:** Intenta acceder a `http://localhost:8080/api/tasks` desde el navegador (sin estar logueado). Recibirás un error `{"message": "Token no proveído."}` (Verificado en `TaskController.php`).
  - **Hashing de contraseñas:** Revisa `src/Controllers/AuthController.php` (línea 33). Se usa `password_hash($data['password'], PASSWORD_BCRYPT)` para encriptar irreversiblemente.
  - **Inyección SQL:** Revisa `src/Repositories/TaskRepository.php` (línea 16). Se usan *Prepared Statements* (`bindParam`) de PDO, lo que imposibilita la inyección de código malicioso en la base de datos.

### 4. WEB Services de Terceros
- **Cómo se cumplió:** La aplicación consulta en tiempo real una API pública del clima llamada **Open-Meteo**.
- **Dónde verificarlo:** 
  - Revisa el archivo `src/Services/WeatherService.php`. Verás que utiliza `curl` para comunicarse vía servidor con `api.open-meteo.com`.
  - **Geolocalización:** Revisa `public/app.js` (función `initGeolocation`). Al entrar al Dashboard, el Frontend usa el GPS o la IP del navegador para sacar las coordenadas del usuario y se las envía al backend para traer un clima exacto.

### 5. WEB Services Propios (API REST)
- **Cómo se cumplió:** Se construyó una API RESTful propia desde cero en PHP que responde en formato JSON (no devuelve HTML).
- **Dónde verificarlo:**
  - En `public/index.php` se pueden ver todas las rutas registradas:
    - `POST /api/login` y `/api/register`
    - `GET, POST, PUT, DELETE /api/tasks` (CRUD completo de tareas).
    - `GET /api/weather`

### 6. Buenas Prácticas de Programación (Clean Code)
- **Cómo se cumplió:** Código estandarizado, estructurado y modularizado. 
- **Dónde verificarlo:**
  - Todo el backend utiliza espacios de nombres (`namespace App\...`) cumpliendo con el estándar **PSR-4**. 
  - Se utiliza `Composer` (`composer.json` y `vendor/autoload.php`) para cargar automáticamente los archivos sin tener que hacer cientos de `require_once`.

### 7. Esquema de Pruebas Seleccionado (Unit Testing)
- **Cómo se cumplió:** Se implementó **PHPUnit**, el estándar de la industria para pruebas en PHP.
- **Dónde verificarlo:** 
  - Revisa la carpeta `tests/` y el archivo `JwtUtilTest.php`. 
  - Este script evalúa automáticamente que el generador de tokens de seguridad funcione correctamente y rechace tokens falsos. 
  - Para ver la prueba correr exitosamente y demostrar que el código es robusto, ejecuta: `docker exec sumaativa-web-1 ./vendor/bin/phpunit tests`

### 8. Diseño UI/UX Premium (Frontend)
- **Cómo se cumplió:** La aplicación es una "Single Page Application" construida con Vanilla JavaScript y CSS avanzado (Tema Monocromático).
- **Dónde verificarlo:**
  - Entra a la aplicación y prueba el botón superior derecho de **Modo Claro / Modo Oscuro**. Todo cambia sin recargar la página gracias a variables de CSS en `public/style.css`.
  - Agrega o elimina una tarea y observa la **animación fluida** y las notificaciones emergentes (Toasts) en la esquina derecha.

### 9. Aplicación Contenerizada
- **Cómo se cumplió:** Todo el servidor, la versión exacta de PHP, las librerías y la base de datos MySQL están empaquetadas en Docker, de modo que "funciona en mi máquina y en cualquier otra".
- **Dónde verificarlo:** 
  - Revisa el `Dockerfile` (configura Apache, PHP 8.2 y Composer).
  - Revisa el `docker-compose.yml` (crea un contenedor para el servidor web y otro para la Base de Datos, conectándolos por red interna).

---

## 🚀 Cómo Iniciar la Aplicación para el Evaluador

Si eres el encargado de evaluar o verificar el proyecto, solo sigue estos **2 pasos** (Asegúrate de tener Docker abierto en tu PC y cualquier programa como XAMPP apagado para evitar conflictos de puerto 80):

**PASO 1: Levantar los servidores**
Abre una terminal en esta carpeta y ejecuta:
```bash
docker-compose up -d --build
```
*(Espera un par de minutos a que descargue MySQL y PHP).*

**PASO 2: Ingresar a la App**
Abre tu navegador de internet y entra a:
**http://localhost:8080**

### Flujo recomendado para el Evaluador:
1. Crea una cuenta en la pestaña "Registro".
2. Inicia sesión.
3. Acepta el permiso de Ubicación (para verificar que el **Web Service de terceros** del clima te da datos reales de tu ciudad).
4. Prueba el botón del **Modo Oscuro** arriba a la derecha.
5. Agrega un par de tareas, marcalas completadas y bórralas, notando las notificaciones y micro-animaciones (para comprobar el CRUD del **Web Service Propio**).
