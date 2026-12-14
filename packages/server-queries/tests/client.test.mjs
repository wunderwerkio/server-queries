import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useServerAction, useServerMutation } from "server-queries/client";
import { ServerQueryErr } from "server-queries/results";

for (const name of ["action", "mutation"]) {
  test(`${name} forwards errors and onMutate results`, async (t) => {
    const client = new QueryClient();
    t.after(() => client.clear());
    const failure = ServerQueryErr({ code: "rejected", title: "Rejected" });
    const input = { id: 1 };
    const context = { previous: 2 };
    const onError = t.mock.fn();
    const onSettled = t.mock.fn();
    const options = { onMutate: () => context, onError, onSettled };
    const request = t.mock.method(globalThis, "fetch", async () =>
      Response.json(failure),
    );

    let action, mutation;
    function Probe() {
      action = useServerAction(async () => failure, options);
      mutation = useServerMutation({ id: "save", type: "mutation" }, options);
      return null;
    }

    renderToString(
      createElement(QueryClientProvider, { client }, createElement(Probe)),
    );

    const hook = name === "action" ? action : mutation;
    await assert.rejects(hook.mutateAsyncNoTransition(input), {
      payload: failure.val,
    });
    assert.equal(onError.mock.callCount(), 1);
    assert.equal(onSettled.mock.callCount(), 1);
    const args = [failure.val[0], failure.val, input, context];
    assert.deepEqual(onError.mock.calls.at(-1).arguments, args);
    assert.deepEqual(onSettled.mock.calls.at(-1).arguments, [
      undefined,
      ...args,
    ]);
    if (name === "action") {
      assert.equal(request.mock.callCount(), 0);
      return;
    }
    const [path, init] = request.mock.calls[0].arguments;
    assert.equal(path, "/query/save");
    assert.equal(init.method, "POST");
    assert.equal(init.body, JSON.stringify(input));
  });
}
