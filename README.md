# API y app de mascotas virtuales

Proyecto fullstack según el PRD: **Express + Mongoose + MongoDB** y frontend estático en `public/`.

## Requisitos en Windows

- **Node.js** (LTS recomendado): [https://nodejs.org/](https://nodejs.org/)
- **MongoDB** en ejecución en tu máquina (por defecto el proyecto usa `127.0.0.1:27017`)

### MongoDB en Windows (resumen)

1. Descarga **MongoDB Community Server** desde [https://www.mongodb.com/try/download/community](https://www.mongodb.com/try/download/community) e instálalo.
2. Durante la instalación, deja marcada la opción para instalar **MongoDB as a Service** (servicio de Windows), así arranca solo al encender el PC.
3. Comprueba que el servicio está en marcha: **Servicios** (`services.msc`) → busca **MongoDB** → estado **En ejecución**.

Si prefieres Docker y tienes Docker Desktop:

```powershell
docker run -d --name mongo-mascotas -p 27017:27017 mongo:7
```

## Puesta en marcha

1. Abre **PowerShell** o **CMD** en la carpeta del proyecto (donde está `package.json`).

2. Crea el archivo de entorno (puedes copiar el ejemplo):

   ```powershell
   Copy-Item .env.example .env
   ```

   Edita `.env` si tu MongoDB usa otra URI o puerto. Por defecto:

   - `PORT=3000`
   - `MONGODB_URI=mongodb://127.0.0.1:27017/mascotas_virtuales`

3. Instala dependencias (solo la primera vez):

   ```powershell
   npm install
   ```

4. Arranca el servidor en modo desarrollo (recarga al guardar cambios en `index.js` y demás):

   ```powershell
   npm run dev
   ```

   Para producción local sin recarga automática:

   ```powershell
   npm start
   ```

5. Abre el navegador en **http://localhost:3000** (o el puerto que hayas puesto en `PORT`).

## API (resumen)

| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/pets` | Lista mascotas (admite filtros opcionales en query) |
| `POST` | `/pets` | Crea una mascota (JSON: `name`, `species`, `mood`, `age`, `notes` opcional) |
| `PUT` | `/pets/:id` | Actualiza campos enviados (`notes` también) |
| `DELETE` | `/pets/:id` | Elimina la mascota |

### Filtros en `GET /pets`

Todos son opcionales y se combinan con lógica **Y** (AND):

| Query | Ejemplo | Comportamiento |
|-------|---------|----------------|
| `search` | `?search=luna` | Coincidencia parcial **insensible a mayúsculas** en `name`, `species` o `notes` |
| `mood` | `?mood=Feliz` | Estado de ánimo exacto |
| `species` | `?species=gato` | Especie parcial, insensible a mayúsculas |

Ejemplo combinado: `GET /pets?search=arena&mood=Tranquilo&species=perro`

Ejemplo de cuerpo para `POST /pets`:

```json
{
  "name": "Luna",
  "species": "Gato",
  "mood": "Feliz",
  "age": 2,
  "notes": "Le gusta el rascador junto a la ventana."
}
```

Puedes probar la API con **Postman**, **Thunder Client** (VS Code) o `curl`.

## Problemas frecuentes

- **Error al conectar MongoDB** al iniciar: el servicio de Mongo no está levantado o la URI en `.env` no coincide con tu instalación (host, puerto o nombre de base de datos).
- **El puerto 3000 está en uso**: cambia `PORT` en `.env` a otro valor (por ejemplo `3001`) y reinicia el servidor.
- **La página carga pero no aparecen mascotas / mensaje de error**: revisa la consola del servidor y que MongoDB acepte conexiones en la misma URI que configuraste.

## Estructura del proyecto

```
controllers/   # Lógica de la API
models/        # Esquema Mongoose
routes/        # Rutas Express
public/        # Frontend (index.html, style.css, script.js)
index.js       # Entrada del servidor
```

El PRD no incluye autenticación ni despliegue en la nube; este repositorio sigue ese alcance.
