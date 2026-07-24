const form = document.querySelector("#ticket-form");
const formStatus = document.querySelector("#form-status");
const ticketList = document.querySelector("#ticket-list");
const refreshButton = document.querySelector("#refresh-button");

function renderTicket(ticket) {
  const item = document.createElement("li");
  const heading = document.createElement("strong");
  const severity = document.createElement("span");
  const details = document.createElement("p");

  heading.textContent = `${ticket.id} — ${ticket.title}`;
  severity.className = `severity severity-${ticket.severity}`;
  severity.textContent = ticket.severity;
  details.textContent = `${ticket.description || "No description"} · ${new Date(ticket.openedAt).toLocaleString()}`;
  item.append(heading, severity, details);
  return item;
}

async function loadTickets() {
  const response = await fetch("/api/tickets");
  const tickets = await response.json();

  ticketList.replaceChildren(...tickets.map(renderTicket));
  if (tickets.length === 0) {
    const emptyState = document.createElement("li");
    emptyState.textContent = "No tickets yet.";
    ticketList.append(emptyState);
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  formStatus.textContent = "Saving…";
  const fields = new FormData(form);

  const response = await fetch("/api/tickets", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      id: `T-${Date.now()}`,
      title: fields.get("title"),
      description: fields.get("description"),
      severity: fields.get("severity"),
    }),
  });
  const result = await response.json();

  if (!response.ok) {
    formStatus.textContent = result.error;
    return;
  }

  form.reset();
  formStatus.textContent = `Created ${result.id}`;
  await loadTickets();
});

refreshButton.addEventListener("click", loadTickets);
loadTickets();
