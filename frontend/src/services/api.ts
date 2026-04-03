import type { TranslateRequest, TranslateResponse } from "../types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3001";

export async function translateText(payload: TranslateRequest): Promise<TranslateResponse> {
  const response = await fetch(`${API_URL}/api/translate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "include",
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    throw new Error("Translation failed");
  }

  return (await response.json()) as TranslateResponse;
}
