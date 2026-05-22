import { readFile } from "node:fs/promises";
import type { Rubrics } from "./types.js";

class FileNotFoundError extends Error {
    constructor(message: `Файл не найден: ${string}.json`) {
        super(message);
        this.name = "FileNotFoundError";
    }
}

export async function loadRubrics(): Promise<Rubrics> {
    /**
     * Осуществляет асинхронное чтение информации о рубриках из файла.
     *
     * @returns Промис, разрешающийся объектом с информацией о рубриках,
     * отклоняемый при возникновении ошибок загрузки, в том числе при
     * отсутствии файла
     *
     * @throws {@link FileNotFoundError}
     * Причина отклонения промиса в случае отсутствия файла
     *
     */

    const RUBRICS_PATH = new URL("./_rubrics.json", import.meta.url);

    try {
        const data = await readFile(RUBRICS_PATH, "utf-8");
        const parsed = JSON.parse(data) as { rubrics: Rubrics };
        return parsed.rubrics;
    } catch (error) {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === "ENOENT"
        ) {
            throw new FileNotFoundError("Файл не найден: _rubrics.json");
        }
        throw error;
    }
}
