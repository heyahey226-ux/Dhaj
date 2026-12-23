const STORAGE_KEY = "dhaj-offline-flashcards-v1";
const elements = {
  cardsCount: document.querySelector("#cards-count"),
  cardsList: document.querySelector("#cards-list"),
  clearButton: document.querySelector("#clear-button"),
  connectionStatus: document.querySelector("#connection-status"),
  createPanel: document.querySelector("#create-panel"),
  createTab: document.querySelector("#create-tab"),
  deckName: document.querySelector("#deck-name"),
  emptyCreateButton: document.querySelector("#empty-create-button"),
  exportButton: document.querySelector("#export-button"),
  flashcard: document.querySelector("#flashcard"),
  flipHint: document.querySelector("#flip-hint"),
  generateButton: document.querySelector("#generate-button"),
  importFile: document.querySelector("#import-file"),
  message: document.querySelector("#message"),
  nextButton: document.querySelector("#next-button"),
  notesInput: document.querySelector("#notes-input"),
  previousButton: document.querySelector("#previous-button"),
  cardProgress: document.querySelector("#card-progress"),
  cardSide: document.querySelector("#card-side"),
  cardText: document.querySelector("#card-text"),
  shuffleButton: document.querySelector("#shuffle-button"),
  studyContent: document.querySelector("#study-content"),
  studyCount: document.querySelector("#study-count"),
  studyDeckName: document.querySelector("#study-deck-name"),
  studyEmpty: document.querySelector("#study-empty"),
  studyPanel: document.querySelector("#study-panel"),
  studyTab: document.querySelector("#study-tab"),
};

let deck = { name: "My study deck", cards: [] };
let currentCard = 0;
let showingAnswer = false;
let messageTimer;

function showMessage(text, kind = "info") {
  clearTimeout(messageTimer);
  elements.message.textContent = text;
  elements.message.className = `message ${kind}`;
  if (text) {
    messageTimer = setTimeout(() => {
      elements.message.textContent = "";
      elements.message.className = "message";
    }, 5000);
  }
}

function saveDeck() {
  deck.name = elements.deckName.value.trim() || "My study deck";
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(deck));
    elements.connectionStatus.textContent = navigator.onLine ? "Saved on this device" : "Saved offline";
    return true;
  } catch {
    showMessage("Could not save in this browser. Export a backup to keep your cards.", "error");
    return false;
  }
}

function loadDeck() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (
      saved &&
      typeof saved.name === "string" &&
      Array.isArray(saved.cards) &&
      saved.cards.every(
        (card) =>
          card &&
          typeof card.front === "string" &&
          typeof card.back === "string",
      )
    ) {
      deck = {
        name: saved.name,
        cards: saved.cards.map((card, index) => ({
          id: typeof card.id === "string" ? card.id : `saved-${index}`,
          front: card.front,
          back: card.back,
        })),
      };
    }
  } catch {
    showMessage("Saved deck data could not be read. You can import a backup.", "error");
  }

  elements.deckName.value = deck.name;
}

