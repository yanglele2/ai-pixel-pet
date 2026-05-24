export interface OpenAIProxyConfig {
  apiBase: string;
}

export function getOpenAIProxyConfig(): OpenAIProxyConfig {
  return {
    apiBase: import.meta.env.VITE_OPENAI_API_BASE ?? "http://127.0.0.1:8787"
  };
}

export async function postJson<TResponse>(
  config: OpenAIProxyConfig,
  path: string,
  payload: unknown
): Promise<TResponse> {
  const response = await fetch(`${config.apiBase}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });
  const data: unknown = await response.json();

  if (!response.ok) {
    const message = isRecord(data) && typeof data.error === "string" ? data.error : `Proxy request failed with ${response.status}.`;
    throw new Error(message);
  }

  return data as TResponse;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
