import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import { server } from "./server";

console.log("setup loaded");

beforeAll(() =>
  server.listen({ onUnhandledRequest: "error" } as Parameters<typeof server.listen>[0])
);

afterEach(() => {
  cleanup();
  server.resetHandlers();
});

afterAll(() => server.close());