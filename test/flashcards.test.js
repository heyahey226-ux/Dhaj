const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { parseNotesToCards } = require("../public/flashcards");
const { createServer } = require("../server");

test("turns definition notes into a question and answer", () => {
  assert.deepEqual(
    parseNotesToCards(
      "Mitosis: cell division that creates two genetically identical daughter cells.",
    ),
    [
      {
        front: "What is Mitosis?",
        back: "cell division that creates two genetically identical daughter cells.",
      },
    ],
  );
});

test("recognizes definitions written as complete sentences", () => {
  assert.deepEqual(
    parseNotesToCards(
      "Photosynthesis is the process plants use to turn sunlight into chemical energy.",
    ),
    [
      {
        front: "What is Photosynthesis?",
        back: "the process plants use to turn sunlight into chemical energy.",
      },
    ],
  );
});

test("turns question and answer notes into a card", () => {
  assert.deepEqual(
    parseNotesToCards("Q: What is evaporation?\nA: Liquid changing into vapor."),
    [{ front: "What is evaporation?", back: "Liquid changing into vapor." }],
  );
});

test("makes a cloze card from a plain sentence", () => {
  assert.deepEqual(
    parseNotesToCards("The heart pumps blood through the body."),
    [
      {
        front: "Fill in the blank: The _____ pumps blood through the body.",
        back: "heart",
      },
    ],
  );
});

test("ignores headings, removes duplicates, and caps generated cards", () => {
  assert.equal(parseNotesToCards("# Biology\n\nWater freezes at zero degrees.\nWater freezes at zero degrees.").length, 1);
  assert.equal(parseNotesToCards(Array(110).fill("Water freezes at zero degrees.").join("\n")).length, 1);
  assert.equal(parseNotesToCards(Array.from({ length: 110 }, (_, index) => `Fact ${index} explains something important.`).join("\n")).length, 100);
});

test("the public app does not contain API credentials or remote model calls", () => {
  const publicDir = path.join(__dirname, "..", "public");
  for (const filename of fs.readdirSync(publicDir)) {
    const asset = fs.readFileSync(path.join(publicDir, filename), "utf8");
    assert.doesNotMatch(asset, /DEEPSEEK_API_KEY|ANTHROPIC_API_KEY|api\.deepseek\.com|api\/chat/);
  }
});

test("static server serves the app and has no chat API endpoint", async () => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));

  try {
    const baseUrl = `http://127.0.0.1:${server.address().port}`;
    const page = await fetch(baseUrl);
    assert.equal(page.status, 200);
    assert.match(await page.text(), /Dhaj Offline Flashcards/);

    const api = await fetch(`${baseUrl}/api/chat`, { method: "POST" });
    assert.equal(api.status, 405);
  } finally {
    await new Promise((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
});
