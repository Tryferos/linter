import { afterEach, expect, it, vi } from "vitest";
import { notify } from "./notices.ts";

afterEach(() => {
  vi.restoreAllMocks();
});

it("writes each message once, on stderr", () => {
  const write = vi.spyOn(process.stderr, "write").mockReturnValue(true);
  notify("first");
  notify("second");
  notify("first");
  expect(write.mock.calls).toEqual([["@tstr/linter: first\n"], ["@tstr/linter: second\n"]]);
});
