import { test } from "node:test";
import assert from "node:assert/strict";
import handler, { validateLooks } from "../api/stylist.js";
import type { VercelRequest, VercelResponse } from "@vercel/node";
test("rejects invented, duplicate and empty garment IDs", () => {
  const valid = {
    looks: [
      { title: "Cena", explanation: "Con tus prendas.", garmentIds: ["mine"] },
    ],
  };
  assert.equal(validateLooks(valid, [{ id: "mine" }])[0].title, "Cena");
  for (const ids of [["someone-else"], [], ["mine", "mine"]])
    assert.throws(() =>
      validateLooks({ looks: [{ ...valid.looks[0], garmentIds: ids }] }, [
        { id: "mine" },
      ]),
    );
  assert.throws(() => validateLooks({ looks: [] }, [{ id: "mine" }]));
});
test("requires POST and reports unconfigured service without calling providers", async () => {
  let status = 0,
    body: unknown;
  const res = {
    setHeader: () => {},
    status: (s: number) => {
      status = s;
      return res;
    },
    json: (v: unknown) => {
      body = v;
      return res;
    },
  } as unknown as VercelResponse;
  await handler({ method: "GET", headers: {} } as VercelRequest, res);
  assert.equal(status, 405);
  const saved = process.env.OPENAI_API_KEY;
  delete process.env.OPENAI_API_KEY;
  try {
    await handler(
      {
        method: "POST",
        headers: {},
        body: { occasion: "Cena", audience: "Todos" },
      } as VercelRequest,
      res,
    );
    assert.equal(status, 503);
    assert.match(JSON.stringify(body), /configurar/);
  } finally {
    if (saved) process.env.OPENAI_API_KEY = saved;
  }
});
test("requires authentication before accessing an inventory", async () => {
  const old = {
    key: process.env.OPENAI_API_KEY,
    url: process.env.SUPABASE_URL,
    publish: process.env.SUPABASE_PUBLISHABLE_KEY,
  };
  Object.assign(process.env, {
    OPENAI_API_KEY: "test",
    SUPABASE_URL: "https://example.supabase.co",
    SUPABASE_PUBLISHABLE_KEY: "test",
  });
  let status = 0;
  const res = {
    setHeader: () => {},
    status: (s: number) => {
      status = s;
      return res;
    },
    json: () => res,
  } as unknown as VercelResponse;
  try {
    await handler(
      {
        method: "POST",
        headers: {},
        body: { occasion: "Cena", audience: "Todos" },
      } as VercelRequest,
      res,
    );
    assert.equal(status, 401);
  } finally {
    for (const [env, value] of Object.entries({
      OPENAI_API_KEY: old.key,
      SUPABASE_URL: old.url,
      SUPABASE_PUBLISHABLE_KEY: old.publish,
    })) {
      if (value) process.env[env] = value;
      else delete process.env[env];
    }
  }
});
