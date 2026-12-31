import { describe, expect, test } from "bun:test";
import { apiRequest } from "@/services/api-client";

describe("apiRequest HTTP 204 and error handling", () => {
  test("returns undefined cleanly for HTTP 204 No Content", async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(null, { status: 204 })) as unknown as typeof fetch;

    try {
      const result = await apiRequest<void>("/auth/verify", { method: "GET" });
      expect(result).toBeUndefined();
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  test("throws structured ApiError for non-OK JSON response", async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(JSON.stringify({ message: "Unauthorized", code: "AUTH_401" }), {
        status: 401,
        headers: { "content-type": "application/json" },
      })) as unknown as typeof fetch;

    try {
      let caught: { status?: number; code?: string } | null = null;
      try {
        await apiRequest("/auth/session");
      } catch (err) {
        caught = err as { status?: number; code?: string };
      }
      expect(caught?.status).toBe(401);
      expect(caught?.code).toBe("AUTH_401");
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});
