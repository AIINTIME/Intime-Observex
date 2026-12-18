import { setupServer } from "msw/node";
import { handlers } from "./handlers";

/** Node side of the same handlers, for unit tests. */
export const server = setupServer(...handlers);
