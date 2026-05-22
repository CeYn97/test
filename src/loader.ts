import { XMLParser } from "fast-xml-parser";
import type { NewsItem, RenderContext, Rubrics } from "./types.js";

function fetchNewsByRubric(rubricUrl: string): Promise<string> {
    return fetch(rubricUrl, {
            headers: {
                "User-Agent":
                    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
                Accept: "application/rss+xml, application/xml, text/xml, */*",
            },
        })
        .then((response) => {
            if (!response.ok) {
                throw new Error("Некорректный ответ сервера");
            }
            return response.text();
        })
        .catch((error) => {
            console.error(`Ошибка при получении новостей по ${rubricUrl}`);
            throw error;
        });
}

function parseNewsByRubric(rawData: string): NewsItem[] {
    /**
     * Парсинг XML-данных с новостями.
     *
     * @privateRemarks
     * Для парсинга используется библиотека `fast-xml-parser`.
     * Атрибуты XML (например, url у enclosure) читаются
     * с префиксом "@_".
     *
     * @param rawData - сырая строка с xml.
     *
     * @returns массив новостей.
     */

    const parser = new XMLParser({
        ignoreAttributes: false,
        attributeNamePrefix: "@_",
    });

    const parsed = parser.parse(rawData) as {
        rss?: {
            channel?: {
                item?: unknown;
            };
        };
    };

    const rawItems = parsed.rss?.channel?.item;
    if (rawItems === undefined || rawItems === null) return [];

    type RawItem = Record<string, unknown>;
    const items: RawItem[] = Array.isArray(rawItems)
        ? (rawItems as RawItem[])
        : [rawItems as RawItem];

    return items.map((item) => {
        const enclosureRaw = item["enclosure"];
        let enclosure: string | undefined;
        if (typeof enclosureRaw === "object" && enclosureRaw !== null) {
            const url = (enclosureRaw as Record<string, unknown>)["@_url"];
            enclosure = typeof url === "string" ? url : undefined;
        }

        return {
            title: String(item["title"] ?? ""),
            link: String(item["link"] ?? ""),
            author: String(item["dc:creator"] ?? item["author"] ?? ""),
            description: String(item["description"] ?? ""),
            pubDate: String(item["pubDate"] ?? ""),
            enclosure,
        };
    });
}

function loadNewsByRubric(rubricUrl: string): Promise<NewsItem[]> {
    /**
     * Загрузка новостей по адресу рубрики.
     *
     * @param rubricUrl - ссылка на RSS-ленту рубрики.
     *
     * @returns массив новостей.
     */

    return fetchNewsByRubric(rubricUrl).then(parseNewsByRubric);
}

export async function load(rubricsOfInterest: Rubrics): Promise<RenderContext> {
    const news: RenderContext = {};

    for (const rubric of rubricsOfInterest) {
        news[rubric.title] = await loadNewsByRubric(rubric.link);
    }

    return news;
}
