# Teams to Notion Sync (Local OCR)

Este proyecto automatiza la creación de tareas en una base de datos de Notion a partir de capturas de pantalla de Microsoft Teams. Debido a restricciones de seguridad que bloquean el acceso a las APIs de Microsoft, esta herramienta utiliza **Reconocimiento Óptico de Caracteres (OCR) 100% local** mediante Tesseract.js.

## Características

- 🔒 **100% Privado y Local:** Tus imágenes y datos de tareas nunca se envían a servidores de terceros para procesamiento OCR.
- 📋 **Integración Directa con Notion:** Crea automáticamente las tareas extraídas directamente en tu base de datos conectada.
- 📅 **Extracción de Fechas:** Identifica y asigna las fechas de entrega ("Vence el...") de manera automática en la propiedad "Fecha" y "Fecha de entrega".
- 🏷️ **Categorización Automática:** Asigna propiedades por defecto a las nuevas tareas (Ej. Tipo de energía "Mental", Tipo "Escolar").

## Requisitos Previos

- [Node.js](https://nodejs.org/) (versión 16 o superior)
- Una cuenta de [Notion](https://notion.so) y una base de datos configurada para las tareas.

## Instalación

1. Clona el repositorio e instala las dependencias:
   ```bash
   npm install
   ```

2. Configura las variables de entorno. Copia el archivo de ejemplo para crear tu `.env`:
   ```bash
   cp .env.example .env
   ```

3. Modifica tu `.env` agregando tu Token de integración y el ID de tu base de datos de Notion. (Consulta el archivo \`INSTRUCCIONES.md\` para más detalles sobre cómo obtener estas credenciales).

## Uso

Toma una captura de pantalla de tus tareas de Teams (donde sea visible el nombre de la tarea y el texto de vencimiento) y guárdala en la carpeta del proyecto.

Ejecuta el script pasando el nombre de la imagen como argumento:

```bash
npx ts-node src/index.ts tu_captura.png
```

## Configuración de Notion Sugerida

La base de datos de Notion debe tener al menos las siguientes propiedades:
- **Name**: Propiedad de tipo \`title\`
- **Fecha**: Propiedad de tipo \`date\`
- **Fecha de entrega**: Propiedad de tipo \`date\`
- **Tipo de energía**: Propiedad de tipo \`select\` (con opción "Mental")
- **Tipo**: Propiedad de tipo \`select\` (con opción "Escolar")

Consulta \`notion_db_structure.md\` e \`INSTRUCCIONES.md\` para una configuración más detallada.
