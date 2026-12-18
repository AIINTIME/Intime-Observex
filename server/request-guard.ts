export class BodyTooLargeError extends Error {
  constructor() {
    super("Request body too large");
  }
}

/** Accept the request only when its Origin matches the host or an allowed origin. */
export function isSameOrigin(headers: Headers, allowedOrigins: string[]): boolean {
  if (headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = headers.get("origin");
  if (!origin) return false;
  let originHost: string;
  try {
    originHost = new URL(origin).host;
  } catch {
    return false;
  }
  const requestHost = headers.get("x-forwarded-host") ?? headers.get("host");
  return originHost === requestHost || allowedOrigins.includes(origin);
}

/** Read the body as text and stop as soon as it passes the byte limit. */
export async function readLimitedText(request: Request, maxBytes: number): Promise<string> {
  const declared = Number(request.headers.get("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes) throw new BodyTooLargeError();
  if (!request.body) return "";

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let received = 0;
  let text = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    received += value.byteLength;
    if (received > maxBytes) {
      await reader.cancel();
      throw new BodyTooLargeError();
    }
    text += decoder.decode(value, { stream: true });
  }
  return text + decoder.decode();
}
