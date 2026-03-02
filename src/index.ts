import { config } from 'dotenv';
import { extractTextFromImage, parseTasksFromText } from './ocr';
import { createNotionTask, checkTaskExists } from './notion';

// Cargar variables de entorno
config();

async function main() {
    console.log("Iniciando extracción de tareas desde imagen a Notion...");

    // Tomar la ruta de la imagen desde los argumentos de la línea de comandos
    const imagePath = process.argv[2];

    if (!imagePath) {
        console.error("Por favor, proporciona la ruta de la imagen como argumento. Ejemplo: npx ts-node src/index.ts ./captura.png");
        process.exit(1);
    }

    try {
        const text = await extractTextFromImage(imagePath);

        console.log("\n--- Texto Extraído ---");
        console.log(text);
        console.log("----------------------\n");

        const tasks = parseTasksFromText(text);

        console.log(`Se encontraron ${tasks.length} tareas válidas en la imagen.`);

        for (const task of tasks) {
            const finalTitle = task.course !== 'Unknown Course' ? `[${task.course}] ${task.title}` : task.title;

            const exists = await checkTaskExists(finalTitle);
            if (exists) {
                console.log(`La tarea "${finalTitle}" ya existe en Notion. Saltando...`);
                continue;
            }

            // Solo pasamos task.course como description si tuviéramos un campo en el esquema para eso (que no existe)
            console.log(`Sincronizando: ${finalTitle}...`);
            await createNotionTask(finalTitle, undefined, task.dueDate);
        }

        console.log("\nProceso completado exitosamente.");
    } catch (error) {
        console.error("Error durante el proceso:", error);
    }
}

main();
