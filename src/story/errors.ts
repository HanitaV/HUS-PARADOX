/** Error with a stable machine code. Messages are developer-facing ASCII only; the app maps codes to locale keys. */
export class StoryError extends Error {
  readonly code: string;
  constructor(code: string, message: string) {
    super(`${code}: ${message}`);
    this.name = 'StoryError';
    this.code = code;
  }
}

export function errorCode(err: unknown): string | null {
  return err instanceof StoryError ? err.code : null;
}
