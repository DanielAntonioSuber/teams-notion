# Manual de Configuración de Credenciales

Para que este script funcione y pueda leer tus tareas desde una captura de pantalla (imagen) y copiarlas a Notion, necesitas configurar tu base de datos y la llave de Notion en el archivo `.env`.

Dado que tu organización bloquea el acceso a las APIs de Microsoft, este proyecto fue rediseñado para usar **Reconocimiento Óptico de Caracteres (OCR) 100% local**. Esto significa que solo tomas una captura de tus tareas, se la pasas al script, y la computadora extraerá el texto sin necesidad de conectarse a Teams ni enviar tus imágenes a ninguna inteligencia artificial en la nube.

---

## 1. Obtener Credenciales de Notion API

La configuración de Notion es sencilla y solo requiere tu propia cuenta.

### Paso 1: Crear la Integración
1. Ve a la página de integraciones de Notion: [https://www.notion.so/my-integrations](https://www.notion.so/my-integrations)
2. Inicia sesión con la cuenta de Notion *en la que quieres guardar las tareas*.
3. Haz clic en el botón de la izquierda **"+ Nueva integración"** (New integration).
4. Elige el **Espacio de trabajo** adecuado, dale un nombre (ej. `Teams Sync`) y opcionalmente ponle un logo.
5. Haz clic en **"Guardar"** o **"Enviar"**.
6. Notion revelará un **"Secreto de integración interno"** (Internal Integration Secret). Cópialo.
   * Pega este valor en tu archivo `.env` en la variable `NOTION_API_KEY`. (Empieza normalmente con `secret_...`).

### Paso 2: Crear / Obtener la Base de Datos
1. Ve a tu Notion.
2. Crea una página nueva y añade una tabla que sirva como "Base de datos" (escribe `/tabla` o `/base de datos` y elige la versión con página completa o en línea).
3. Asegúrate de que la primera columna de tipo `Title` se llame **"Name"**. (El script automáticamente creará la tarea usando esta columna).

### Paso 3: Conectar la Integración a tu Base de Datos (¡MUY IMPORTANTE!)
*Si te saltas este paso, la API de Notion dirá que no encuentra la base de datos.*
1. Abre tu base de datos de Notion en pantalla completa.
2. Haz clic en el menú contextual de los **tres puntitos (`...`)** en la esquina superior derecha.
3. Desplázate hacia abajo y haz clic en **"Añadir conexión"** (Add connections).
4. Busca y selecciona la integración que acabas de crear en el Paso 1 (ej. `Teams Sync`). Confirma la conexión.

### Paso 4: Obtener el ID de la Base de Datos
1. Con la base de datos de Notion abierta en tu navegador (o usa la opción "Copiar enlace de vista" si estás en la app de escritorio).
2. Analiza el enlace (URL). Se verá algo así:
   `https://www.notion.so/tusubdominio/1234567890abcdef1234567890abcdef?v=...`
3. El ID de tu base de datos consta de los **32 caracteres** que están **antes** del signo de interrogación `?` y **después** del nombre del espacio de trabajo. En el ejemplo de arriba, el ID es `1234567890abcdef1234567890abcdef`.
   * Cópialo y pégalo en tu archivo `.env` en la variable `NOTION_DATABASE_ID`.

---

## Uso del Script

Una vez que tengas tu `.env` con las **2 variables** de Notion en orden, toma una captura de pantalla de tus tareas de Teams (idealmente donde se vea la lista de tareas con el texto "Vence el...") y guárdala en la carpeta del proyecto.

Ejecuta el script pasándole la ruta de la imagen:

```bash
npx ts-node src/index.ts tu_captura.png
```

El script analizará tu imagen, extraerá los nombres y fechas de vencimiento, y los subirá directamente a tu base de datos de Notion.
