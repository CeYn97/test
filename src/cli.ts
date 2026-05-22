import { checkbox } from "@inquirer/prompts";
import { loadRubrics } from "./storage.js";
import type { RubricItem, Rubrics } from "./types.js";

export async function getUserInput(): Promise<Rubrics> {
    /**
     * Интерактивный консольный ввод предпочтений.
     *
     * @remarks
     * Пользователь выбирает (множественный выбор)
     * интересующие его новостные рубрики из списка,
     * сформированного на основе данных из _rubrics.json.
     *
     * @returns промис, разрешающийся выбранными рубриками
     *
     */

    const rubrics = await loadRubrics();

    return await checkbox<RubricItem>({
        message: "Выберите интересующие рубрики",
        choices: rubrics.map((rubric) => ({
            name: rubric.title,
            value: rubric,
        })),
    });
}
