import { createServer as createHttpServer } from "node:http";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

import { createTicket, orderQueue } from "./tickets.js";

const publicFiles = new Map([
  ["/", ["../public/index.html", "text/html; charset=utf-8"]],
  ["/app.js", ["../public/app.js", "text/javascript; charset=utf-8"]],
  ["/styles.css", ["../public/styles.css", "text/css; charset=utf-8"]],
]);

function jsonResponse(status, value) {
  return Response.json(value, { status });
}

async function readIncomingBody(request) {
  let body = "";

  for await (const chunk of request) {
    body += chunk;
    if (body.length > 100_000) {
      throw new Error("request body is too large");
    }
  }

  return body;
}

export function createApp({ initialTickets = [] } = {}) {
  const tickets = initialTickets.map(createTicket);

  return async function handleRequest(request) {
    const url = new URL(request.url);

    try {
      if (request.method === "GET" && url.pathname === "/api/tickets") {
        return jsonResponse(200, orderQueue(tickets));
      }

      if (request.method === "POST" && url.pathname === "/api/tickets") {
        const input = await request.json();
        const ticket = createTicket({
          ...input,
          openedAt: input.openedAt ?? new Date().toISOString(),
        });
        tickets.push(ticket);
        return jsonResponse(201, ticket);
      }

      const publicFile = publicFiles.get(url.pathname);
      if (request.method === "GET" && publicFile) {
        const [relativePath, contentType] = publicFile;
        const content = await readFile(new URL(relativePath, import.meta.url));
        return new Response(content, {
          status: 200,
          headers: { "content-type": contentType },
        });
      }

      return jsonResponse(404, { error: "not found" });
    } catch (error) {
      return jsonResponse(400, { error: error.message });
    }
  };
}

export function createServer(options) {
  const app = createApp(options);

  return createHttpServer(async (request, response) => {
    try {
      const body = ["GET", "HEAD"].includes(request.method)
        ? undefined
        : await readIncomingBody(request);
      const webRequest = new Request(`http://localhost${request.url}`, {
        method: request.method,
        headers: request.headers,
        body,
      });
      const webResponse = await app(webRequest);

      response.writeHead(webResponse.status, Object.fromEntries(webResponse.headers));
      response.end(Buffer.from(await webResponse.arrayBuffer()));
    } catch (error) {
      response.writeHead(400, { "content-type": "application/json; charset=utf-8" });
      response.end(JSON.stringify({ error: error.message }));
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const port = Number.parseInt(process.env.PORT ?? "3000", 10);
  const server = createServer();
  server.listen(port, () => {
    console.log(`ServiceDesk Lite is running at http://localhost:${port}`);
  });
}
