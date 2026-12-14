import { ServerQueryResult } from "../results";
import { ValidationError } from "../types";
import { Output, Schema, validate } from "./validation";

/**
 * Creates a server mutation with input validation.
 *
 * Creates a type-safe server mutation that validates input data against a schema
 * before executing the mutation logic.
 *
 * ### Key features:
 * - Validates input against Zod schema.
 * - Returns validation errors if input is invalid.
 * - Type-safe input and result handling.
 *
 * @param id - Unique identifier for the mutation.
 * @param schema - Zod schema to validate input against.
 * @param callback - Function containing mutation logic.
 */
export function serverMutation<
  TSchema extends Schema,
  TReturn extends PromiseLike<ServerQueryResult>,
>(
  id: string,
  schema: TSchema,
  callback: (input: Output<TSchema>) => TReturn,
): {
  id: string;
  type: "mutation";
  func: (input: Output<TSchema>) => Promise<Awaited<TReturn> | ValidationError>;
};

/**
 * Creates a server mutation without input.
 *
 * Creates a type-safe server mutation that executes mutation logic
 * without requiring any input data.
 *
 * ### Key features:
 * - No input validation needed.
 * - Type-safe result handling.
 *
 * @param id - Unique identifier for the mutation.
 * @param callback - Function containing mutation logic.
 */
export function serverMutation<TReturn extends PromiseLike<ServerQueryResult>>(
  id: string,
  callback: () => TReturn,
): {
  id: string;
  type: "mutation";
  func: () => Promise<Awaited<TReturn> | ValidationError>;
};

/**
 * Core implementation of the server mutation function.
 *
 * Creates a server mutation that optionally validates input data before
 * executing the mutation logic.
 *
 * ### Key features:
 * - Supports both input and no-input mutations.
 * - Validates input against schema if provided.
 * - Returns detailed validation errors.
 *
 * @param id - Unique identifier for the mutation.
 * @param schemaOrCallback - Zod schema for input validation or mutation function.
 * @param callback - Mutation function if schema is provided.
 */
export function serverMutation<TReturn extends PromiseLike<ServerQueryResult>>(
  id: string,
  schemaOrCallback: Schema | (() => PromiseLike<TReturn>),
  callback?: (data: unknown) => PromiseLike<TReturn>,
) {
  if (typeof schemaOrCallback === "function") {
    return {
      id,
      type: "mutation",
      func: () => schemaOrCallback(),
    };
  }

  return {
    id,
    type: "mutation",
    func: (input: unknown) => {
      const validationResult = validate(schemaOrCallback, input);
      if (!validationResult.success) {
        return validationResult.error;
      }

      return callback?.(validationResult.data);
    },
  };
}
