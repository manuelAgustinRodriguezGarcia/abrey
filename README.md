# Terere - Next.js API App

App Next.js con API Routes para almacenar datos de tipo string usando SQLite.

## Instalación

```bash
npm install
```

## Desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

## API Endpoints

### GET /api/datos
Obtiene todos los datos almacenados.

### POST /api/datos
Guarda un nuevo dato.
```json
{
  "valor": "tu string aquí"
}
```

### GET /api/datos/[id]
Obtiene un dato específico por ID.

### PUT /api/datos/[id]
Actualiza un dato existente.
```json
{
  "valor": "nuevo valor"
}
```

### DELETE /api/datos/[id]
Elimina un dato por ID.

## Base de Datos

La aplicación usa SQLite (archivo `data.db`) que se crea automáticamente en la raíz del proyecto.

