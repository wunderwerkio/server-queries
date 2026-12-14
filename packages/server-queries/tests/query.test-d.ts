import { z } from "zod";
import { z as legacy } from "zod/v3";
import { serverQuery } from "server-queries/server";
import { useServerInfiniteQuery, useServerQuery } from "server-queries/client";
import { ServerQueryOk } from "server-queries/results";

const query = serverQuery(
  "list",
  z.object({ page: z.number() }),
  async (input) => ServerQueryOk(input.page),
);
const oldQuery = serverQuery(
  "list",
  legacy.object({ page: legacy.number() }),
  async (input) => ServerQueryOk(input.page),
);

type Equal<A, B> =
  (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2
    ? true
    : false;
type Check<T extends true> = T;
const options = { queryKey: ["list", 1], input: { page: 1 } };
const infinite = {
  queryKey: ["list"],
  initialPageParam: 1,
  getNextPageParam: (last: number) => last + 1,
  prepareQueryFn: (page: unknown) => ({ page: Number(page) }),
};
const queryData = useServerQuery(query, options).data;
const queryPages = useServerInfiniteQuery(query, infinite).data?.pages;
type queryChecks = [
  Check<Equal<typeof queryData, number | undefined>>,
  Check<Equal<typeof queryPages, number[] | undefined>>,
  Check<Equal<Parameters<typeof query.func>[0], { page: number }>>,
];
const oldQueryData = useServerQuery(oldQuery, options).data;
const oldQueryPages = useServerInfiniteQuery(oldQuery, infinite).data?.pages;
type oldQueryChecks = [
  Check<Equal<typeof oldQueryData, number | undefined>>,
  Check<Equal<typeof oldQueryPages, number[] | undefined>>,
  Check<Equal<Parameters<typeof oldQuery.func>[0], { page: number }>>,
];
