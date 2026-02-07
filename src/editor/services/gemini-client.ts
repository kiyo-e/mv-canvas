import { GEMINI_DEFAULT_MODEL } from '../constants';

interface GeminiInlinePart {
  inlineData?: {
    mimeType?: string;
    data?: string;
  };
  inline_data?: {
    mime_type?: string;
    data?: string;
  };
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: GeminiInlinePart[];
    };
  }>;
}

export interface GeminiRequestPayload {
  apiKey: string;
  model?: string;
  prompt: string;
  imageBase64?: string;
  mimeType?: string;
}

export interface GeminiImageResult {
  imageBase64: string;
  mimeType: string;
}

export async function requestGeminiImage(payload: GeminiRequestPayload): Promise<GeminiImageResult> {
  const apiKey = payload.apiKey.trim();
  const model = (payload.model || GEMINI_DEFAULT_MODEL).trim();
  if (!apiKey) {
    throw new Error('Gemini API key is required.');
  }

  const parts: Array<Record<string, unknown>> = [];
  if (payload.imageBase64) {
    parts.push({
      inline_data: {
        mime_type: payload.mimeType || 'image/png',
        data: payload.imageBase64
      }
    });
  }
  parts.push({ text: payload.prompt || '' });

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ role: 'user', parts }],
      generationConfig: {
        responseModalities: ['TEXT', 'IMAGE']
      }
    })
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(text || 'Gemini request failed');
  }

  const data = (await response.json()) as GeminiResponse;
  const partsOut = data.candidates?.[0]?.content?.parts || [];
  const part = partsOut.find((entry) => entry.inlineData?.data || entry.inline_data?.data);
  const camelInline = part?.inlineData;
  const snakeInline = part?.inline_data;
  const imageBase64 = camelInline?.data || snakeInline?.data;
  const mimeType = camelInline?.mimeType || snakeInline?.mime_type || 'image/png';

  if (!imageBase64) {
    throw new Error('No image returned from Gemini');
  }

  return {
    imageBase64,
    mimeType
  };
}
