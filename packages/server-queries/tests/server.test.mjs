import assert from "node:assert/strict";
import test from "node:test";
import { z } from "zod";
import { z as legacy } from "zod/v3";
import {
  serverAction,
  serverMutation,
  serverQuery,
} from "server-queries/server";
import { ServerQueryOk } from "server-queries/results";

for (const api of [legacy, z]) {
  const schema = api.object({ names: api.array(api.string().trim()) });
  const echo = async (data) => ServerQueryOk(data);
  const factories = {
    action: serverAction(schema, echo),
    mutation: serverMutation("save", schema, echo).func,
    query: serverQuery("list", schema, echo).func,
  };

  for (const [name, run] of Object.entries(factories)) {
    test(`${name} with Zod ${api === legacy ? 3 : 4}`, async () => {
      assert.deepEqual(
        await run({ names: [" Ada "] }),
        ServerQueryOk({ names: ["Ada"] }),
      );
      const result = await run({ names: [42] });
      assert.equal(result.err, true);
      assert.equal(result.val[0].code, "validation_failed");
      assert.equal(result.val[0].source.pointer, "names.0");
      assert.deepEqual(result.val[0].meta, {
        reason: "invalid_type",
        expected: "string",
        received: "number",
      });
    });
  }
}

test("received type follows preprocessing without exposing input", async () => {
  const run = serverAction(
    z.preprocess(() => 42, z.string()),
    ServerQueryOk,
  );
  const result = await run("private");
  assert.equal(result.val[0].meta.received, "number");
  assert.ok(!JSON.stringify(result).includes("private"));
});

test("literal expectations survive validation", async () => {
  const old = await serverAction(legacy.literal(42), ServerQueryOk)(1);
  const current = await serverAction(z.literal(42), ServerQueryOk)(1);
  assert.equal(old.val[0].meta.expected, 42);
  assert.equal(current.val[0].meta.expected, "42");
});
