import { z } from 'zod';

export const MAX_SOURCE_TEXT_LENGTH = 12000;
export const MAX_REQUEST_BYTES = 64 * 1024; // 64 KB cap for JSON body

export const AnalyzeRequestSchema = z.object({
  sourceText: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? 'sourceText is required.'
          : 'sourceText must be a string.',
    })
    .max(
      MAX_SOURCE_TEXT_LENGTH,
      `Client message exceeds maximum length of ${MAX_SOURCE_TEXT_LENGTH.toLocaleString()} characters.`
    )
    .refine((value) => value.trim().length > 0, {
      message: 'Please paste a non-empty client message to analyze.',
    }),
  mode: z.enum(['auto', 'live', 'demo_sample', 'fallback']).optional(),
});

export type AnalyzeRequestInput = z.infer<typeof AnalyzeRequestSchema>;

export interface ValidatedRequestResult {
  ok: true;
  data: AnalyzeRequestInput;
}

export interface InvalidRequestResult {
  ok: false;
  status: number;
  code: string;
  message: string;
}

export type RequestValidationOutcome =
  | ValidatedRequestResult
  | InvalidRequestResult;

/**
 * Validates raw HTTP request headers, body size, JSON syntax, and schema.
 * Critically: never trims or mutates `sourceText` so Stage 2 offset verification stays exact.
 */
export async function validateAnalyzeRequest(
  request: Request
): Promise<RequestValidationOutcome> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return {
      ok: false,
      status: 415,
      code: 'UNSUPPORTED_MEDIA_TYPE',
      message: 'Content-Type must be application/json.',
    };
  }

  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader);
    if (!Number.isNaN(declaredLength) && declaredLength > MAX_REQUEST_BYTES) {
      return {
        ok: false,
        status: 413,
        code: 'PAYLOAD_TOO_LARGE',
        message: 'Request payload exceeds the maximum allowed size.',
      };
    }
  }

  let rawBody: string;
  try {
    rawBody = await request.text();
  } catch {
    return {
      ok: false,
      status: 400,
      code: 'BODY_READ_ERROR',
      message: 'Unable to read request body.',
    };
  }

  if (Buffer.byteLength(rawBody, 'utf8') > MAX_REQUEST_BYTES) {
    return {
      ok: false,
      status: 413,
      code: 'PAYLOAD_TOO_LARGE',
      message: 'Request payload exceeds the maximum allowed size.',
    };
  }

  if (rawBody.trim().length === 0) {
    return {
      ok: false,
      status: 400,
      code: 'EMPTY_BODY',
      message: 'Request body must not be empty.',
    };
  }

  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawBody);
  } catch {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_JSON',
      message: 'Malformed JSON request body.',
    };
  }

  if (
    parsedJson === null ||
    typeof parsedJson !== 'object' ||
    Array.isArray(parsedJson)
  ) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_BODY_STRUCTURE',
      message: 'Request body must be a JSON object containing sourceText.',
    };
  }

  const validation = AnalyzeRequestSchema.safeParse(parsedJson);
  if (!validation.success) {
    const firstIssue = validation.error.issues[0];
    const message = firstIssue?.message ?? 'Invalid request payload.';
    const isTooLong = firstIssue?.code === 'too_big';
    return {
      ok: false,
      status: isTooLong ? 413 : 400,
      code: isTooLong ? 'INPUT_TOO_LONG' : 'VALIDATION_ERROR',
      message,
    };
  }

  return {
    ok: true,
    data: validation.data,
  };
}
