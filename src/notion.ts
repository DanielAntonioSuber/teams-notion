import { Client } from '@notionhq/client';
import { config } from 'dotenv';

config();

const notion = new Client({ auth: process.env.NOTION_API_KEY || '' });
const databaseId = process.env.NOTION_DATABASE_ID!;

function levenshteinDistance(s1: string, s2: string): number {
    const len1 = s1.length;
    const len2 = s2.length;
    const matrix: number[][] = Array(len1 + 1).fill(null).map(() => Array(len2 + 1).fill(0));

    for (let i = 0; i <= len1; i++) {
        matrix[i]![0] = i;
    }
    for (let j = 0; j <= len2; j++) {
        matrix[0]![j] = j;
    }

    for (let i = 1; i <= len1; i++) {
        for (let j = 1; j <= len2; j++) {
            if (s1[i - 1] === s2[j - 1]) {
                matrix[i]![j] = matrix[i - 1]![j - 1] as number;
            } else {
                matrix[i]![j] = Math.min(
                    (matrix[i - 1]![j - 1] as number) + 1, // substitution
                    (matrix[i]![j - 1] as number) + 1,     // insertion
                    (matrix[i - 1]![j] as number) + 1      // deletion
                );
            }
        }
    }
    return matrix[len1]![len2] as number;
}

let cachedTitles: string[] | null = null;

async function getAllTaskTitles(): Promise<string[]> {
    if (cachedTitles !== null) return cachedTitles;

    const titles: string[] = [];
    let hasMore = true;
    let nextCursor: string | undefined = undefined;

    while (hasMore) {
        const response: any = await notion.dataSources.query({
            data_source_id: databaseId,
            ...(nextCursor ? { start_cursor: nextCursor } : {})
        });

        for (const page of response.results) {
            const titleProperty = page.properties?.["Name"]?.title;
            if (titleProperty && titleProperty.length > 0) {
                const titleText = titleProperty.map((t: any) => t.plain_text).join("");
                if (titleText) {
                    titles.push(titleText);
                }
            }
        }

        hasMore = response.has_more;
        nextCursor = response.next_cursor || undefined;
    }

    cachedTitles = titles;
    return titles;
}

export function addTaskToCache(title: string) {
    if (cachedTitles !== null) {
        cachedTitles.push(title);
    }
}

export async function checkTaskExists(taskTitle: string): Promise<boolean> {
    if (!databaseId) {
        throw new Error("NOTION_DATABASE_ID no está configurado en .env");
    }

    try {
        const existingTitles = await getAllTaskTitles();
        const normalizedInput = taskTitle.toLowerCase();

        for (const title of existingTitles) {
            if (levenshteinDistance(title.toLowerCase(), normalizedInput) <= 5) {
                return true;
            }
        }
        return false;
    } catch (error: any) {
        console.error(`[Notion] Error al verificar si la tarea "${taskTitle}" existe:`, error.body || error.message);
        throw error;
    }
}

export async function createNotionTask(taskTitle: string, taskDescription?: string, dueDate?: string) {
    if (!databaseId) {
        throw new Error("NOTION_DATABASE_ID no está configurado en .env");
    }

    try {
        const properties: any = {
            "Name": {
                // title es un arreglo de objetos text
                title: [
                    {
                        text: {
                            content: taskTitle,
                        },
                    },
                ],
            },
        };

        if (dueDate) {
            properties["Fecha"] = {
                date: {
                    start: dueDate,
                },
            };
            properties["Fecha de entrega"] = {
                date: {
                    start: dueDate,
                },
            };
        }

        properties["Tipo de energía"] = {
            select: {
                name: "Mental"
            }
        };

        properties["Tipo"] = {
            select: {
                name: "Escolar"
            }
        };

        const response = await notion.pages.create({
            parent: {
                // Según el ejemplo dado por el usuario, enviar directamente data_source_id en parent
                data_source_id: databaseId
            } as any,
            properties: properties,
        });

        console.log(`[Notion] Tarea creada: ${taskTitle}`);
        addTaskToCache(taskTitle);
        return response;
    } catch (error: any) {
        console.error(`[Notion] Error al crear la tarea "${taskTitle}":`, error.body || error.message);
        throw error;
    }
}
