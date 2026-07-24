import test from "node:test";
import assert from "node:assert/strict";

import { createTicket, orderQueue } from "../src/tickets.js";

function ticket(id, severity, openedAt = "2026-07-01T09:00:00Z") {
  return createTicket({ id, title: id, severity, openedAt });
}

test("uses medium severity by default", () => {
  assert.equal(ticket("T-1").severity, "medium");
});

test("keeps an allowed explicit severity", () => {
  assert.equal(ticket("T-1", "high").severity, "high");
});

test("rejects an invalid severity", () => {
  assert.throws(() => ticket("T-1", "urgent"), /severity/);
});

test("orders the queue by severity", () => {
  const queue = [ticket("low", "low"), ticket("critical", "critical"), ticket("medium"), ticket("high", "high")];
  assert.deepEqual(orderQueue(queue).map(({ id }) => id), ["critical", "high", "medium", "low"]);
});

test("uses openedAt as a tie-breaker", () => {
  const later = ticket("later", "high", "2026-07-01T10:00:00Z");
  const earlier = ticket("earlier", "high", "2026-07-01T09:00:00Z");
  assert.deepEqual(orderQueue([later, earlier]).map(({ id }) => id), ["earlier", "later"]);
});
