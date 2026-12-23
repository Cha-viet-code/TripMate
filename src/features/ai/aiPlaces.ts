import { getApp } from '@react-native-firebase/app';
import { GoogleAIBackend, Schema, getAI, getGenerativeModel } from '@react-native-firebase/ai';
import { describeAiError } from '../../lib/aiErrors';
import { appCheck } from '../../lib/firebase/appCheck';
import {
  buildPlacePrompt,
  parsePlaceSuggestions,
  TIME_SLOTS,
  type PlaceSuggestion,
  type SuggestionRequest,
} from '../../lib/placeSuggestions';
import type { Result } from '../../types/domain';

/**
 * Gọi Gemini qua Firebase AI Logic. Không có API key nào trong mã nguồn:
 * Firebase giữ key phía máy chủ và xác thực app bằng cấu hình Firebase và App Check.
 */
export const PLACE_MODEL = 'gemini-3.1-flash-lite';

const placeSchema = Schema.object({
  properties: {
    places: Schema.array({
      items: Schema.object({
        properties: {
          name: Schema.string(),
          area: Schema.string(),
          description: Schema.string(),
          bestTime: Schema.enumString({ enum: [...TIME_SLOTS] }),
          estimatedCostVnd: Schema.integer(),
        },
      }),
    }),
  },
});

let model: ReturnType<typeof getGenerativeModel> | null = null;
function placeModel() {
  model ??= getGenerativeModel(getAI(getApp(), { backend: new GoogleAIBackend(), appCheck }), {
    model: PLACE_MODEL,
    generationConfig: {
      responseMimeType: 'application/json',
      responseSchema: placeSchema,
      temperature: 0.7,
    },
  });
  return model;
}

export async function suggestPlaces(request: SuggestionRequest): Promise<Result<PlaceSuggestion[]>> {
  try {
    const result = await placeModel().generateContent(buildPlacePrompt(request));
    const places = parsePlaceSuggestions(result.response.text());
    if (places.length === 0) {
      return { ok: false, code: 'ai/empty', message: 'AI không đưa ra được gợi ý phù hợp. Thử đổi sở thích rồi gợi ý lại.' };
    }
    return { ok: true, data: places };
  } catch (err) {
    if (__DEV__) {
      console.warn('Gọi AI thất bại:', err);
    }
    return describeAiError(err);
  }
}
