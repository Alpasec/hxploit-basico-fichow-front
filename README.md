# Fichow Frontend

Frontend estatico de Fichow hecho con HTML, CSS y JavaScript vanilla. No usa npm.

## Ejecutar local simple

1. Crea tu `.env`:

```bash
copy .env.example .env
```

2. Edita si tu backend usa otra URL:

```txt
FICHOW_API_BASE_URL=http://localhost:8000/api/v1
```

3. Levanta el frontend:

```bash
python run.py
```

Abrir:

```txt
http://localhost:5173
```

`python run.py` genera `src/js/env.js` y levanta un servidor estatico con Python.

## Deploy en Vercel sin npm

El archivo `vercel.json` usa Python para generar una carpeta `dist`.

Configura en Vercel:

```txt
FICHOW_API_BASE_URL=https://tu-backend.onrender.com/api/v1
FICHOW_APP_NAME=Fichow
```

Tambien acepta:

```txt
VITE_API_BASE_URL=https://tu-backend.onrender.com/api/v1
VITE_APP_NAME=Fichow
```
