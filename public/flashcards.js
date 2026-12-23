(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.DhajFlashcards = api;
})(typeof globalThis === "object" ? globalThis : this, function () {
  const stopWords = new Set(
    "about above after again against all also am an and any are as at be because been before being below between both but by can did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours yourself yourselves the".split(
      " ",
    ),
  );

  function makeCloze(sentence) {
    const words = sentence.match(/[A-Za-z][A-Za-z'-]{2,}/g) || [];
    const answer = words.find((word) => !stopWords.has(word.toLowerCase()));
    if (!answer) {
      return { front: `Recall this note: ${sentence}`, back: sentence };
    }

    const escaped = answer.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const front = sentence.replace(new RegExp(`\\b${escaped}\\b`, "i"), "_____");
    return { front: `Fill in the blank: ${front}`, back: answer };
  }

  function parseNotesToCards(notes) {
    const lines = String(notes || "")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const cards = [];

    for (let index = 0; index < lines.length && cards.length < 100; index += 1) {
      const line = lines[index];
      const inlineQA = line.match(/^(?:Q|Question)\s*:\s*(.+?)\s*\|\s*(?:A|Answer)\s*:\s*(.+)$/i);
      if (inlineQA) {
        cards.push({ front: inlineQA[1].trim(), back: inlineQA[2].trim() });
        continue;
      }

      const question = line.match(/^(?:Q|Question)\s*:\s*(.+)$/i);
      const answerLine = lines[index + 1]?.match(/^(?:A|Answer)\s*:\s*(.+)$/i);
      if (question && answerLine) {
        cards.push({ front: question[1].trim(), back: answerLine[1].trim() });
        index += 1;
        continue;
      }

      if (/^#{1,6}\s/.test(line)) continue;
      const cleaned = line.replace(/^(?:[-*]\s+|\d+[.)]\s+)/, "").trim();
      const definition = cleaned.match(
        /^(.{2,80}?)\s*(?::|—|–|\bis\b|\bare\b|\bmeans\b|\brefers to\b|\bstands for\b)\s*(.{12,})$/i,
      );

      if (definition) {
        const term = definition[1].replace(/^(?:the|a|an)\s+/i, "").trim();
        cards.push({ front: `What is ${term}?`, back: definition[2].trim() });
        continue;
      }

      const sentences = cleaned.match(/[^.!?]+[.!?]?/g) || [];
      for (const sentence of sentences) {
        const text = sentence.trim();
        if (text.length < 8) continue;
        cards.push(makeCloze(text));
        if (cards.length >= 100) break;
      }
    }

    const seen = new Set();
    return cards.filter((card) => {
      const key = `${card.front.toLowerCase()}\n${card.back.toLowerCase()}`;
      if (!card.front || !card.back || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }

  return { parseNotesToCards };
});
