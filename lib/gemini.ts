const GEMINI_ENDPOINT =
  "https://generativelanguage.googleapis.com/v1beta/models";

const FALLBACK_MODELS = [
  "gemini-2.0-flash",
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite"
];

type GeminiResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        text?: string;
      }>;
    };
  }>;
  error?: {
    message?: string;
  };
};

type ModelListResponse = {
  models?: Array<{
    name: string;
    supportedGenerationMethods?: string[];
  }>;
};

function modelPath(model: string) {
  return model.startsWith("models/") ? model : `models/${model}`;
}

function isModelAvailabilityError(error: unknown) {
  if (!(error instanceof Error)) {
    return false;
  }

  return /not found|not supported|supported methods/i.test(error.message);
}

function isModelQuotaError(error: unknown) {
  if (!(error instanceof Error)) {
    return false;
  }

  return /quota exceeded|rate-limits|free_tier|limit:\s*0/i.test(error.message);
}

async function listGenerateContentModels(apiKey: string) {
  const response = await fetch(`${GEMINI_ENDPOINT}?key=${apiKey}`);
  const data = (await response.json()) as ModelListResponse;

  if (!response.ok) {
    return [];
  }

  return (
    data.models
      ?.filter((model) =>
        model.supportedGenerationMethods?.includes("generateContent")
      )
      .map((model) => model.name)
      .sort((a, b) => {
        const flashScore = Number(b.includes("flash")) - Number(a.includes("flash"));
        return flashScore || a.localeCompare(b);
      }) ?? []
  );
}

async function callGemini(apiKey: string, model: string, prompt: string) {
  const response = await fetch(
    `${GEMINI_ENDPOINT.replace(/\/models$/, "")}/${modelPath(
      model
    )}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: prompt }]
          }
        ],
        generationConfig: {
          temperature: 0.2,
          topP: 0.8
        }
      })
    }
  );

  const data = (await response.json()) as GeminiResponse;

  if (!response.ok) {
    throw new Error(
      data.error?.message || `Gemini request failed for model ${model}.`
    );
  }

  const text = data.candidates?.[0]?.content?.parts
    ?.map((part) => part.text ?? "")
    .join("")
    .trim();

  if (!text) {
    throw new Error(`Gemini model ${model} returned an empty response.`);
  }

  return text;
}

export async function generateWithGemini(prompt: string) {
  const apiKey = process.env.GEMINI_API_KEY;
  const configuredModel = process.env.GEMINI_MODEL;

  if (!apiKey) {
    throw new Error("Gemini API key missing. Set GEMINI_API_KEY in .env.");
  }

  const candidateModels = configuredModel
    ? [configuredModel]
    : [...FALLBACK_MODELS, ...(await listGenerateContentModels(apiKey))];

  let lastError: unknown;

  for (const model of Array.from(new Set(candidateModels))) {
    try {
      return await callGemini(apiKey, model, prompt);
    } catch (error) {
      lastError = error;

      if (
        configuredModel ||
        (!isModelAvailabilityError(error) && !isModelQuotaError(error))
      ) {
        break;
      }
    }
  }

  if (lastError instanceof Error) {
    throw lastError;
  }

  throw new Error("Gemini request failed. No generateContent model is available.");
}

export function extractOpportunityScore(content: string) {
  const match = content.match(/score\s*:\s*(10|[1-9])\b/i);
  return match ? Number(match[1]) : undefined;
}
