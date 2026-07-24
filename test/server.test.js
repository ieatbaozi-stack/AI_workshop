import test from "node:test";
import assert from "node:assert/strict";

import { createApp } from "../src/server.js";

test("serves a severity selector in the ticket form", async () => {
  const app = createApp();
  const response = await app(new Request("http://localhost/"));
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /<select name="severity">/);
  assert.match(html, /value="critical"/);
});

test("creates a ticket with severity through the JSON API", async () => {
  const app = createApp();
  const response = await app(new Request("http://localhost/api/tickets", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      id: "T-3001",
      title: "Service unavailable",
      severity: "critical",
      openedAt: "2026-07-01T09:00:00Z",
    }),
  }));
  const ticket = await response.json();

  assert.equal(response.status, 201);
  assert.equal(ticket.severity, "critical");
});

test("rejects invalid severity through the JSON API", async () => {
  const app = createApp();
  const response = await app(new Request("http://localhost/api/tickets", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      id: "T-3001",
      title: "Service unavailable",
      severity: "urgent",
      openedAt: "2026-07-01T09:00:00Z",
    }),
  }));
  const result = await response.json();

  assert.equal(response.status, 400);
  assert.match(result.error, /severity/i);
});

test("lists tickets in severity and opening-time order", async () => {
  const app = createApp({ initialTickets: [
    { id: "low", title: "Low", severity: "low", openedAt: "2026-07-01T08:00:00Z" },
    { id: "critical", title: "Critical", severity: "critical", openedAt: "2026-07-01T10:00:00Z" },
    { id: "high-later", title: "High later", severity: "high", openedAt: "2026-07-01T11:00:00Z" },
    { id: "high-earlier", title: "High earlier", severity: "high", openedAt: "2026-07-01T09:00:00Z" },
  ] });

  const response = await app(new Request("http://localhost/api/tickets"));
  const tickets = await response.json();

  assert.deepEqual(
    tickets.map(({ id }) => id),
    ["critical", "high-earlier", "high-later", "low"],
  );
});
