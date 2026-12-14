import type { z as legacy } from "zod/v3";
import type { z } from "zod/v4";
import { util } from "zod/v4/core";

import { ServerQueryErr } from "../results";
import type { JsonValue } from "../types";

/** Support both generations through their versioned entry points. */
export type Schema = z.ZodType<JsonValue> | legacy.ZodType<JsonValue>;
export type Output<T extends Schema> = T extends z.ZodType
  ? z.infer<T>
  : T extends legacy.ZodType
    ? legacy.infer<T>
    : never;

/** Preserve legacy metadata and extract only the type of a Zod 4 input. */
function metadata(issue: z.core.$ZodIssue | legacy.ZodIssue) {
  const expected =
    issue.code === "invalid_value"
      ? issue.values.map(String).join(" | ")
      : undefined;
  let received: unknown;
  if ("received" in issue) {
    received = issue.received;
  } else if (issue.code === "invalid_type") {
    received = util.getParsedType(issue.input);
  }

  return {
    reason: issue.code,
    expected: "expected" in issue ? issue.expected : expected,
    received,
  };
}

/** Normalize validation failures without logging raw Zod 4 issue inputs. */
export function validate(schema: Schema, input: unknown) {
  const result =
    "_zod" in schema
      ? schema.safeParse(input, { reportInput: true })
      : schema.safeParse(input);
  if (result.success) {
    return result;
  }

  const errors = result.error.issues.map((issue) => ({
    code: "validation_failed",
    title: "Validation failed",
    detail: issue.message,
    source: { pointer: issue.path.map(String).join(".") },
    meta: metadata(issue),
  }));

  // eslint-disable-next-line no-console
  console.error(
    "[Server Query] Validation failed:",
    errors.map(({ source }) => source.pointer),
  );
  return { success: false, error: ServerQueryErr(errors) } as const;
}
