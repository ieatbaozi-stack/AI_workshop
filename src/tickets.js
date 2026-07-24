const severityRank = Object.freeze({ critical: 0, high: 1, medium: 2, low: 3 });

function normalizeSeverity(severity = "medium") {
  if (!(severity in severityRank)) {
    throw new Error(`invalid severity: ${severity}`);
  }
  return severity;
}

export function createTicket({ id, title, description = "", openedAt, severity }) {
  if (!id || !title || !openedAt) {
    throw new Error("id, title, and openedAt are required");
  }

  return {
    id,
    title,
    description,
    openedAt: new Date(openedAt).toISOString(),
    severity: normalizeSeverity(severity),
  };
}

export function orderQueue(tickets) {
  return [...tickets].sort((left, right) => {
    const severityDifference = severityRank[left.severity] - severityRank[right.severity];
    return severityDifference || new Date(left.openedAt) - new Date(right.openedAt);
  });
}
