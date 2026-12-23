import { describeAiError } from '../../src/lib/aiErrors';

const http = (status: number, message: string) => ({
  code: 'fetch-error',
  message: `AI: Error fetching from https://firebasevertexai.googleapis.com/v1beta: [${status} ] ${message} (AI/fetch-error)`,
  customErrorData: { status },
});

describe('Thông báo lỗi AI', () => {
  it.each([
    [401, 'Firebase App Check token is invalid.', 'ai/app-check'],
    [403, 'The caller does not have permission', 'ai/not-enabled'],
    [429, 'Resource has been exhausted', 'ai/quota'],
    [503, 'The model is overloaded', 'ai/unavailable'],
    [404, 'Model not found', 'ai/unknown'],
  ])('HTTP %i không bị báo nhầm là lỗi mạng', (status, message, code) => {
    expect(describeAiError(http(status, message)).code).toBe(code);
  });

  it('mất mạng hoặc hết thời gian chờ mới là lỗi mạng', () => {
    const offline = { code: 'error', message: 'AI: Error fetching from https://x: Network request failed (AI/error)' };
    expect(describeAiError(offline).code).toBe('ai/network');
    expect(describeAiError({ name: 'AbortError', message: 'Aborted' }).code).toBe('ai/network');
  });

  it('lỗi lạ không làm app sập', () => {
    expect(describeAiError(undefined).code).toBe('ai/unknown');
  });
});
