import { HttpErrorResponse, HttpResourceRef } from '@angular/common/http';

/** What a health check component displays after a ping. */
export interface PingResult {
  /** True for a 2xx response. */
  ok: boolean;
  /** HTTP status, or undefined when the backend didn't answer. */
  status: number | undefined;
  /** Raw response body, or "Backend unreachable" when the backend didn't answer. */
  body: string;
}

/** Reads the result of a ping. Returns undefined before the first ping and while loading. */
export function toPingResult(
  response: HttpResourceRef<string | undefined>,
): PingResult | undefined {
  const error = response.error();
  if (error instanceof HttpErrorResponse && error.status > 0) {
    return { ok: false, status: error.status, body: error.error ?? '' };
  }
  if (error) {
    return { ok: false, status: undefined, body: 'Backend unreachable' };
  }
  return response.hasValue()
    ? { ok: true, status: response.statusCode(), body: response.value() }
    : undefined;
}
