import {
  useMutation,
  type UseMutationOptions,
  type UseMutationResult,
} from "@tanstack/react-query";

/** Allow onMutate to return nothing without widening the public mutate functions. */
export function useCompatibleMutation<TData, TError, TVariables, TContext>(
  options: UseMutationOptions<TData, TError, TVariables, TContext | undefined>,
) {
  // The result's context and every per-call callback already include undefined.
  return useMutation(options) as UseMutationResult<
    TData,
    TError,
    TVariables,
    TContext
  >;
}
