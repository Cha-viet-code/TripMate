import { getApp } from '@react-native-firebase/app';
import { GoogleAIBackend, Schema, getAI, getGenerativeModel } from '@react-native-firebase/ai';
import {
  buildPlacePrompt,
  parsePlaceSuggestions,
  TIME_SLOTS,
  type PlaceSuggestion,
  type SuggestionRequest,
} from '../../lib/placeSuggestions';
import type { Result } from '../../types/domain';
import { appCheck } from '../../lib/firebaseAppCheck';

/**
 * Gọi Gemini qua Firebase AI Logic. Không có API key nào trong mã nguồn:
 * Firebase giữ key phía máy chủ và xác thực app bằng cấu hình Firebase (và App Check nếu bật).
 */
export const PLACE_MODEL = 'gemini-3.5-flash-lite';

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
  model ??= getGenerativeModel(
    getAI(getApp(), {
      backend: new GoogleAIBackend(),
      appCheck: appCheck,
      useLimitedUseAppCheckTokens: true,
    }),
    {
      model: PLACE_MODEL,
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: placeSchema,
        temperature: 0.7,
      },
    },
  );

  return model;
}

function aiFailure(err: unknown): Result<never> {
  const code = String((err as { code?: string })?.code ?? '');
  const msg = String((err as { message?: string })?.message ?? '');
  if (/network|fetch|timeout/i.test(code + msg)) {
    return { ok: false, code: 'ai/network', message: 'Không kết nối được AI. Kiểm tra mạng rồi thử lại.' };
  }
  if (/quota|429|resource.exhausted/i.test(code + msg)) {
    return { ok: false, code: 'ai/quota', message: 'AI đang quá tải hoặc hết lượt miễn phí hôm nay. Thử lại sau ít phút.' };
  }
  if (/app.?check|permission|403|api-not-enabled/i.test(code + msg)) {
    return {
      ok: false,
      code: 'ai/not-enabled',
      message: 'Dự án Firebase chưa cho phép gọi AI. Kiểm tra Firebase AI Logic (và App Check) trong Firebase Console.',
    };
  }
  return { ok: false, code: 'ai/unknown', message: 'AI chưa trả lời được. Hãy thử lại.' };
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
    const error = err as {
      name?: unknown;
      code?: unknown;
      message?: unknown;
    };

    console.error('[TripMate AI] request failed', {
      name: String(error?.name ?? ''),
      code: String(error?.code ?? ''),
      message: String(error?.message ?? '').replace(
        /[0-9a-f]{8}-[0-9a-f-]{27,}/gi,
        '[REDACTED]',
      ),
    });
    const fullMessage = String(error?.message ?? '');
for (let i = 0; i < fullMessage.length; i += 150) {
  console.warn(
    `[TripMate AI DETAIL ${i}]`,
    fullMessage.slice(i, i + 150),
  );
}

    return aiFailure(err);
  }
}
