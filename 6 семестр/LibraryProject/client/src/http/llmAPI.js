import { $authHost, $host } from "./index";

const DEFAULT_API_URL = "http://host.docker.internal:1234/v1/chat/completions";

export const generateSummary = async (bookId) => {
    const id = Number(bookId);
    const { data } = await $authHost.post("llm/summary", { bookId: id });
    return data;
};

export const semanticSearch = async (query) => {
    const { data } = await $authHost.post("llm/search", { query });
    return data;
};

export const fetchLlmSettings = async () => {
    const { data } = await $authHost.get("llm/settings");
    return data;
};

/** PUT /api/llm/settings — тело: { apiUrl, systemPrompt, model, apiKey } */
export const updateLlmSettings = async (payload) => {
    const { data } = await $authHost.put("llm/settings", payload);
    return data;
};

export { DEFAULT_API_URL };
