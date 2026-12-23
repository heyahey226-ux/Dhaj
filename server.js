const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PUBLIC_DIR = path.join(__dirname, "public");
const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
};

function sendJson(response, status, value) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(value));
}

function readJson(request) {
  if (request.body !== undefined) {
    try {
      return Promise.resolve(
        typeof request.body === "string"
          ? JSON.parse(request.body)
          : request.body,
      );
    } catch {
      return Promise.reject(new Error("Invalid JSON"));
    }
  }

  return new Promise((resolve, reject) => {
    let body = "";

    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 100_000) {
        reject(new Error("Request body is too large"));
      }
    });
    request.on("end", () => {
      try {
        resolve(JSON.parse(body || "{}"));
      } catch {
        reject(new Error("Invalid JSON"));
      }
    });
  });
}

function validateMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0 || messages.length > 40) {
    throw new Error("Provide between 1 and 40 conversation messages");
  }

  for (const message of messages) {
    if (
      !message ||
      !["user", "assistant"].includes(message.role) ||
      typeof message.content !== "string" ||
      message.content.trim().length === 0 ||
      message.content.length > 12_000
    ) {
      throw new Error("Each message must have a valid role and text content");
    }
  }
}

async function handleChat(request, response) {
  let payload;

  try {
    payload = await readJson(request);
    validateMessages(payload.messages);
  } catch (error) {
    sendJson(response, 400, { error: error.message });
    return;
  }

  if (!process.env.DEEPSEEK_API_KEY) {
    sendJson(response, 503, {
      error: "Server configuration is missing. Set DEEPSEEK_API_KEY to start the tutor.",
    });
    return;
  }

  const system = [
    "You are Dhaj, a patient AI tutor.",
    "Explain difficult topics step by step.",
    "Start from the learner's current knowledge.",
    "Use short sections, simple definitions, worked examples, and a brief check for understanding.",
    "Ask one clarifying question if the goal or level is unclear.",
    "Correct mistakes clearly and encourage the learner.",
  ].join("\n");

  try {
    const deepseekResponse = await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: process.env.DEEPSEEK_MODEL || "deepseek-chat",
        max_tokens: 1200,
        messages: [{ role: "system", content: system }, ...payload.messages],
      }),
    });

    const data = await deepseekResponse.json();
    if (!deepseekResponse.ok) {
      sendJson(response, 502, { error: "DeepSeek could not generate a response" });
      return;
    }

    const text = data.choices?.[0]?.message?.content;
    if (typeof text !== "string" || text.length === 0) {
      sendJson(response, 502, { error: "DeepSeek returned an empty response" });
      return;
    }

    sendJson(response, 200, { text });
  } catch (error) {
    sendJson(response, 502, { error: "Could not reach DeepSeek" });
  }
}

function serveStatic(request, response) {
  const url = new URL(request.url, "http://localhost");
  const requestedPath = url.pathname === "/" ? "/index.html" : url.pathname;
  const filePath = path.resolve(PUBLIC_DIR, `.${requestedPath}`);

  if (!filePath.startsWith(`${PUBLIC_DIR}${path.sep}`)) {
    sendJson(response, 403, { error: "Forbidden" });
    return;
  }

  fs.readFile(filePath, (error, content) => {
    if (error) {
      sendJson(response, 404, { error: "Not found" });
      return;
    }

    response.writeHead(200, {
      "Content-Type": contentTypes[path.extname(filePath)] || "application/octet-stream",
    });
    response.end(content);
  });
}

function createServer() {
  return http.createServer(async (request, response) => {
    if (request.method === "POST" && request.url === "/api/chat") {
      await handleChat(request, response);
      return;
    }

    if (request.method === "GET" || request.method === "HEAD") {
      serveStatic(request, response);
      return;
    }

    sendJson(response, 405, { error: "Method not allowed" });
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, "0.0.0.0", () => {
    console.log(`Dhaj AI Tutor listening on http://localhost:${port}`);
  });
}

module.exports = { createServer, handleChat, validateMessages };
