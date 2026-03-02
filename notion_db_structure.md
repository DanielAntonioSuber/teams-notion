# Estructura de la Base de Datos en Notion

He consultado la estructura leyendo una tarea existente. Aquí están las propiedades encontradas y sus nombres exactos (respetando mayúsculas/minúsculas):

## Propiedades encontradas en la vista conectada ("Tareas"):

| Nombre de la Propiedad (Exactamente igual que en Notion) | Tipo de Propiedad (Ej. Title, Rich Text, Date, Select, Status, etc.) | Valor Actual en Tarea de Ejemplo / Notas |
| :--- | :--- | :--- |
| **Name** | `title` | Identificador principal (Ej: "Tarea 1") |
| **Estado** | `status` | Ej: "Done" |
| **Fecha de entrega** | `date` | - |
| **Fecha** | `date` | - |
| **Prioridad** | `select` | Ej: "Alta" |
| **Duración  aprox min** | `select` | Ej: "10min" *(Nota: tiene doble espacio y espacio final)* |
| **Tipo** | `select` | - |
| **Tipo de energía** | `select` | Ej: "Ligera" |
| **Proyecto** | `relation` | - |
| **Objetivos** | `relation` | - |
| **Sub-item** | `relation` | - |
| **Parent item** | `relation` | - |
| **ID** | `unique_id` | - |

---

## Información adicional

* **ID del Data Source (Vista original conectada)**: `2c82bf6d-6068-80e6-af9b-000b601e42c2` (Aunque podemos consultarlo a través del ID en `.env` usando `dataSources.query`).
* Múltiples relaciones (Projecto, Objetivos, items anidados).
