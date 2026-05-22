import { fileURLToPath } from "node:url";
import ejs from "ejs";
import puppeteer from "puppeteer";
import type { RenderContext } from "./types.js";

function renderMarkup(context: RenderContext): Promise<string> {
    /**
     * Рендерит информацию о новостях по рубрикам в html-строку по шаблону.
     *
     * @privateRemarks
     * Для шаблонизации используется библиотека `ejs`.
     * Промисификация ejs.renderFile: в коллбэке проверяем
     * наличие ошибки и отклоняем либо разрешаем промис.
     *
     * @param context - объект с данными о новостях.
     *
     * @returns сгенерированную строку с HTML
     */

    const mainTemplatePath = fileURLToPath(new URL("./_template.ejs", import.meta.url));

    return new Promise((resolve, reject) => {
        ejs.renderFile(mainTemplatePath, { context }, (error: Error | null, html: string) => {
            if (error) {
                reject(error);
            } else {
                resolve(html);
            }
        });
    });
}

function generateFilename(): string {
    /**
     * Генерирует имя pdf-файла для сохранения.
     *
     * @remarks
     * Имя файла имеет вид `vedomosti_yyyy_mm_dd_hh.pdf`
     *
     */

    const now = new Date();
    const yyyy = now.getFullYear().toString();
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const dd = String(now.getDate()).padStart(2, "0");
    const hh = String(now.getHours()).padStart(2, "0");

    return `vedomosti_${yyyy}_${mm}_${dd}_${hh}.pdf`;
}

export async function save(context: RenderContext) {
    /**
     * Сохраняет html-контент в pdf-файл формата A4.
     *
     * @privateRemarks
     * Для сохранения используется библиотека `puppeteer`:
     * открывается браузер, создаётся страница, наполняется
     * html-содержимым и сохраняется в pdf-формат.
     *
     * @param context - объект с данными о новостях для выгрузки.
     *
     */

    const pathToSaveFile = generateFilename();

    try {
        const htmlContent = await renderMarkup(context);
        const browser = await puppeteer.launch();

        const page = await browser.newPage();
        await page.setContent(htmlContent, { waitUntil: "networkidle2" });
        await page.pdf({ path: pathToSaveFile, format: "A4" });

        await browser.close();

        console.log(`Файл сохранён: ${pathToSaveFile}`);
    } catch (error) {
        console.error(error);
    }
}
