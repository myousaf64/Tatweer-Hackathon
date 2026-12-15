import { test } from "node:test";
import assert from "node:assert/strict";
import { DEMAND, DROP, split } from "./split.ts";

const total = (r: ReturnType<typeof split>) => r.allocations.reduce((n, a) => n + a.qty, 0) + r.shortfall;
const qty = (r: ReturnType<typeof split>, id: string) => r.allocations.find((a) => a.supplierId === id)?.qty ?? 0;

test("first split fills 10 kg and gives the drop farm a share", () => {
  const r = split();
  assert.equal(total(r), DEMAND);
  assert.equal(r.shortfall, 0);
  assert.ok(qty(r, DROP) > 0);
});

test("drop moves the share to a backup farm and keeps the total", () => {
  const before = split();
  const r = split(DROP);
  assert.equal(qty(r, DROP), 0);
  assert.equal(total(r), DEMAND);
  assert.equal(r.moved, qty(before, DROP));
  const backup = r.allocations.filter((a) => !before.allocations.some((b) => b.supplierId === a.supplierId));
  assert.equal(backup.length, 1);
});

test("split does not mutate between calls", () => {
  split(DROP);
  assert.deepEqual(split(), split());
});
