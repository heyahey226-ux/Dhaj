const { handleChat } = require("../server");

module.exports = async function chatHandler(request, response) {
  if (request.method !== "POST") {
    response.writeHead(405, {
      "Content-Type": "application/json; charset=utf-8",
      Allow: "POST",
    });
    response.end(JSON.stringify({ error: "Method not allowed" }));
    return;
  }

  await handleChat(request, response);
};
