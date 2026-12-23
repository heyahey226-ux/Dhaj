const messagesElement = document.querySelector("#messages");
const form = document.querySelector("#chat-form");
const input = document.querySelector("#chat-input");
const sendButton = document.querySelector("#send-button");
const clearButton = document.querySelector("#clear-button");

const welcomeMessage =
  "What would you like to learn? Tell me the topic and how familiar you are with it.";

let conversation = [];

function appendMessage(role, text, isError = false) {
  const article = document.createElement("article");
  article.className = `message ${isError ? "error" : role}`;

  const name = document.createElement("strong");
  name.textContent = role === "user" ? "You" : "Dhaj";

  const content = document.createElement("p");
  content.textContent = text;

  article.append(name, content);
  messagesElement.append(article);
  messagesElement.scrollTop = messagesElement.scrollHeight;
}

function resetConversation() {
  conversation = [];
  messagesElement.replaceChildren();
  appendMessage("assistant", welcomeMessage);
  input.focus();
}

clearButton.addEventListener("click", resetConversation);

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const text = input.value.trim();
  if (!text) {
    return;
  }

  appendMessage("user", text);
  conversation.push({ role: "user", content: text });
  input.value = "";
  sendButton.disabled = true;
  sendButton.textContent = "Thinking...";

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages: conversation }),
    });
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "The tutor could not answer");
    }

    appendMessage("assistant", data.text);
    conversation.push({ role: "assistant", content: data.text });
  } catch (error) {
    appendMessage("assistant", error.message, true);
  } finally {
    sendButton.disabled = false;
    sendButton.textContent = "Ask tutor";
    input.focus();
  }
});
