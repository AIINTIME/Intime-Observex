import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

let started: Promise<unknown> | null = null;

/** Starts the Mock Service Worker once. The dashboard waits for this before it asks for data. */
export function startMocks(): Promise<unknown> {
  started ??= setupWorker(...handlers).start({ onUnhandledFrame: "bypass", quiet: true, serviceWorker: { url: "/mockServiceWorker.js" } });
  return started;
}
