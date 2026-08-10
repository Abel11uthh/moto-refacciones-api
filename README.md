# Moto Refacciones API para Render

API REST externa que publica el catálogo JSON utilizado por la Skill de Alexa. Incluye ocho productos, tres sucursales y cuatro servicios.

## Desplegar en Render

1. Sube esta carpeta a un repositorio de GitHub.
2. En Render selecciona **New > Web Service** y conecta el repositorio.
3. Configura:
   - Runtime: **Node**.
   - Build Command: `npm ci`.
   - Start Command: `npm start`.
   - Health Check Path: `/api/health`.
4. Selecciona la instancia deseada y crea el servicio.
5. Render entregará una URL similar a `https://moto-refacciones-api.onrender.com`.
6. Comprueba en el navegador:

```text
https://TU-SERVICIO.onrender.com/api/health
https://TU-SERVICIO.onrender.com/api/products
```

## Conectar Alexa

Abre `lambda/apiConfig.js` dentro de la Skill y sustituye la URL de ejemplo por el dominio que Render te proporcione. No agregues `/api` al final.

## Endpoints

- `GET /api/health`
- `GET /api/catalog`
- `GET /api/products`
- `GET /api/products?search=balatas`
- `GET /api/products/:id`
- `GET /api/stores`
- `GET /api/stores/:id`
- `GET /api/services`

La información se encuentra en `data/catalog.json`. Para actualizar productos, precios o existencias, modifica ese archivo y vuelve a desplegar el servicio.

## Importante sobre el plan gratuito

Las instancias gratuitas de Render pueden suspenderse después de un periodo sin solicitudes. La primera consulta posterior puede tardar más; para pruebas de Alexa conviene abrir `/api/health` antes de iniciar la demostración.
