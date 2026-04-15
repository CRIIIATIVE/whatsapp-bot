# Bot de WhatsApp para clinicas con Google Calendar

Este proyecto es un MVP estable para probar en tu negocio.

## Que hace

- Recibe mensajes desde WhatsApp Cloud API
- Lleva una conversacion guiada para tomar la cita
- Pide nombre, motivo, fecha y hora
- Valida si el horario esta libre
- Crea el evento en Google Calendar
- Guarda un registro local en `data/db.json`

## Flujo del paciente

1. El paciente escribe al WhatsApp
2. El bot responde y pide nombre
3. Luego pide motivo
4. Luego fecha `YYYY-MM-DD`
5. Luego hora `HH:MM`
6. Si el horario esta libre, crea la cita y confirma

## Requisitos

- Node.js 18 o superior
- Una app de Meta con WhatsApp Cloud API
- Un numero habilitado en WhatsApp Cloud API
- Un proyecto de Google Cloud con Calendar API activa
- Una service account con acceso al calendario

## Paso 1. Instalar dependencias

```bash
npm install
```

## Paso 2. Configurar variables de entorno

Copia `.env.example` a `.env` y completa los datos.

```bash
cp .env.example .env
```

## Paso 3. Compartir el calendario con la service account

Comparte tu Google Calendar con el correo de la service account:

- `GOOGLE_SERVICE_ACCOUNT_EMAIL`

Con permiso para crear eventos.

## Paso 4. Levantar el proyecto

```bash
npm run dev
```

## Paso 5. Exponerlo a internet

Para pruebas puedes usar ngrok:

```bash
ngrok http 3000
```

Luego usa la URL publica para configurar el webhook en Meta:

- Callback URL: `https://tu-url-publica/webhook`
- Verify Token: el valor de `WHATSAPP_VERIFY_TOKEN`

## Variables importantes

- `WHATSAPP_ACCESS_TOKEN`: token permanente o temporal de Meta
- `WHATSAPP_PHONE_NUMBER_ID`: id del numero de WhatsApp Cloud API
- `WHATSAPP_VERIFY_TOKEN`: token que tu eliges para verificar el webhook
- `GOOGLE_CALENDAR_ID`: normalmente `primary` o el email del calendario
- `GOOGLE_SERVICE_ACCOUNT_EMAIL`: correo de la cuenta de servicio
- `GOOGLE_PRIVATE_KEY`: clave privada completa con `\n`
- `CLINIC_TIMEZONE`: por ejemplo `America/Lima`

## Mensajes de prueba

Escribe al bot:

- `hola`
- `Juan Perez`
- `Audiometria general`
- `2026-04-20`
- `10:30`

## Que mejorar despues

- Base de datos real como PostgreSQL o Supabase
- Panel web para ver citas
- Recordatorios automaticos
- Cancelar o reprogramar
- IA para entender mensajes libres
- Multi-sede y multi-cliente

## Estructura

```text
src/
  server.js
  webhook.js
  services/
    booking.js
    calendar.js
    storage.js
    whatsapp.js
  utils/
    datetime.js
data/
  db.json
```

## Nota importante

Este MVP usa flujo guiado porque es mas estable para vender una primera version. Cuando valides que funciona en tu clinica, el siguiente paso es agregar IA para entender frases como:

- "quiero una cita manana a las 3"
- "soy Rosa y necesito una revision auditiva"

## Siguiente fase recomendada

- OpenAI API para entender lenguaje natural
- Base de datos multi-cliente
- Panel de administracion
- Plantillas para vender a otras clinicas