function makeCardId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random()}`;
}

function renderCards() {
  elements.cardsList.replaceChildren();
  deck.cards.forEach((card, index) => {
    const cardElement = document.createElement("article");
    cardElement.className = "edit-card";

    const top = document.createElement("div");
    top.className = "edit-card-top";

    const label = document.createElement("span");
    label.className = "edit-card-number";
    label.textContent = `CARD ${index + 1}`;

    const removeButton = document.createElement("button");
    removeButton.className = "remove-card";
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", `Remove card ${index + 1}`);
    removeButton.addEventListener("click", () => {
      deck.cards.splice(index, 1);
      if (currentCard >= deck.cards.length) currentCard = Math.max(deck.cards.length - 1, 0);
      saveDeck();
      render();
    });

    const frontLabel = document.createElement("label");
    frontLabel.textContent = "Question";
    const frontInput = document.createElement("textarea");
    frontInput.value = card.front;
    frontInput.rows = 2;
    frontInput.maxLength = 1000;
    frontInput.addEventListener("input", () => {
      card.front = frontInput.value;
      saveDeck();
      renderStudy();
    });
    frontLabel.append(frontInput);

    const backLabel = document.createElement("label");
    backLabel.textContent = "Answer";
    const backInput = document.createElement("textarea");
    backInput.value = card.back;
    backInput.rows = 3;
    backInput.maxLength = 3000;
    backInput.addEventListener("input", () => {
      card.back = backInput.value;
      saveDeck();
      renderStudy();
    });
    backLabel.append(backInput);

    top.append(label, removeButton);
    cardElement.append(top, frontLabel, backLabel);
    elements.cardsList.append(cardElement);
  });
}

function renderStudy() {
  const hasCards = deck.cards.length > 0;
  elements.studyEmpty.hidden = hasCards;
  elements.studyContent.hidden = !hasCards;
  elements.studyDeckName.textContent = deck.name;
  elements.studyCount.textContent = String(deck.cards.length);

  if (!hasCards) return;

  currentCard = Math.min(Math.max(currentCard, 0), deck.cards.length - 1);
  const card = deck.cards[currentCard];
  elements.cardProgress.textContent = `CARD ${currentCard + 1} OF ${deck.cards.length}`;
  elements.cardSide.textContent = showingAnswer ? "ANSWER" : "QUESTION";
  elements.cardText.textContent = showingAnswer ? card.back : card.front;
  elements.flipHint.textContent = showingAnswer ? "Tap to see the question" : "Tap to reveal answer";
  elements.flashcard.setAttribute(
    "aria-label",
    showingAnswer ? "Show question" : "Reveal answer",
  );
  elements.previousButton.disabled = currentCard === 0;
  elements.nextButton.textContent =
    currentCard === deck.cards.length - 1 ? "Start again" : "Next card";
}

function render() {
  elements.cardsCount.textContent = String(deck.cards.length);
  elements.studyCount.textContent = String(deck.cards.length);
  renderCards();
  renderStudy();
}

function setView(view) {
  const studying = view === "study";
  elements.createPanel.hidden = studying;
  elements.studyPanel.hidden = !studying;
  elements.createTab.classList.toggle("active", !studying);
  elements.studyTab.classList.toggle("active", studying);
  elements.createTab.setAttribute("aria-selected", String(!studying));
  elements.studyTab.setAttribute("aria-selected", String(studying));
  if (studying) renderStudy();
}

function generateCards() {
  const generated = window.DhajFlashcards.parseNotesToCards(elements.notesInput.value);
  if (generated.length === 0) {
    showMessage("Add a few notes first. Definitions and complete sentences work best.", "error");
    return;
  }

  deck.cards = generated.map((card) => ({ id: makeCardId(), ...card }));
  deck.name = elements.deckName.value.trim() || "My study deck";
  currentCard = 0;
  showingAnswer = false;
  saveDeck();
  render();
  showMessage(`${deck.cards.length} cards created. Edit any question or answer before studying.`);
}

function exportDeck() {
  if (deck.cards.length === 0) {
    showMessage("There are no cards to export yet.", "error");
    return;
  }

  const blob = new Blob([JSON.stringify(deck, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${deck.name.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "study-deck"}.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

async function importDeck(file) {
  try {
    const imported = JSON.parse(await file.text());
    if (
      !imported ||
      typeof imported.name !== "string" ||
      !Array.isArray(imported.cards) ||
      imported.cards.length > 500 ||
      !imported.cards.every(
        (card) =>
          card &&
          typeof card.front === "string" &&
          card.front.trim() &&
          typeof card.back === "string" &&
          card.back.trim(),
      )
    ) {
      throw new Error("This file is not a valid Dhaj deck.");
    }

    deck = {
      name: imported.name.slice(0, 60),
      cards: imported.cards.map((card) => ({
        id: makeCardId(),
        front: card.front.slice(0, 1000),
        back: card.back.slice(0, 3000),
      })),
    };
    elements.deckName.value = deck.name;
    currentCard = 0;
    showingAnswer = false;
    saveDeck();
    render();
    showMessage(`${deck.cards.length} cards imported.`);
  } catch (error) {
    showMessage(error.message || "Could not import that file.", "error");
  } finally {
    elements.importFile.value = "";
  }
}

elements.generateButton.addEventListener("click", generateCards);
elements.deckName.addEventListener("input", () => {
  deck.name = elements.deckName.value;
  saveDeck();
  renderStudy();
});
elements.createTab.addEventListener("click", () => setView("create"));
elements.studyTab.addEventListener("click", () => setView("study"));
elements.emptyCreateButton.addEventListener("click", () => setView("create"));
elements.exportButton.addEventListener("click", exportDeck);
elements.importFile.addEventListener("change", (event) => {
  const [file] = event.target.files;
  if (file) importDeck(file);
});
elements.clearButton.addEventListener("click", () => {
  if (deck.cards.length === 0 || !window.confirm("Clear all cards from this deck?")) return;
  deck.cards = [];
  currentCard = 0;
  showingAnswer = false;
  saveDeck();
  render();
  showMessage("Deck cleared.");
});
elements.flashcard.addEventListener("click", () => {
  showingAnswer = !showingAnswer;
  renderStudy();
});
elements.previousButton.addEventListener("click", () => {
  if (currentCard > 0) currentCard -= 1;
  showingAnswer = false;
  renderStudy();
});
elements.nextButton.addEventListener("click", () => {
  currentCard = (currentCard + 1) % deck.cards.length;
  showingAnswer = false;
  renderStudy();
});
elements.shuffleButton.addEventListener("click", () => {
  for (let index = deck.cards.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [deck.cards[index], deck.cards[swapIndex]] = [deck.cards[swapIndex], deck.cards[index]];
  }
  currentCard = 0;
  showingAnswer = false;
  saveDeck();
  renderStudy();
});

function updateConnectionStatus() {
  elements.connectionStatus.textContent = navigator.onLine ? "Ready offline" : "Offline and ready";
}

window.addEventListener("online", updateConnectionStatus);
window.addEventListener("offline", updateConnectionStatus);

loadDeck();
render();
updateConnectionStatus();

if ("serviceWorker" in navigator && window.location.protocol !== "file:") {
  navigator.serviceWorker.register("/sw.js").catch(() => {
    elements.connectionStatus.textContent = "Offline install unavailable";
  });
}
