import assert from "node:assert/strict";
import { test } from "node:test";
import { createApi } from "../src/worker/api";

const mockEnv = {
  DB: {} as D1Database,
  SITE_STAGE: "local",
  WINDSEED_ACCOUNT_ORIGIN: "https://windseed.app",
};

test("empty-body POST /api/account/logout passes 415 guard and cross-origin POST is rejected with 403", async () => {
  const api = createApi();
  const logoutRes = await api.request(
    new Request("https://pressgannet.windseed.app/api/account/logout", {
      method: "POST",
      headers: { Origin: "https://pressgannet.windseed.app" },
    }),
    undefined,
    mockEnv,
  );
  assert.notEqual(logoutRes.status, 415);
  assert.equal(logoutRes.status, 200);

  const crossRes = await api.request(
    new Request("https://pressgannet.windseed.app/api/account/logout", {
      method: "POST",
      headers: { Origin: "https://evil.example.com" },
    }),
    undefined,
    mockEnv,
  );
  assert.equal(crossRes.status, 403);
});
