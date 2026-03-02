import Tesseract from 'tesseract.js';

export interface ExtractedTask {
    title: string;
    dueDate: string;
    course: string;
    points?: string;
}

export async function extractTextFromImage(imagePath: string): Promise<string> {
    console.log(`Starting OCR on ${imagePath}... this might take a few seconds.`);
    // tesseract.js is totally offline and local
    const result = await Tesseract.recognize(
        imagePath,
        'spa+eng', // Supporting Spanish and English languages
        {
            logger: m => {
                if (m.status === 'recognizing text') {
                    process.stdout.write(`\rProgress: ${(m.progress * 100).toFixed(2)}%`);
                }
            }
        }
    );
    console.log('\nOCR Complete!');
    return result.data.text;
}

export function parseTasksFromText(rawText: string): ExtractedTask[] {
    console.log('Parsing text into structured tasks...');
    const tasks: ExtractedTask[] = [];
    const lines = rawText.split('\n').map(l => l.trim()).filter(l => l.length > 0);

    // Teams Assignments have a relatively consistent structure when listed
    // Usually:
    // [Date context like "2 mar lunes"] (Optional but common)
    // Title
    // Vence el [time/date]
    // Course Name
    // [Points] (Optional, sometimes on the right side)

    let currentDateContext: Date | null = null;
    const currentYear = new Date().getFullYear();

    // Mapeo de meses en español
    const monthMap: { [key: string]: number } = {
        'ene': 0, 'feb': 1, 'mar': 2, 'abr': 3, 'may': 4, 'jun': 5,
        'jul': 6, 'ago': 7, 'sep': 8, 'oct': 9, 'nov': 10, 'dic': 11
    };

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i] || '';

        // Detectar si la línea es un encabezado de fecha, ej: "2 mar lunes"
        const dateHeaderMatch = line.toLowerCase().match(/^(\d{1,2})\s+([a-z]{3,})/);
        if (dateHeaderMatch && dateHeaderMatch[1] && dateHeaderMatch[2]) {
            const day = parseInt(dateHeaderMatch[1], 10);
            const monthStr = dateHeaderMatch[2].substring(0, 3); // Tomar solo 3 primeras letras (mar, ene, etc.)

            if (monthMap[monthStr] !== undefined) {
                currentDateContext = new Date(currentYear, monthMap[monthStr], day);
            }
        }

        // Look for the "Vence el" string which is a strong indicator of a task block
        if (line.toLowerCase().includes('vence el') || line.toLowerCase().includes('due')) {
            // The line before is usually the title
            let title = (i > 0 ? lines[i - 1] : 'Untitled Task') || 'Untitled Task';

            // Clean up title: Remove leading symbols from icons and trailing "10 puntos"
            title = title.replace(/^[^a-zA-Z]+/, ''); // Removes starting garbage like ". ==] " or "| "
            title = title.replace(/\s*\d+\s*puntos?$/i, '').trim();

            // Extracción y parseo de hora para Notion (Formato ISO 8601)
            let parsedDate = undefined;
            const dueDateText = line; // e.g. "Vence el 13:30" or "Vence el 23:59"

            // Buscar si hay una hora en la línea (Ej: "23:59" o "13:30")
            const timeMatch = dueDateText.match(/(\d{1,2}:\d{2})/);
            if (timeMatch && timeMatch[1]) {
                const timeString = timeMatch[1];
                const parts = timeString.split(':');
                const hours = parseInt(parts[0] || '0', 10);
                const minutes = parseInt(parts[1] || '0', 10);

                let targetDate: Date;

                if (currentDateContext) {
                    // Si encontramos un encabezado de fecha antes ("2 mar lunes"), usamos esa fecha
                    targetDate = new Date(currentDateContext);
                    targetDate.setHours(hours, minutes, 0, 0);
                } else {
                    // Comportamiento fallback si no hubo encabezado de fecha
                    targetDate = new Date();
                    targetDate.setHours(hours, minutes, 0, 0);

                    // Si la hora ya pasó hoy (ej. son las 15:00 y la tarea dice 13:30), 
                    // para evitar enviarla en el pasado, asumimos que es para mañana
                    if (targetDate.getTime() < new Date().getTime()) {
                        targetDate.setDate(targetDate.getDate() + 1);
                    }
                }

                // Formato ISO 8601 compatible con Notion API: YYYY-MM-DDTHH:mm:ss.sssZ
                parsedDate = targetDate.toISOString();
            }

            // The line after is usually the course
            let course = 'Unknown Course';
            if (i + 1 < lines.length) {
                course = lines[i + 1] || 'Unknown Course';
            }

            tasks.push({
                title,
                dueDate: parsedDate || dueDateText, // Enviamos el formato ISO si lo logramos parsear
                course
            });
        }
    }

    return tasks;
}
