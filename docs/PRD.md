# ServiceDesk Lite Severity

## Outcome

Support staff can record ticket severity in a local Node.js web application and
see urgent tickets first without losing opening-time order within the same
severity.

## Acceptance Criteria

1. `createTicket` defaults missing severity to `medium`.
2. Allowed values are `critical`, `high`, `medium`, and `low`.
3. Any other value is rejected.
4. The JSON API returns HTTP 400 with a severity error for invalid values.
5. Queue order uses severity first and `openedAt` as the tie-breaker.
6. The browser form offers all allowed values and the queue displays severity.
7. Existing tests, new domain and HTTP tests, lint, and the browser check pass.

## Boundaries

- Do not add dependencies.
- Do not mutate the input queue.
- Do not render ticket data as executable HTML.
- Keep the application local; do not deploy.
- Stop at a reviewed draft pull request; a person decides whether to merge.
